import {
  Directive,
  InputSignal,
  ModelSignal,
  Signal,
  computed,
  input,
  model,
} from '@angular/core';
import { AbstractControl } from './abstract-control';

/**
 * Classe de base abstraite pour les contrôles numériques bornés (`cdk-slider`).
 */
@Directive()
export abstract class AbstractNumericControl extends AbstractControl<number> {
  /** Valeur numérique bidirectionnelle synchronisée avec `[formField]` ou `[(value)]`. */
  public override readonly value: ModelSignal<number> = model<number>(0);

  /** Pas d'incrément entre deux valeurs autorisées. */
  public readonly step: InputSignal<number> = input<number>(1);

  /** Borne minimale par défaut lorsque le schéma Signal Forms n'en fournit pas. */
  public readonly fallbackMin: InputSignal<number> = input<number>(0);

  /** Borne maximale par défaut lorsque le schéma Signal Forms n'en fournit pas. */
  public readonly fallbackMax: InputSignal<number> = input<number>(100);

  /** Borne minimale effective (`min()` prioritaire sur `fallbackMin()`). */
  public readonly resolvedMin: Signal<number> = computed<number>(
    (): number => this.min() ?? this.fallbackMin(),
  );

  /** Borne maximale effective (`max()` prioritaire sur `fallbackMax()`). */
  public readonly resolvedMax: Signal<number> = computed<number>(
    (): number => this.max() ?? this.fallbackMax(),
  );

  /** Position relative de la valeur entre `resolvedMin` et `resolvedMax` (`0` à `100`). */
  public readonly percentage: Signal<number> = computed<number>((): number => {
    const minVal: number = this.resolvedMin();
    const maxVal: number = this.resolvedMax();
    const span: number = maxVal - minVal;
    if (span <= 0) {
      return 0;
    }
    const clamped: number = this.clampNumber(this.value());
    return Math.min(100, Math.max(0, ((clamped - minVal) / span) * 100));
  });

  /** Réinitialise la valeur à la borne minimale effective. */
  public override reset(): void {
    this.value.set(this.resolvedMin());
  }

  protected clampNumber(raw: number): number {
    if (!Number.isFinite(raw)) {
      return this.resolvedMin();
    }
    return Math.min(this.resolvedMax(), Math.max(this.resolvedMin(), raw));
  }
}
