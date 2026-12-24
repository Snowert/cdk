import { ComponentType, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal, TemplatePortal } from '@angular/cdk/portal';
import {
  Injectable,
  InjectionToken,
  Injector,
  TemplateRef,
  ViewContainerRef,
  inject,
} from '@angular/core';
import { Observable, Subject, filter, merge, take } from 'rxjs';
import { Uuid, generateUuidV4 } from '../utils';

/**
 * Jeton d'injection fournissant les données typées passées à une feuille inférieure.
 */
export const BOTTOM_SHEET_DATA: InjectionToken<unknown> = new InjectionToken<unknown>(
  'BOTTOM_SHEET_DATA',
);

/**
 * Jeton d'injection fournissant la référence {@link BottomSheetRef} courante.
 */
export const BOTTOM_SHEET_REF: InjectionToken<BottomSheetRef<unknown>> = new InjectionToken<
  BottomSheetRef<unknown>
>('BOTTOM_SHEET_REF');

/**
 * Options de configuration pour l'ouverture d'une feuille inférieure.
 */
export interface BottomSheetConfig<D = unknown> {
  /** Données injectables dans le composant via `BOTTOM_SHEET_DATA`. */
  readonly data?: D;
  /** Désactive la fermeture par clic sur le backdrop ou touche `Escape`. */
  readonly disableClose?: boolean;
  /** Restaure le focus clavier à la fermeture (défaut : `true`). */
  readonly restoreFocus?: boolean;
  /** Injecteur parent utilisé lors de l'instanciation via `openComponent`. */
  readonly injector?: Injector;
}

/**
 * Référence retournée à l'ouverture d'une feuille inférieure.
 */
export interface BottomSheetRef<R = unknown> {
  /** Identifiant UUID unique de la feuille ouverte. */
  readonly id: Uuid;
  /** Ferme la feuille et émet le résultat éventuel. */
  close(result?: R): void;
  /** Flux émis une seule fois lors de la fermeture. */
  afterClosed(): Observable<R | undefined>;
}

/**
 * Service singleton orchestrant les feuilles inférieures (`cdk-bottom-sheet`) via `@angular/cdk/overlay`.
 *
 * @example
 * ```ts
 * private readonly sheets: BottomSheetService = inject(BottomSheetService);
 *
 * public open(tpl: TemplateRef<unknown>, vcr: ViewContainerRef): void {
 *   this.sheetRef.set(this.sheets.openTemplate(tpl, vcr));
 * }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class BottomSheetService {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly rootInjector: Injector = inject(Injector);

  /** Ouvre un `TemplateRef` ancré en bas de la fenêtre. */
  public openTemplate<R = unknown, D = unknown>(
    template: TemplateRef<unknown>,
    vcr: ViewContainerRef,
    config: BottomSheetConfig<D> = {},
  ): BottomSheetRef<R> {
    const {
      overlayRef,
      sheetRef,
    }: {
      readonly overlayRef: OverlayRef;
      readonly sheetRef: BottomSheetRef<R>;
    } = this.createSheet<R, D>(config);
    overlayRef.attach(new TemplatePortal(template, vcr));
    return sheetRef;
  }

  /** Ouvre un composant standalone ancré en bas avec injection de `BOTTOM_SHEET_DATA` et `BOTTOM_SHEET_REF`. */
  public openComponent<T, D = unknown, R = unknown>(
    component: ComponentType<T>,
    config: BottomSheetConfig<D> = {},
  ): BottomSheetRef<R> {
    const {
      overlayRef,
      sheetRef,
    }: {
      readonly overlayRef: OverlayRef;
      readonly sheetRef: BottomSheetRef<R>;
    } = this.createSheet<R, D>(config);
    const childInjector: Injector = Injector.create({
      parent: config.injector ?? this.rootInjector,
      providers: [
        { provide: BOTTOM_SHEET_DATA, useValue: config.data },
        { provide: BOTTOM_SHEET_REF, useValue: sheetRef },
      ],
    });
    overlayRef.attach(new ComponentPortal(component, null, childInjector));
    return sheetRef;
  }

  private createSheet<R, D>(config: BottomSheetConfig<D>): {
    readonly overlayRef: OverlayRef;
    readonly sheetRef: BottomSheetRef<R>;
  } {
    const sheetId: Uuid = generateUuidV4();
    const disableClose: boolean = config.disableClose ?? false;
    const restoreFocus: boolean = config.restoreFocus ?? true;
    const previouslyFocused: HTMLElement | null =
      typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const overlayRef: OverlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'cdk-ui-backdrop',
      panelClass: 'cdk-ui-panel',
      width: 'min(100vw, 640px)',
      positionStrategy: this.overlay.position().global().centerHorizontally().bottom('0'),
      scrollStrategy: this.overlay.scrollStrategies.block(),
    });

    const afterClosed$: Subject<R | undefined> = new Subject<R | undefined>();
    let isClosed: boolean = false;

    const close: (result?: R) => void = (result?: R): void => {
      if (isClosed) {
        return;
      }
      isClosed = true;
      overlayRef.dispose();
      afterClosed$.next(result);
      afterClosed$.complete();
      if (restoreFocus) {
        previouslyFocused?.focus();
      }
    };

    if (!disableClose) {
      merge(
        overlayRef.backdropClick(),
        overlayRef.keydownEvents().pipe(filter((event: KeyboardEvent): boolean => event.key === 'Escape')),
      )
        .pipe(take(1))
        .subscribe((): void => close());
    }

    return {
      overlayRef,
      sheetRef: {
        id: sheetId,
        close,
        afterClosed: (): Observable<R | undefined> => afterClosed$.asObservable(),
      },
    };
  }
}
