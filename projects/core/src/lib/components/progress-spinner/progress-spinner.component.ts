import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';
import { ProgressVariant } from '../progress-bar';

/**
 * Modes d'affichage supportés par `cdk-progress-spinner`.
 */
export type SpinnerMode = 'determinate' | 'indeterminate';

/**
 * Tailles prédéfinies supportées par `cdk-progress-spinner`.
 */
export type SpinnerSize = 'sm' | 'md' | 'lg';

const SPINNER_RADIUS: number = 20;
const SPINNER_CIRCUMFERENCE: number = 2 * Math.PI * SPINNER_RADIUS;

function clampPercent(raw: number): number {
  if (!Number.isFinite(raw)) {
    return 0;
  }
  return Math.min(100, Math.max(0, raw));
}

/**
 * Indicateur de progression circulaire accessible basé sur SVG.
 *
 * Prend en charge les modes `indeterminate` et `determinate`, trois tailles
 * (`sm`, `md`, `lg`) et quatre variantes sémantiques alignées sur les tokens `--cdk-*`.
 *
 * @example
 * ```html
 * <cdk-progress-spinner mode="indeterminate" size="md" ariaLabel="Chargement" />
 * <cdk-progress-spinner mode="determinate" [value]="75" variant="success" />
 * ```
 */
@Component({
  selector: 'cdk-progress-spinner',
  standalone: true,
  templateUrl: './progress-spinner.component.html',
  styleUrl: './progress-spinner.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressSpinnerComponent {
  /** Circonférence constante du cercle SVG (`2 * π * 20`). */
  public readonly circumference: number = SPINNER_CIRCUMFERENCE;

  /** Mode de progression actif. */
  public readonly mode: InputSignal<SpinnerMode> = input<SpinnerMode>('indeterminate');

  /** Valeur courante en pourcentage (`0` à `100`) en mode `determinate`. */
  public readonly value: InputSignal<number> = input<number>(0);

  /** Taille prédéfinie de l'indicateur. */
  public readonly size: InputSignal<SpinnerSize> = input<SpinnerSize>('md');

  /** Variante sémantique de couleur. */
  public readonly variant: InputSignal<ProgressVariant> = input<ProgressVariant>('primary');

  /** Libellé accessible annoncé par les lecteurs d'écran. */
  public readonly ariaLabel: InputSignal<string> = input<string>('Chargement');

  /** Valeur bornée entre `0` et `100`. */
  public readonly clampedValue: Signal<number> = computed<number>((): number =>
    clampPercent(this.value()),
  );

  /** Décalage SVG `stroke-dashoffset` calculé à partir de la valeur. */
  public readonly dashOffset: Signal<number> = computed<number>((): number => {
    if (this.mode() === 'indeterminate') {
      return SPINNER_CIRCUMFERENCE * 0.72;
    }
    return SPINNER_CIRCUMFERENCE * (1 - this.clampedValue() / 100);
  });

  /** Valeur exposée à `aria-valuenow` (`null` en mode indéterminé). */
  public readonly ariaValueNow: Signal<number | null> = computed<number | null>(
    (): number | null => (this.mode() === 'indeterminate' ? null : this.clampedValue()),
  );

  /** Classes CSS calculées selon la taille, la variante et le mode. */
  public readonly spinnerClasses: Signal<string> = computed<string>(
    (): string =>
      `cdk-spinner cdk-spinner--${this.size()} cdk-spinner--${this.variant()} cdk-spinner--${this.mode()}`,
  );
}
