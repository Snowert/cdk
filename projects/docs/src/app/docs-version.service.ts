import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, Signal, WritableSignal, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { CDK_DOCS_VERSION, CdkDocsVersionInfo } from './cdk-version';

export interface DocsVersionEntry {
  readonly label: string;
  readonly path: string;
}

export interface DocsVersionsManifest {
  readonly stable: DocsVersionEntry | null;
  readonly next: DocsVersionEntry | null;
}

export interface DocsVersionSwitcherState {
  readonly stable: DocsVersionEntry;
  readonly next: DocsVersionEntry;
}

function isValidEntry(entry: unknown): entry is DocsVersionEntry {
  if (!entry || typeof entry !== 'object') {
    return false;
  }
  const candidate: Readonly<Record<string, unknown>> = entry as Readonly<Record<string, unknown>>;
  return (
    typeof candidate['label'] === 'string' &&
    candidate['label'].trim().length > 0 &&
    typeof candidate['path'] === 'string' &&
    candidate['path'].trim().length > 0
  );
}

function normalizeBasePath(rawPath: string): string {
  const trimmed: string = rawPath.trim();
  const withLeading: string = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/**
 * Expose la version courante du CDK et charge `versions.json` lorsque la doc
 * est déployée avec deux canaux (`/` stable et `/next/` développement).
 */
@Injectable({ providedIn: 'root' })
export class DocsVersionService {
  private readonly document: Document = inject(DOCUMENT);
  private readonly http: HttpClient = inject(HttpClient);
  private readonly router: Router = inject(Router);

  public readonly current: CdkDocsVersionInfo = CDK_DOCS_VERSION;

  private readonly manifestState: WritableSignal<DocsVersionsManifest | null> = signal(null);
  private readonly currentUrlState: WritableSignal<string> = signal(this.router.url);

  public readonly switcher: Signal<DocsVersionSwitcherState | null> = computed((): DocsVersionSwitcherState | null => {
    const manifest: DocsVersionsManifest | null = this.manifestState();
    if (!manifest || !manifest.stable || !manifest.next) {
      return null;
    }
    return {
      stable: manifest.stable,
      next: manifest.next,
    };
  });

  public readonly stableHref: Signal<string> = computed((): string => {
    const state: DocsVersionSwitcherState | null = this.switcher();
    return state ? this.buildTargetHref(state.stable.path) : '/';
  });

  public readonly nextHref: Signal<string> = computed((): string => {
    const state: DocsVersionSwitcherState | null = this.switcher();
    return state ? this.buildTargetHref(state.next.path) : '/next/';
  });

  public constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd): void => {
        this.currentUrlState.set(event.urlAfterRedirects);
      });

    this.loadManifest();
  }

  private buildTargetHref(basePath: string): string {
    const normalizedBase: string = normalizeBasePath(basePath);
    const routeSuffix: string = this.currentUrlState().replace(/^\/+/, '');
    return `${normalizedBase}${routeSuffix}`;
  }

  private resolveManifestUrl(): string {
    try {
      const baseUri: string = this.document.baseURI || '/';
      const basePathname: string = new URL(baseUri).pathname;
      if (/\/next\/?$/.test(basePathname)) {
        return new URL('../versions.json', baseUri).toString();
      }
      return new URL('versions.json', baseUri).toString();
    } catch {
      return 'versions.json';
    }
  }

  private loadManifest(): void {
    const manifestUrl: string = this.resolveManifestUrl();
    this.http.get<unknown>(manifestUrl).subscribe({
      next: (payload: unknown): void => {
        if (!payload || typeof payload !== 'object') {
          this.manifestState.set(null);
          return;
        }
        const record: Readonly<Record<string, unknown>> = payload as Readonly<Record<string, unknown>>;
        const stable: DocsVersionEntry | null = isValidEntry(record['stable']) ? record['stable'] : null;
        const next: DocsVersionEntry | null = isValidEntry(record['next']) ? record['next'] : null;
        this.manifestState.set({ stable, next });
      },
      error: (): void => {
        this.manifestState.set(null);
      },
    });
  }
}
