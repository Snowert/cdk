import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';

/**
 * Orientation supportée par le séparateur `cdk-divider`.
 */
export type DividerOrientation = 'horizontal' | 'vertical';

/**
 * Ligne de séparation visuelle et sémantique (`role="separator"`).
 *
 * S'adapte automatiquement à l'orientation horizontale ou verticale et peut être
 * décalée (`inset`) pour s'aligner avec le contenu d'une liste ou d'une carte.
 *
 * @example
 * ```html
 * <cdk-divider />
 * <cdk-divider [inset]="true" />
 * <cdk-divider orientation="vertical" />
 * ```
 */
@Component({
  selector: 'cdk-divider',
  standalone: true,
  templateUrl: './divider.component.html',
  styleUrl: './divider.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.cdk-divider-host--vertical]': "orientation() === 'vertical'",
  },
})
export class DividerComponent {
  /** Orientation du séparateur (`horizontal` ou `vertical`). */
  public readonly orientation: InputSignal<DividerOrientation> =
    input<DividerOrientation>('horizontal');

  /** Applique un retrait latéral ou vertical via `--cdk-space-4`. */
  public readonly inset: InputSignal<boolean> = input<boolean>(false);

  /** Classes CSS calculées selon l'orientation et le retrait. */
  public readonly dividerClasses: Signal<string> = computed<string>((): string => {
    const orientationClass: string = `cdk-divider--${this.orientation()}`;
    return this.inset()
      ? `cdk-divider ${orientationClass} cdk-divider--inset`
      : `cdk-divider ${orientationClass}`;
  });
}
