import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ModelSignal,
  Signal,
  model,
  viewChildren,
} from '@angular/core';
import { AbstractSelectionControl, SelectOption } from '../../../../forms';

/**
 * Groupe de boutons segmentés exclusifs héritant de {@link AbstractSelectionControl}.
 *
 * @example
 * ```html
 * <cdk-button-toggle
 *   label="Vue active"
 *   [options]="views"
 *   [formField]="toolbarForm.view"
 * />
 * ```
 */
@Component({
  selector: 'cdk-button-toggle',
  standalone: true,
  templateUrl: './button-toggle.component.html',
  styleUrl: './button-toggle.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonToggleComponent extends AbstractSelectionControl<string> {
  private readonly buttons: Signal<readonly ElementRef<HTMLButtonElement>[]> =
    viewChildren<ElementRef<HTMLButtonElement>>('toggleBtn');

  /** Valeur sélectionnée synchronisée avec `[formField]` ou `[(value)]`. */
  public override readonly value: ModelSignal<string> = model<string>('');

  /** Retourne `0` pour le bouton actif du groupe (roving tabindex), `-1` pour les autres. */
  public getTabIndex(option: SelectOption<string>, index: number): number {
    const opts: readonly SelectOption<string>[] = this.options();
    const selectedIndex: number = opts.findIndex(
      (item: SelectOption<string>): boolean => this.isSelected(item.value),
    );
    if (selectedIndex >= 0) {
      return selectedIndex === index ? 0 : -1;
    }
    const firstEnabledIndex: number = opts.findIndex(
      (item: SelectOption<string>): boolean => item.disabled !== true,
    );
    if (firstEnabledIndex >= 0) {
      return firstEnabledIndex === index && option.disabled !== true ? 0 : -1;
    }
    return index === 0 ? 0 : -1;
  }

  /** Gère la navigation clavier WAI-ARIA (`ArrowRight`/`ArrowDown`, `ArrowLeft`/`ArrowUp`, `Home`, `End`). */
  public onOptionKeydown(event: KeyboardEvent, currentIndex: number): void {
    const opts: readonly SelectOption<string>[] = this.options();
    const enabledIndices: readonly number[] = opts
      .map((option: SelectOption<string>, idx: number): number =>
        option.disabled === true ? -1 : idx,
      )
      .filter((idx: number): boolean => idx >= 0);
    if (enabledIndices.length === 0) {
      return;
    }
    const pos: number = enabledIndices.indexOf(currentIndex);

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': {
        event.preventDefault();
        const targetIdx: number = enabledIndices[(pos + 1) % enabledIndices.length];
        this.activateOptionAt(targetIdx);
        break;
      }
      case 'ArrowLeft':
      case 'ArrowUp': {
        event.preventDefault();
        const targetIdx: number =
          enabledIndices[pos <= 0 ? enabledIndices.length - 1 : pos - 1];
        this.activateOptionAt(targetIdx);
        break;
      }
      case 'Home':
        event.preventDefault();
        this.activateOptionAt(enabledIndices[0]);
        break;
      case 'End':
        event.preventDefault();
        this.activateOptionAt(enabledIndices[enabledIndices.length - 1]);
        break;
      default:
        break;
    }
  }

  /** Place le focus clavier sur le premier bouton du groupe. */
  public override focus(options?: FocusOptions): void {
    this.buttons()[0]?.nativeElement.focus(options);
  }

  /** Réinitialise la sélection à une chaîne vide. */
  public override reset(): void {
    this.value.set('');
  }

  private activateOptionAt(index: number): void {
    const option: SelectOption<string> | undefined = this.options()[index];
    if (!option || option.disabled) {
      return;
    }
    this.buttons()[index]?.nativeElement.focus();
    if (!this.readonly() && !this.disabled()) {
      this.selectOption(option);
    }
  }
}
