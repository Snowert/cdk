import {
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

const RIPPLE_CLEANUP_MS: number = 580;

/**
 * Directive ajoutant un effet visuel d'onde tactile au clic/appui (`pointerdown`).
 *
 * Les styles associés `.cdk-ripple-host` et `.cdk-ripple-wave` sont définis dans
 * `styles/tokens.css` et respectent `prefers-reduced-motion: reduce`.
 *
 * @example
 * ```html
 * <div cdkRipple class="surface-cliquable">Cliquez ici</div>
 * <button type="button" cdkRipple [cdkRippleCentered]="true">Centre</button>
 * ```
 */
@Directive({
  selector: '[cdkRipple]',
  standalone: true,
  host: {
    class: 'cdk-ripple-host',
    '(pointerdown)': 'launch($event)',
  },
})
export class RippleDirective {
  private readonly elementRef: ElementRef<HTMLElement> = inject(ElementRef<HTMLElement>);
  private readonly renderer: Renderer2 = inject(Renderer2);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly activeTimers: WritableSignal<ReadonlySet<ReturnType<typeof setTimeout>>> =
    signal<ReadonlySet<ReturnType<typeof setTimeout>>>(new Set<ReturnType<typeof setTimeout>>());

  /** Désactive la création d'ondes. */
  public readonly cdkRippleDisabled: InputSignal<boolean> = input<boolean>(false);

  /** Centre systématiquement l'onde sur l'élément hôte. */
  public readonly cdkRippleCentered: InputSignal<boolean> = input<boolean>(false);

  public constructor() {
    this.destroyRef.onDestroy((): void => {
      for (const timer of this.activeTimers()) {
        clearTimeout(timer);
      }
      this.activeTimers.set(new Set<ReturnType<typeof setTimeout>>());
    });
  }

  /** Déclenche une onde depuis les coordonnées du pointeur (ou depuis le centre). */
  public launch(event: PointerEvent): void {
    if (this.cdkRippleDisabled()) {
      return;
    }
    const host: HTMLElement = this.elementRef.nativeElement;
    const rect: DOMRect = host.getBoundingClientRect();
    const maxDim: number = Math.max(rect.width, rect.height, 1);
    const size: number = maxDim * 2;
    const originX: number = this.cdkRippleCentered() ? rect.width / 2 : event.clientX - rect.left;
    const originY: number = this.cdkRippleCentered() ? rect.height / 2 : event.clientY - rect.top;

    const wave: HTMLSpanElement = this.renderer.createElement('span') as HTMLSpanElement;
    this.renderer.addClass(wave, 'cdk-ripple-wave');
    this.renderer.setAttribute(wave, 'aria-hidden', 'true');
    this.renderer.setStyle(wave, 'width', `${size}px`);
    this.renderer.setStyle(wave, 'height', `${size}px`);
    this.renderer.setStyle(wave, 'left', `${originX - size / 2}px`);
    this.renderer.setStyle(wave, 'top', `${originY - size / 2}px`);
    this.renderer.appendChild(host, wave);

    const cleanup: () => void = (): void => {
      if (wave.parentNode === host) {
        this.renderer.removeChild(host, wave);
      }
    };

    const timer: ReturnType<typeof setTimeout> = setTimeout((): void => {
      this.activeTimers.update(
        (
          current: ReadonlySet<ReturnType<typeof setTimeout>>,
        ): ReadonlySet<ReturnType<typeof setTimeout>> =>
          new Set<ReturnType<typeof setTimeout>>(
            [...current].filter((item: ReturnType<typeof setTimeout>): boolean => item !== timer),
          ),
      );
      cleanup();
    }, RIPPLE_CLEANUP_MS);
    this.activeTimers.update(
      (
        current: ReadonlySet<ReturnType<typeof setTimeout>>,
      ): ReadonlySet<ReturnType<typeof setTimeout>> =>
        new Set<ReturnType<typeof setTimeout>>([...current, timer]),
    );
  }
}
