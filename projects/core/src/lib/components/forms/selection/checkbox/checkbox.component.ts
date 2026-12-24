import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ModelSignal,
  Signal,
  model,
  viewChild,
} from '@angular/core';
import { AbstractBooleanControl } from '../../../../forms';

/**
 * Case à cocher accessible héritant de {@link AbstractBooleanControl}.
 *
 * Compatible nativement avec Signal Forms (`[formField]`), l'état `indeterminate`
 * et la position du libellé (`before` / `after`).
 *
 * @example
 * ```html
 * <cdk-checkbox label="J'accepte les conditions" [formField]="form.terms" />
 * ```
 */
@Component({
  selector: 'cdk-checkbox',
  standalone: true,
  templateUrl: './checkbox.component.html',
  styleUrl: './checkbox.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxComponent extends AbstractBooleanControl {
  private readonly controlElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('controlEl');

  /** État visuel indéterminé (sélection partielle). */
  public readonly indeterminate: ModelSignal<boolean> = model<boolean>(false);

  /** Empêche le basculement natif au clic lorsque la case est en lecture seule ou désactivée. */
  public onCheckboxClick(event: Event): void {
    if (this.readonly() || this.disabled()) {
      event.preventDefault();
    }
  }

  /** Bloque la touche Espace lorsque la case est en lecture seule ou désactivée. */
  public onCheckboxKeydown(event: KeyboardEvent): void {
    if ((this.readonly() || this.disabled()) && event.key === ' ') {
      event.preventDefault();
    }
  }

  /** Gère la modification et réinitialise l'état `indeterminate`. */
  public onCheckboxChange(event: Event): void {
    if (this.disabled() || this.readonly()) {
      const target: HTMLInputElement = event.target as HTMLInputElement;
      target.checked = this.value();
      return;
    }
    this.indeterminate.set(false);
    this.onCheckedChange(event);
  }

  /** Place le focus clavier sur l'élément `<input type="checkbox">`. */
  public override focus(options?: FocusOptions): void {
    this.controlElement()?.nativeElement.focus(options);
  }
}
