import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  Signal,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { AbstractNumericControl } from '../../../../forms';

const READONLY_SLIDER_KEYS: ReadonlySet<string> = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

/**
 * Curseur numérique accessible héritant de {@link AbstractNumericControl}.
 *
 * Compatible nativement avec Signal Forms (`[formField]`), `min`, `max`, `step`,
 * l'affichage de la valeur courante et d'une unité.
 *
 * @example
 * ```html
 * <cdk-slider label="Volume" [fallbackMin]="0" [fallbackMax]="100" unit="%" [formField]="form.volume" />
 * ```
 */
@Component({
  selector: 'cdk-slider',
  standalone: true,
  templateUrl: './slider.component.html',
  styleUrl: './slider.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderComponent extends AbstractNumericControl {
  private readonly rangeElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('rangeEl');

  /** Affiche la valeur numérique courante à droite du libellé. */
  public readonly showValue: InputSignal<boolean> = input<boolean>(true);

  /** Unité optionnelle affichée après la valeur (ex. `'%'`, `'ms'`). */
  public readonly unit: InputSignal<string> = input<string>('');

  /** Fond CSS en dégradé reflétant la progression du curseur. */
  public readonly trackBackground: Signal<string> = computed<string>((): string => {
    const pct: number = this.percentage();
    const fill: string = this.readonly() ? 'var(--cdk-text-muted)' : 'var(--cdk-action-primary)';
    return `linear-gradient(to right, ${fill} 0%, ${fill} ${pct}%, var(--cdk-bg-surface-subtle) ${pct}%, var(--cdk-bg-surface-subtle) 100%)`;
  });

  /** Bloque l'interaction pointeur lorsque le curseur est en lecture seule. */
  public onRangePointerDown(event: Event): void {
    if (this.readonly()) {
      event.preventDefault();
    }
  }

  /** Bloque les touches de déplacement lorsque le curseur est en lecture seule. */
  public onRangeKeydown(event: KeyboardEvent): void {
    if (this.readonly() && READONLY_SLIDER_KEYS.has(event.key)) {
      event.preventDefault();
    }
  }

  /** Met à jour la valeur numérique lors du déplacement du curseur. */
  public onRangeInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    if (this.disabled() || this.readonly()) {
      target.value = String(this.value());
      return;
    }
    this.value.set(this.clampNumber(Number(target.value)));
  }

  /** Place le focus clavier sur l'élément `<input type="range">`. */
  public override focus(options?: FocusOptions): void {
    this.rangeElement()?.nativeElement.focus(options);
  }
}
