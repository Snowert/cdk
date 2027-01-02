import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  Signal,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { ListComponent } from '../list.component';

/**
 * Élément individuel d'une {@link ListComponent}.
 *
 * Prend en charge un mode interactif (bouton accessible), les emplacements projetés
 * `[cdkListLeading]` et `[cdkListTrailing]`, ainsi que les états `selected` et `disabled`.
 *
 * @example
 * ```html
 * <cdk-list-item [interactive]="true" [selected]="true" (activated)="selectItem()">
 *   <cdk-icon cdkListLeading [icon]="faFile" />
 *   Rapport mensuel
 *   <cdk-badge cdkListTrailing variant="success">Prêt</cdk-badge>
 * </cdk-list-item>
 * ```
 */
@Component({
  selector: 'cdk-list-item',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './list-item.component.html',
  styleUrl: './list-item.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'listitem',
    '[class.cdk-list-item-host--divided]': 'isDivided()',
  },
})
export class ListItemComponent {
  private readonly parentList: ListComponent | null = inject(ListComponent, { optional: true });

  /** Rend l'élément cliquable et focusable au clavier. */
  public readonly interactive: InputSignal<boolean> = input<boolean>(false);

  /** Met en évidence l'élément comme actif ou sélectionné. */
  public readonly selected: InputSignal<boolean> = input<boolean>(false);

  /** Désactive l'élément interactif. */
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  /** Émis lors de l'activation d'un élément interactif. */
  public readonly activated: OutputEmitterRef<void> = output<void>();

  /** Indique si la liste parente affiche des séparateurs entre les éléments. */
  public readonly isDivided: Signal<boolean> = computed<boolean>(
    (): boolean => this.parentList?.divided() ?? false,
  );

  /** Classes CSS calculées selon les états de l'élément. */
  public readonly itemClasses: Signal<string> = computed<string>((): string => {
    const classes: readonly string[] = [
      'cdk-list-item',
      ...(this.parentList?.dense() ? ['cdk-list-item--dense'] : []),
      ...(this.interactive() ? ['cdk-list-item--interactive'] : []),
      ...(this.selected() ? ['cdk-list-item--selected'] : []),
      ...(this.disabled() ? ['cdk-list-item--disabled'] : []),
    ];
    return classes.join(' ');
  });

  /** Émet `activated` si l'élément est actif. */
  public onActivate(): void {
    if (this.disabled()) {
      return;
    }
    this.activated.emit();
  }
}
