import { ChangeDetectionStrategy, Component, InputSignal, input } from '@angular/core';

/**
 * Conteneur flexible regroupant une collection de puces {@link ChipComponent}.
 *
 * @example
 * ```html
 * <cdk-chips ariaLabel="Technologies">
 *   <cdk-chip variant="primary">Angular</cdk-chip>
 *   <cdk-chip>TypeScript</cdk-chip>
 * </cdk-chips>
 * ```
 */
@Component({
  selector: 'cdk-chips',
  standalone: true,
  templateUrl: './chips.component.html',
  styleUrl: './chips.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipsComponent {
  /** Libellé accessible du groupe de puces. */
  public readonly ariaLabel: InputSignal<string> = input<string>('Puces');
}
