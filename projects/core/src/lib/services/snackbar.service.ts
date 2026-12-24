import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { ComponentRef, Injectable, WritableSignal, inject, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { SnackbarComponent, SnackbarVariant } from '../components/snackbar';

/**
 * Options de configuration d'une notification {@link SnackbarService}.
 */
export interface SnackbarConfig {
  /** Durée d'affichage automatique en millisecondes (`0` désactive l'auto-fermeture, défaut : `4000`). */
  readonly duration?: number;
  /** Variante sémantique de la notification. */
  readonly variant?: SnackbarVariant;
}

/**
 * Référence permettant d'observer ou fermer une notification active.
 */
export interface SnackbarRef {
  /** Ferme immédiatement la notification. */
  dismiss(): void;
  /** Flux émis lorsque l'utilisateur clique sur l'action. */
  onAction(): Observable<void>;
  /** Flux émis à la fermeture de la notification. */
  afterDismissed(): Observable<void>;
}

interface QueuedSnackbar {
  readonly message: string;
  readonly actionLabel: string;
  readonly config: SnackbarConfig;
  readonly action$: Subject<void>;
  readonly dismissed$: Subject<void>;
}

/**
 * Service singleton gérant une file d'attente FIFO de notifications temporaires (`cdk-snackbar`).
 *
 * @example
 * ```ts
 * private readonly snackbar: SnackbarService = inject(SnackbarService);
 *
 * public save(): void {
 *   this.snackbar.open('Enregistré avec succès', 'Fermer', { variant: 'success' });
 * }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class SnackbarService {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly queue: WritableSignal<readonly QueuedSnackbar[]> = signal<
    readonly QueuedSnackbar[]
  >([]);
  private readonly activeOverlay: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(
    null,
  );
  private readonly dismissTimer: WritableSignal<ReturnType<typeof setTimeout> | null> = signal<
    ReturnType<typeof setTimeout> | null
  >(null);

  /** Affiche une notification (ou la met en file d'attente si une autre est active). */
  public open(
    message: string,
    actionLabel: string = '',
    config: SnackbarConfig = {},
  ): SnackbarRef {
    const action$: Subject<void> = new Subject<void>();
    const dismissed$: Subject<void> = new Subject<void>();
    const entry: QueuedSnackbar = {
      message,
      actionLabel,
      config,
      action$,
      dismissed$,
    };

    this.queue.update((items: readonly QueuedSnackbar[]): readonly QueuedSnackbar[] => [
      ...items,
      entry,
    ]);
    if (!this.activeOverlay()) {
      this.showNext();
    }

    return {
      dismiss: (): void => this.dismissCurrent(entry),
      onAction: (): Observable<void> => action$.asObservable(),
      afterDismissed: (): Observable<void> => dismissed$.asObservable(),
    };
  }

  /** Ferme la notification actuellement affichée. */
  public dismiss(): void {
    const current: QueuedSnackbar | undefined = this.queue()[0];
    if (current) {
      this.dismissCurrent(current);
    }
  }

  private showNext(): void {
    const entry: QueuedSnackbar | undefined = this.queue()[0];
    if (!entry) {
      return;
    }
    const overlayRef: OverlayRef = this.overlay.create({
      hasBackdrop: false,
      positionStrategy: this.overlay.position().global().centerHorizontally().bottom('24px'),
    });
    const ref: ComponentRef<SnackbarComponent> = overlayRef.attach(
      new ComponentPortal(SnackbarComponent),
    );
    ref.setInput('message', entry.message);
    ref.setInput('actionLabel', entry.actionLabel);
    ref.setInput('variant', entry.config.variant ?? 'default');

    ref.instance.actionClicked.subscribe((): void => {
      entry.action$.next();
      entry.action$.complete();
      this.dismissCurrent(entry);
    });
    ref.instance.dismissed.subscribe((): void => {
      this.dismissCurrent(entry);
    });

    this.activeOverlay.set(overlayRef);

    const duration: number = entry.config.duration ?? 4000;
    if (duration > 0) {
      const timer: ReturnType<typeof setTimeout> = setTimeout((): void => {
        this.dismissCurrent(entry);
      }, duration);
      this.dismissTimer.set(timer);
    }
  }

  private dismissCurrent(entry: QueuedSnackbar): void {
    const pendingTimer: ReturnType<typeof setTimeout> | null = this.dismissTimer();
    if (pendingTimer !== null) {
      clearTimeout(pendingTimer);
      this.dismissTimer.set(null);
    }

    const list: readonly QueuedSnackbar[] = this.queue();
    if (list[0] !== entry) {
      this.queue.set(list.filter((item: QueuedSnackbar): boolean => item !== entry));
      entry.dismissed$.next();
      entry.dismissed$.complete();
      return;
    }

    const overlayRef: OverlayRef | null = this.activeOverlay();
    if (overlayRef) {
      overlayRef.dispose();
      this.activeOverlay.set(null);
    }
    this.queue.set(list.slice(1));
    entry.dismissed$.next();
    entry.dismissed$.complete();
    this.showNext();
  }
}
