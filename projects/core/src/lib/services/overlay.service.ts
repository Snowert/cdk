import { ComponentType, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal, TemplatePortal } from '@angular/cdk/portal';
import { Injectable, TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { Observable, Subject, filter, merge, take } from 'rxjs';

/**
 * Options de configuration pour l'ouverture d'un panneau overlay avec `OverlayService`.
 */
export interface OverlayConfig {
  /** Ferme la modale lorsqu'un clic survient sur le backdrop (défaut : `true`). */
  readonly closeOnBackdrop?: boolean;
  /** Ferme la modale lors de l'appui sur la touche `Escape` (défaut : `true`). */
  readonly closeOnEscape?: boolean;
  /** Classe(s) CSS supplémentaires appliquées au panneau overlay. */
  readonly panelClass?: string | readonly string[];
  /** Classe(s) CSS supplémentaires appliquées au backdrop. */
  readonly backdropClass?: string | readonly string[];
  /** Largeur maximale du panneau overlay (ex. `520px`). */
  readonly maxWidth?: string;
}

/**
 * Référence retournée à l'ouverture d'un overlay, permettant de le fermer et d'observer sa fermeture.
 */
export interface OverlayDialogRef<R = unknown> {
  /** Référence native `@angular/cdk/overlay`. */
  readonly overlayRef: OverlayRef;
  /** Ferme immédiatement l'overlay et restitue le focus à l'élément déclencheur. */
  close(result?: R): void;
  /** Flux émettant le résultat éventuel une seule fois lors de la fermeture. */
  afterClosed(): Observable<R | undefined>;
}

/**
 * Service singleton orchestrant les panneaux superposés et modales via `@angular/cdk/overlay`.
 *
 * Gère le centrage global, le blocage du défilement, le backdrop, la fermeture par
 * `Escape` ou clic extérieur ainsi que la restauration du focus à la fermeture.
 *
 * @example
 * ```ts
 * private readonly overlay: OverlayService = inject(OverlayService);
 *
 * public open(template: TemplateRef<unknown>, vcr: ViewContainerRef): void {
 *   this.dialogRef.set(this.overlay.openTemplate(template, vcr));
 * }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class OverlayService {
  private readonly overlay: Overlay = inject(Overlay);

  /**
   * Ouvre un `TemplateRef` dans un overlay centré au-dessus de l'application.
   *
   * @param template Modèle Angular contenant généralement `<cdk-modal>`.
   * @param viewContainerRef Conteneur de vues hôte servant à instancier le template.
   * @param config Options de comportement (backdrop, Escape, classes CSS, largeur max).
   * @returns Référence permettant de fermer la modale ou d'écouter `afterClosed()`.
   */
  public openTemplate<R = unknown>(
    template: TemplateRef<unknown>,
    viewContainerRef: ViewContainerRef,
    config: OverlayConfig = {},
  ): OverlayDialogRef<R> {
    const { overlayRef, dialogRef }: {
      readonly overlayRef: OverlayRef;
      readonly dialogRef: OverlayDialogRef<R>;
    } = this.createOverlayRef<R>(config);
    overlayRef.attach(new TemplatePortal(template, viewContainerRef));
    return dialogRef;
  }

  /**
   * Ouvre un composant Angular standalone dans un overlay centré au-dessus de l'application.
   *
   * @param component Classe du composant à instancier dynamiquement.
   * @param config Options de comportement (backdrop, Escape, classes CSS, largeur max).
   * @returns Référence permettant de fermer la modale ou d'écouter `afterClosed()`.
   */
  public openComponent<T, R = unknown>(
    component: ComponentType<T>,
    config: OverlayConfig = {},
  ): OverlayDialogRef<R> {
    const { overlayRef, dialogRef }: {
      readonly overlayRef: OverlayRef;
      readonly dialogRef: OverlayDialogRef<R>;
    } = this.createOverlayRef<R>(config);
    overlayRef.attach(new ComponentPortal(component));
    return dialogRef;
  }

  private createOverlayRef<R>(config: OverlayConfig): {
    readonly overlayRef: OverlayRef;
    readonly dialogRef: OverlayDialogRef<R>;
  } {
    const closeOnBackdrop: boolean = config.closeOnBackdrop ?? true;
    const closeOnEscape: boolean = config.closeOnEscape ?? true;
    const previouslyFocused: HTMLElement | null =
      typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const extraPanelClasses: readonly string[] = config.panelClass
      ? typeof config.panelClass === 'string'
        ? [config.panelClass]
        : config.panelClass
      : [];
    const panelClasses: readonly string[] = ['cdk-ui-panel', ...extraPanelClasses];

    const extraBackdropClasses: readonly string[] = config.backdropClass
      ? typeof config.backdropClass === 'string'
        ? [config.backdropClass]
        : config.backdropClass
      : [];
    const backdropClasses: readonly string[] = ['cdk-ui-backdrop', ...extraBackdropClasses];

    const overlayRef: OverlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: [...backdropClasses],
      panelClass: [...panelClasses],
      maxWidth: config.maxWidth ?? 'calc(100vw - 24px)',
      positionStrategy: this.overlay.position().global().centerHorizontally().centerVertically(),
      scrollStrategy: this.overlay.scrollStrategies.block(),
    });

    const closed$: Subject<R | undefined> = new Subject<R | undefined>();
    let isClosed: boolean = false;

    const close: (result?: R) => void = (result?: R): void => {
      if (isClosed) {
        return;
      }
      isClosed = true;
      overlayRef.dispose();
      closed$.next(result);
      closed$.complete();
      previouslyFocused?.focus();
    };

    const dismissalSources: readonly Observable<unknown>[] = [
      ...(closeOnBackdrop ? [overlayRef.backdropClick()] : []),
      ...(closeOnEscape
        ? [overlayRef.keydownEvents().pipe(filter((event) => event.key === 'Escape'))]
        : []),
    ];

    if (dismissalSources.length > 0) {
      merge(...dismissalSources)
        .pipe(take(1))
        .subscribe(() => close());
    }

    return {
      overlayRef,
      dialogRef: {
        overlayRef,
        close,
        afterClosed: (): Observable<R | undefined> => closed$.asObservable(),
      },
    };
  }
}
