import { ChangeDetectionStrategy, Component, ElementRef, Signal, viewChild } from '@angular/core';
import { AbstractBooleanControl } from '../../../../forms';

/**
 * Interrupteur accessible (`role="switch"`) héritant de {@link AbstractBooleanControl}.
 *
 * Compatible nativement avec Signal Forms (`[formField]`) et `[(value)]`.
 *
 * @example
 * ```html
 * <cdk-slide-toggle label="Mode maintenance" [formField]="settingsForm.maintenance" />
 * ```
 */
@Component({
  selector: 'cdk-slide-toggle',
  standalone: true,
  templateUrl: './slide-toggle.component.html',
  styleUrl: './slide-toggle.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SlideToggleComponent extends AbstractBooleanControl {
  private readonly controlElement: Signal<ElementRef<HTMLButtonElement> | undefined> =
    viewChild<ElementRef<HTMLButtonElement>>('controlEl');

  /** Place le focus clavier sur le bouton `role="switch"`. */
  public override focus(options?: FocusOptions): void {
    this.controlElement()?.nativeElement.focus(options);
  }
}
