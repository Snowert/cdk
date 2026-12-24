import { ChangeDetectionStrategy, Component, InputSignal, input } from '@angular/core';
import { Uuid } from '../../utils';

/**
 * Positions prédéfinies supportées par la directive `[cdkTooltip]`.
 */
export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

/**
 * Panneau d'infobulle accessible instancié dynamiquement par {@link TooltipDirective}.
 */
@Component({
  selector: 'cdk-tooltip',
  standalone: true,
  templateUrl: './tooltip.component.html',
  styleUrl: './tooltip.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipComponent {
  /** Texte affiché à l'intérieur de l'infobulle. */
  public readonly text: InputSignal<string> = input.required<string>();

  /** Identifiant ARIA lié à `aria-describedby` sur l'élément hôte. */
  public readonly tooltipId: InputSignal<Uuid> = input.required<Uuid>();
}
