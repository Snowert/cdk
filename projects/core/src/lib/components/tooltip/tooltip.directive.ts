import { ConnectedPosition, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import {
  ComponentRef,
  DestroyRef,
  Directive,
  ElementRef,
  InputSignal,
  Renderer2,
  WritableSignal,
  inject,
  input,
  signal,
} from '@angular/core';
import { Uuid, generateUuidV4 } from '../../utils';
import { TooltipComponent, TooltipPosition } from './tooltip.component';

const TOOLTIP_OFFSET: number = 8;

const TOOLTIP_POSITIONS: Readonly<Record<TooltipPosition, readonly ConnectedPosition[]>> = {
  top: [
    { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -TOOLTIP_OFFSET },
    { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: TOOLTIP_OFFSET },
  ],
  bottom: [
    { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: TOOLTIP_OFFSET },
    { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -TOOLTIP_OFFSET },
  ],
  left: [
    { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -TOOLTIP_OFFSET },
    { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: TOOLTIP_OFFSET },
  ],
  right: [
    { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: TOOLTIP_OFFSET },
    { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -TOOLTIP_OFFSET },
  ],
};

/**
 * Directive d'infobulle accessible positionnée via `@angular/cdk/overlay`.
 *
 * S'ouvre au survol ou au focus clavier (après un délai optionnel), se ferme à la perte
 * de focus, à la sortie du pointeur ou sur `Escape`, et associe `aria-describedby`.
 *
 * @example
 * ```html
 * <cdk-button cdkTooltip="Enregistrer les modifications" cdkTooltipPosition="top">
 *   Enregistrer
 * </cdk-button>
 * ```
 */
@Directive({
  selector: '[cdkTooltip]',
  standalone: true,
  host: {
    '(mouseenter)': 'scheduleShow()',
    '(mouseleave)': 'hide()',
    '(focus)': 'scheduleShow()',
    '(blur)': 'hide()',
    '(keydown.escape)': 'hide()',
  },
})
export class TooltipDirective {
  private readonly elementRef: ElementRef<HTMLElement> = inject(ElementRef<HTMLElement>);
  private readonly overlay: Overlay = inject(Overlay);
  private readonly renderer: Renderer2 = inject(Renderer2);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly tooltipId: Uuid = generateUuidV4();

  private readonly overlayRef: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(null);
  private readonly showTimer: WritableSignal<ReturnType<typeof setTimeout> | null> = signal<
    ReturnType<typeof setTimeout> | null
  >(null);

  /** Texte affiché dans l'infobulle. */
  public readonly cdkTooltip: InputSignal<string> = input<string>('');

  /** Position préférée par rapport à l'élément hôte. */
  public readonly cdkTooltipPosition: InputSignal<TooltipPosition> = input<TooltipPosition>('top');

  /** Désactive l'affichage de l'infobulle. */
  public readonly cdkTooltipDisabled: InputSignal<boolean> = input<boolean>(false);

  /** Délai d'ouverture en millisecondes. */
  public readonly cdkTooltipDelay: InputSignal<number> = input<number>(150);

  public constructor() {
    this.destroyRef.onDestroy((): void => {
      this.hide();
    });
  }

  /** Planifie l'affichage de l'infobulle selon le délai configuré. */
  public scheduleShow(): void {
    this.clearTimer();
    const message: string = this.cdkTooltip().trim();
    if (this.cdkTooltipDisabled() || message.length === 0) {
      return;
    }
    const delay: number = Math.max(0, this.cdkTooltipDelay());
    if (delay === 0) {
      this.show();
      return;
    }
    const timer: ReturnType<typeof setTimeout> = setTimeout((): void => {
      this.show();
    }, delay);
    this.showTimer.set(timer);
  }

  /** Affiche immédiatement l'infobulle dans un overlay positionné. */
  public show(): void {
    const message: string = this.cdkTooltip().trim();
    if (this.cdkTooltipDisabled() || message.length === 0 || this.overlayRef()) {
      return;
    }
    const positions: readonly ConnectedPosition[] = TOOLTIP_POSITIONS[this.cdkTooltipPosition()];
    const overlayRef: OverlayRef = this.overlay.create({
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(this.elementRef)
        .withPositions([...positions]),
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      hasBackdrop: false,
    });
    const ref: ComponentRef<TooltipComponent> = overlayRef.attach(
      new ComponentPortal(TooltipComponent),
    );
    ref.setInput('text', message);
    ref.setInput('tooltipId', this.tooltipId);
    this.renderer.setAttribute(this.elementRef.nativeElement, 'aria-describedby', this.tooltipId);
    this.overlayRef.set(overlayRef);
  }

  /** Ferme l'infobulle et nettoie l'attribut `aria-describedby`. */
  public hide(): void {
    this.clearTimer();
    const active: OverlayRef | null = this.overlayRef();
    if (active) {
      active.dispose();
      this.overlayRef.set(null);
      this.renderer.removeAttribute(this.elementRef.nativeElement, 'aria-describedby');
    }
  }

  private clearTimer(): void {
    const pending: ReturnType<typeof setTimeout> | null = this.showTimer();
    if (pending !== null) {
      clearTimeout(pending);
      this.showTimer.set(null);
    }
  }
}
