import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  ModelSignal,
  OutputEmitterRef,
  Signal,
  computed,
  input,
  model,
  output,
} from '@angular/core';

/**
 * Variantes sémantiques supportées par `cdk-chip`.
 */
export type ChipVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

/**
 * Puce compacte interactive pouvant être sélectionnable et/ou supprimable.
 *
 * @example
 * ```html
 * <cdk-chip variant="primary" [selectable]="true" [(selected)]="isActive">Angular</cdk-chip>
 * <cdk-chip [removable]="true" (removed)="removeTag()">TypeScript</cdk-chip>
 * ```
 */
@Component({
  selector: 'cdk-chip',
  standalone: true,
  templateUrl: './chip.component.html',
  styleUrl: './chip.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipComponent {
  /** Variante chromatique de la puce. */
  public readonly variant: InputSignal<ChipVariant> = input<ChipVariant>('default');

  /** État sélectionné synchronisé de façon bidirectionnelle. */
  public readonly selected: ModelSignal<boolean> = model<boolean>(false);

  /** Autorise le basculement de sélection par clic. */
  public readonly selectable: InputSignal<boolean> = input<boolean>(false);

  /** Affiche un bouton de suppression accessible. */
  public readonly removable: InputSignal<boolean> = input<boolean>(false);

  /** Désactive les interactions sur la puce. */
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  /** Libellé accessible du bouton de suppression. */
  public readonly removeAriaLabel: InputSignal<string> = input<string>('Supprimer la puce');

  /** Émis lorsque l'utilisateur demande la suppression de la puce. */
  public readonly removed: OutputEmitterRef<void> = output<void>();

  /** Classes CSS calculées selon la variante et les états. */
  public readonly chipClasses: Signal<string> = computed<string>((): string => {
    const classes: readonly string[] = [
      'cdk-chip',
      `cdk-chip--${this.variant()}`,
      ...(this.selected() ? ['cdk-chip--selected'] : []),
      ...(this.disabled() ? ['cdk-chip--disabled'] : []),
    ];
    return classes.join(' ');
  });

  /** Bascule l'état `selected` lorsque la puce est sélectionnable et active. */
  public onToggle(): void {
    if (!this.selectable() || this.disabled()) {
      return;
    }
    this.selected.update((current: boolean): boolean => !current);
  }

  /** Déclenche l'événement `removed` sans propager le clic à la sélection. */
  public onRemove(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled()) {
      return;
    }
    this.removed.emit();
  }
}
