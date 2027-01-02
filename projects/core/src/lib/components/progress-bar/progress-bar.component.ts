import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';

/**
 * Modes d'affichage supportés par `cdk-progress-bar`.
 */
export type ProgressMode = 'determinate' | 'indeterminate' | 'buffer';

/**
 * Variantes sémantiques supportées par `cdk-progress-bar` et `cdk-progress-spinner`.
 */
export type ProgressVariant = 'primary' | 'success' | 'warning' | 'danger';

function clampPercent(raw: number): number {
  if (!Number.isFinite(raw)) {
    return 0;
  }
  return Math.min(100, Math.max(0, raw));
}

/**
 * Barre de progression horizontale accessible (`role="progressbar"`).
 *
 * Prend en charge les modes `determinate`, `indeterminate` et `buffer` avec
 * quatre variantes chromatiques pilotées par les tokens `--cdk-*`.
 *
 * @example
 * ```html
 * <cdk-progress-bar [value]="64" variant="primary" ariaLabel="Téléchargement" />
 * <cdk-progress-bar mode="indeterminate" variant="warning" />
 * ```
 */
@Component({
  selector: 'cdk-progress-bar',
  standalone: true,
  templateUrl: './progress-bar.component.html',
  styleUrl: './progress-bar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBarComponent {
  /** Mode de progression actif. */
  public readonly mode: InputSignal<ProgressMode> = input<ProgressMode>('determinate');

  /** Valeur courante en pourcentage (`0` à `100`). */
  public readonly value: InputSignal<number> = input<number>(0);

  /** Valeur du tampon en pourcentage (`0` à `100`) pour le mode `buffer`. */
  public readonly bufferValue: InputSignal<number> = input<number>(0);

  /** Variante sémantique de couleur. */
  public readonly variant: InputSignal<ProgressVariant> = input<ProgressVariant>('primary');

  /** Libellé accessible annoncé par les lecteurs d'écran. */
  public readonly ariaLabel: InputSignal<string> = input<string>('Progression');

  /** Valeur principale bornée entre `0` et `100`. */
  public readonly clampedValue: Signal<number> = computed<number>((): number =>
    clampPercent(this.value()),
  );

  /** Valeur du tampon bornée entre `0` et `100`. */
  public readonly clampedBuffer: Signal<number> = computed<number>((): number =>
    clampPercent(this.bufferValue()),
  );

  /** Transformation CSS du tampon basée sur `scaleX` (accélérée GPU). */
  public readonly bufferTransform: Signal<string> = computed<string>(
    (): string => `scaleX(${this.clampedBuffer() / 100})`,
  );

  /** Transformation CSS de la barre principale basée sur `scaleX` (`null` en mode indéterminé). */
  public readonly fillTransform: Signal<string | null> = computed<string | null>(
    (): string | null =>
      this.mode() === 'indeterminate' ? null : `scaleX(${this.clampedValue() / 100})`,
  );

  /** Classes CSS du conteneur selon le mode et la variante. */
  public readonly barClasses: Signal<string> = computed<string>(
    (): string => `cdk-progress-bar cdk-progress-bar--${this.variant()} cdk-progress-bar--${this.mode()}`,
  );

  /** Valeur exposée à `aria-valuenow` (`null` en mode indéterminé). */
  public readonly ariaValueNow: Signal<number | null> = computed<number | null>(
    (): number | null => (this.mode() === 'indeterminate' ? null : this.clampedValue()),
  );
}
