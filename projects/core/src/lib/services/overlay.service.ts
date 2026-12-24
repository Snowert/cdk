import { ComponentType, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal, TemplatePortal } from '@angular/cdk/portal';
import {
  Injectable,
  InjectionToken,
  Injector,
  Signal,
  TemplateRef,
  ViewContainerRef,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import { Observable, Subject, filter, merge, take } from 'rxjs';
import { Uuid, generateUuidV4 } from '../utils';

/**
 * Tailles prédéfinies pour les fenêtres modales ouvertes via {@link OverlayService}.
 */
export type ModalSize = 'sm' | 'md' | 'lg' | 'full';

/**
 * Jeton d'injection fournissant les données typées passées à une modale via `openComponent`.
 */
export const MODAL_DATA: InjectionToken<unknown> = new InjectionToken<unknown>('MODAL_DATA');

/**
 * Jeton d'injection fournissant la référence {@link OverlayDialogRef} courante à une modale.
 */
export const OVERLAY_DIALOG_REF: InjectionToken<OverlayDialogRef<unknown>> = new InjectionToken<
  OverlayDialogRef<unknown>
>('OVERLAY_DIALOG_REF');

/**
 * Options de configuration pour l'ouverture d'une modale avec `OverlayService`.
 */
export interface OverlayConfig<D = unknown> {
  /** Ferme la modale lorsqu'un clic survient sur le backdrop (défaut : `true`). */
  readonly closeOnBackdrop?: boolean;
  /** Ferme la modale lors de l'appui sur la touche `Escape` (défaut : `true`). */
  readonly closeOnEscape?: boolean;
  /** Empêche toute fermeture par clic backdrop ou touche `Escape` (défaut : `false`). */
  readonly disableClose?: boolean;
  /** Taille prédéfinie du panneau overlay (défaut : `'md'`). */
  readonly size?: ModalSize;
  /** Données injectables dans le composant via `MODAL_DATA`. */
  readonly data?: D;
  /** Restaure le focus clavier sur l'élément déclencheur à la fermeture (défaut : `true`). */
  readonly restoreFocus?: boolean;
  /** Libellé accessible optionnel associé à la boîte de dialogue. */
  readonly ariaLabel?: string;
  /** Injecteur parent utilisé lors de l'instanciation via `openComponent`. */
  readonly injector?: Injector;
  /** Classe(s) CSS supplémentaires appliquées au panneau overlay. */
  readonly panelClass?: string | readonly string[];
  /** Classe(s) CSS supplémentaires appliquées au backdrop. */
  readonly backdropClass?: string | readonly string[];
  /** Largeur maximale personnalisée du panneau overlay (prioritaire sur `size`). */
  readonly maxWidth?: string;
}

/**
 * Référence retournée à l'ouverture d'un overlay, permettant de le fermer et d'observer son cycle de vie.
 */
export interface OverlayDialogRef<R = unknown> {
  /** Identifiant UUID unique de l'instance ouverte. */
  readonly id: Uuid;
  /** Référence native `@angular/cdk/overlay`. */
  readonly overlayRef: OverlayRef;
  /** Ferme immédiatement l'overlay et restitue éventuellement le focus à l'élément déclencheur. */
  close(result?: R): void;
  /** Flux émettant juste avant la destruction de l'overlay. */
  beforeClosed(): Observable<R | undefined>;
  /** Flux émettant le résultat éventuel une seule fois lors de la fermeture. */
  afterClosed(): Observable<R | undefined>;
  /** Flux des clics sur le backdrop de l'overlay. */
  backdropClick(): Observable<MouseEvent>;
  /** Flux des événements clavier interceptés par l'overlay. */
  keydownEvents(): Observable<KeyboardEvent>;
}

const MODAL_SIZE_MAX_WIDTHS: Readonly<Record<ModalSize, string>> = {
  sm: '400px',
  md: '560px',
  lg: '780px',
  full: 'calc(100vw - 32px)',
};

/**
 * Service singleton orchestrant les panneaux superposés et modales via `@angular/cdk/overlay`.
 *
 * Gère le centrage global, les tailles (`sm`, `md`, `lg`, `full`), le blocage du défilement,
 * le backdrop, l'injection `MODAL_DATA` / `OVERLAY_DIALOG_REF`, la fermeture par `Escape` ou
 * clic extérieur, la liste des modales ouvertes et la restauration du focus.
 *
 * @example
 * ```ts
 * private readonly overlay: OverlayService = inject(OverlayService);
 *
 * public open(template: TemplateRef<unknown>, vcr: ViewContainerRef): void {
 *   this.dialogRef.set(this.overlay.openTemplate(template, vcr, { size: 'sm' }));
 * }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class OverlayService {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly rootInjector: Injector = inject(Injector);
  private readonly activeDialogs: WritableSignal<readonly OverlayDialogRef[]> = signal<
    readonly OverlayDialogRef[]
  >([]);

  /** Liste réactive en lecture seule des modales actuellement ouvertes. */
  public readonly openDialogs: Signal<readonly OverlayDialogRef[]> =
    this.activeDialogs.asReadonly();

  /**
   * Ouvre un `TemplateRef` dans un overlay centré au-dessus de l'application.
   *
   * @param template Modèle Angular contenant généralement `<cdk-modal>`.
   * @param viewContainerRef Conteneur de vues hôte servant à instancier le template.
   * @param config Options de comportement (taille, backdrop, Escape, classes CSS, largeur max).
   * @returns Référence permettant de fermer la modale ou d'écouter son cycle de vie.
   */
  public openTemplate<R = unknown, D = unknown>(
    template: TemplateRef<unknown>,
    viewContainerRef: ViewContainerRef,
    config: OverlayConfig<D> = {},
  ): OverlayDialogRef<R> {
    const {
      overlayRef,
      dialogRef,
    }: {
      readonly overlayRef: OverlayRef;
      readonly dialogRef: OverlayDialogRef<R>;
    } = this.createOverlayRef<R, D>(config);
    overlayRef.attach(new TemplatePortal(template, viewContainerRef));
    return dialogRef;
  }

  /**
   * Ouvre un composant Angular standalone dans un overlay centré avec injection de `MODAL_DATA` et `OVERLAY_DIALOG_REF`.
   *
   * @param component Classe du composant à instancier dynamiquement.
   * @param config Options de comportement (données, taille, backdrop, Escape, injecteur parent).
   * @returns Référence permettant de fermer la modale ou d'écouter son cycle de vie.
   */
  public openComponent<T, D = unknown, R = unknown>(
    component: ComponentType<T>,
    config: OverlayConfig<D> = {},
  ): OverlayDialogRef<R> {
    const {
      overlayRef,
      dialogRef,
    }: {
      readonly overlayRef: OverlayRef;
      readonly dialogRef: OverlayDialogRef<R>;
    } = this.createOverlayRef<R, D>(config);
    const childInjector: Injector = Injector.create({
      parent: config.injector ?? this.rootInjector,
      providers: [
        { provide: MODAL_DATA, useValue: config.data },
        { provide: OVERLAY_DIALOG_REF, useValue: dialogRef },
      ],
    });
    overlayRef.attach(new ComponentPortal(component, null, childInjector));
    return dialogRef;
  }

  /** Ferme immédiatement toutes les modales actuellement ouvertes. */
  public closeAll(): void {
    const snapshot: readonly OverlayDialogRef[] = [...this.activeDialogs()];
    for (const ref of snapshot) {
      ref.close();
    }
  }

  private createOverlayRef<R, D>(config: OverlayConfig<D>): {
    readonly overlayRef: OverlayRef;
    readonly dialogRef: OverlayDialogRef<R>;
  } {
    const dialogId: Uuid = generateUuidV4();
    const disableClose: boolean = config.disableClose ?? false;
    const closeOnBackdrop: boolean = disableClose ? false : (config.closeOnBackdrop ?? true);
    const closeOnEscape: boolean = disableClose ? false : (config.closeOnEscape ?? true);
    const restoreFocus: boolean = config.restoreFocus ?? true;
    const size: ModalSize = config.size ?? 'md';
    const maxWidth: string = config.maxWidth ?? MODAL_SIZE_MAX_WIDTHS[size];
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
      maxWidth,
      positionStrategy: this.overlay.position().global().centerHorizontally().centerVertically(),
      scrollStrategy: this.overlay.scrollStrategies.block(),
    });

    const beforeClosed$: Subject<R | undefined> = new Subject<R | undefined>();
    const afterClosed$: Subject<R | undefined> = new Subject<R | undefined>();
    let isClosed: boolean = false;

    const close: (result?: R) => void = (result?: R): void => {
      if (isClosed) {
        return;
      }
      isClosed = true;
      beforeClosed$.next(result);
      beforeClosed$.complete();
      this.activeDialogs.update((dialogs: readonly OverlayDialogRef[]): readonly OverlayDialogRef[] =>
        dialogs.filter((item: OverlayDialogRef): boolean => item.id !== dialogId),
      );
      overlayRef.dispose();
      afterClosed$.next(result);
      afterClosed$.complete();
      if (restoreFocus) {
        previouslyFocused?.focus();
      }
    };

    const dialogRef: OverlayDialogRef<R> = {
      id: dialogId,
      overlayRef,
      close,
      beforeClosed: (): Observable<R | undefined> => beforeClosed$.asObservable(),
      afterClosed: (): Observable<R | undefined> => afterClosed$.asObservable(),
      backdropClick: (): Observable<MouseEvent> => overlayRef.backdropClick(),
      keydownEvents: (): Observable<KeyboardEvent> => overlayRef.keydownEvents(),
    };

    this.activeDialogs.update((dialogs: readonly OverlayDialogRef[]): readonly OverlayDialogRef[] => [
      ...dialogs,
      dialogRef,
    ]);

    const dismissalSources: readonly Observable<unknown>[] = [
      ...(closeOnBackdrop ? [overlayRef.backdropClick()] : []),
      ...(closeOnEscape
        ? [
          overlayRef
            .keydownEvents()
            .pipe(filter((event: KeyboardEvent): boolean => event.key === 'Escape')),
        ]
        : []),
    ];

    if (dismissalSources.length > 0) {
      merge(...dismissalSources)
        .pipe(take(1))
        .subscribe((): void => close());
    }

    return {
      overlayRef,
      dialogRef,
    };
  }
}
