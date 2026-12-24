import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  Signal,
  computed,
  input,
  viewChildren,
} from '@angular/core';
import { AbstractNumericControl } from '../../../../forms';
import {
  DurationParts,
  DurationUnit,
  durationPartsToSeconds,
  durationUnitToSeconds,
  formatIsoDuration,
  resolveDurationUnits,
  secondsToDurationParts,
} from '../../../../utils';
import { FormFieldComponent } from '../../field/form-field';

/**
 * Champ de saisie de durée segmenté (`j`, `h`, `min`, `s`) héritant de {@link AbstractNumericControl}.
 *
 * La valeur du modèle est stockée en **secondes** (`number`). Les bornes `maxUnit` (segment haut)
 * et `minUnit` (segment bas) permettent de n'afficher que la plage utile :
 * - `maxUnit="h" minUnit="h"` → heures uniquement ;
 * - `maxUnit="m" minUnit="s"` → minutes et secondes (`90 min 0 s` pour `5400s`) ;
 * - `maxUnit="d" minUnit="s"` → jours, heures, minutes et secondes.
 *
 * @example
 * ```html
 * <cdk-duration-input
 *   label="Temps estimé"
 *   maxUnit="h"
 *   minUnit="m"
 *   [showIsoHint]="true"
 *   [formField]="form.estimatedSeconds"
 * />
 * ```
 */
@Component({
  selector: 'cdk-duration-input',
  standalone: true,
  imports: [FormFieldComponent],
  templateUrl: './duration-input.component.html',
  styleUrl: './duration-input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DurationInputComponent extends AbstractNumericControl {
  private readonly segmentElements: Signal<readonly ElementRef<HTMLInputElement>[]> =
    viewChildren<ElementRef<HTMLInputElement>>('segmentEl');

  /** Borne maximale par défaut portée à 1 an (`31 536 000` secondes). */
  public override readonly fallbackMax: InputSignal<number> = input<number>(31536000);

  /** Segment le plus élevé affiché (`d`, `h`, `m` ou `s`). */
  public readonly maxUnit: InputSignal<DurationUnit> = input<DurationUnit>('h');

  /** Segment le plus fin affiché (`d`, `h`, `m` ou `s`). */
  public readonly minUnit: InputSignal<DurationUnit> = input<DurationUnit>('s');

  /** Affiche la représentation ISO 8601 (`PT1H30M`) en suffixe discret. */
  public readonly showIsoHint: InputSignal<boolean> = input<boolean>(false);

  /** Liste ordonnée des segments effectivement affichés. */
  public readonly activeUnits: Signal<readonly DurationUnit[]> = computed<readonly DurationUnit[]>(
    (): readonly DurationUnit[] => resolveDurationUnits(this.maxUnit(), this.minUnit()),
  );

  /** Décomposition courante de la valeur en segments `[maxUnit .. minUnit]`. */
  public readonly parts: Signal<DurationParts> = computed<DurationParts>((): DurationParts =>
    secondsToDurationParts(this.value(), this.maxUnit(), this.minUnit()),
  );

  /** Formatage ISO 8601 de la durée totale courante. */
  public readonly isoValue: Signal<string> = computed<string>((): string =>
    formatIsoDuration(this.value()),
  );

  /** Retourne la valeur numérique du segment demandé. */
  public partValue(unit: DurationUnit): number {
    const current: DurationParts = this.parts();
    switch (unit) {
      case 'd':
        return current.d;
      case 'h':
        return current.h;
      case 'm':
        return current.m;
      case 's':
      default:
        return current.s;
    }
  }

  /** Retourne le libellé court affiché à côté du segment. */
  public unitLabel(unit: DurationUnit): string {
    switch (unit) {
      case 'd':
        return 'j';
      case 'h':
        return 'h';
      case 'm':
        return 'min';
      case 's':
      default:
        return 's';
    }
  }

  /** Retourne le libellé accessible (`aria-label`) du segment. */
  public unitAriaLabel(unit: DurationUnit): string {
    switch (unit) {
      case 'd':
        return 'Jours';
      case 'h':
        return 'Heures';
      case 'm':
        return 'Minutes';
      case 's':
      default:
        return 'Secondes';
    }
  }

  /** Met à jour la durée totale lorsqu'un segment est modifié au clavier. */
  public onSegmentInput(unit: DurationUnit, event: Event): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const target: HTMLInputElement = event.target as HTMLInputElement;
    const rawNumber: number = Number(target.value);
    const nextVal: number = Number.isFinite(rawNumber) ? Math.max(0, Math.floor(rawNumber)) : 0;
    const updatedParts: DurationParts = this.withPart(this.parts(), unit, nextVal);
    const total: number = durationPartsToSeconds(updatedParts, this.activeUnits());
    this.value.set(this.clampNumber(total));
  }

  /** Gère les flèches `ArrowUp` / `ArrowDown` avec report automatique entre segments. */
  public onSegmentKeydown(unit: DurationUnit, event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const delta: number = durationUnitToSeconds(unit);
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        this.value.set(this.clampNumber(this.value() + delta));
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.value.set(this.clampNumber(this.value() - delta));
        break;
      default:
        break;
    }
  }

  /** Place le focus clavier sur le premier segment affiché. */
  public override focus(options?: FocusOptions): void {
    this.segmentElements()[0]?.nativeElement.focus(options);
  }

  private withPart(parts: DurationParts, unit: DurationUnit, nextVal: number): DurationParts {
    switch (unit) {
      case 'd':
        return { ...parts, d: nextVal };
      case 'h':
        return { ...parts, h: nextVal };
      case 'm':
        return { ...parts, m: nextVal };
      case 's':
      default:
        return { ...parts, s: nextVal };
    }
  }
}
