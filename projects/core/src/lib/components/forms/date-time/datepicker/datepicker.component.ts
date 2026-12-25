import { A11yModule } from '@angular/cdk/a11y';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  InputSignal,
  Signal,
  TemplateRef,
  ViewContainerRef,
  WritableSignal,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { filter, merge, take } from 'rxjs';
import { AbstractTextControl } from '../../../../forms';
import {
  CalendarDayCell,
  MONTH_LABELS,
  WEEKDAY_LABELS,
  buildCalendarGrid,
  formatIsoDate,
  parseIsoDate,
} from '../../../../utils';
import { FormFieldComponent } from '../../field/form-field';

export type { CalendarDayCell } from '../../../../utils';

/**
 * Mode de sélection supporté par `cdk-datepicker`.
 */
export type DatepickerMode = 'date' | 'range';

/**
 * Plage de dates ISO (`YYYY-MM-DD`).
 */
export interface DateRange {
  /** Date de début inclusive (chaîne vide si non sélectionnée). */
  readonly start: string;
  /** Date de fin inclusive (chaîne vide si non sélectionnée). */
  readonly end: string;
}

const RANGE_SEPARATOR: string = ' / ';

function parseDateRange(raw: string): DateRange {
  const parts: readonly string[] = raw.split('/').map((part: string): string => part.trim());
  return {
    start: parts[0] ?? '',
    end: parts[1] ?? '',
  };
}

/**
 * Sélecteur de date héritant de {@link AbstractTextControl}.
 *
 * Prend en charge deux modes :
 * - `mode="date"` : date simple `YYYY-MM-DD` (défaut) ;
 * - `mode="range"` : plage de dates `YYYY-MM-DD / YYYY-MM-DD` avec aperçu au survol et raccourcis.
 *
 * Pour saisir conjointement une date **et** une heure, utilisez `<cdk-datetime-picker>`.
 *
 * @example
 * ```html
 * <cdk-datepicker label="Date de livraison" [formField]="form.deliveryDate" />
 * <cdk-datepicker label="Période" mode="range" [(value)]="period" />
 * ```
 */
@Component({
  selector: 'cdk-datepicker',
  standalone: true,
  imports: [A11yModule, FormFieldComponent],
  templateUrl: './datepicker.component.html',
  styleUrl: './datepicker.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatepickerComponent extends AbstractTextControl {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly inputElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('panelTpl');
  private readonly overlayRef: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(null);

  /** Libellés courts des jours (lundi à dimanche). */
  public readonly weekdays: readonly string[] = WEEKDAY_LABELS;

  /** Mode de sélection (`date` ou `range`). */
  public readonly mode: InputSignal<DatepickerMode> = input<DatepickerMode>('date');

  /** Date minimale sélectionnable au format ISO `YYYY-MM-DD`. */
  public readonly minDate: InputSignal<string> = input<string>('');

  /** Date maximale sélectionnable au format ISO `YYYY-MM-DD`. */
  public readonly maxDate: InputSignal<string> = input<string>('');

  /** Année actuellement affichée dans le calendrier. */
  public readonly viewYear: WritableSignal<number> = signal<number>(new Date().getFullYear());

  /** Mois actuellement affiché (`0` à `11`). */
  public readonly viewMonth: WritableSignal<number> = signal<number>(new Date().getMonth());

  /** Date survolée pour la prévisualisation en `mode="range"`. */
  public readonly hoveredIso: WritableSignal<string> = signal<string>('');

  /** Indique si le calendrier overlay est ouvert. */
  public readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

  /** Titre du mois/année affiché dans l'en-tête du calendrier. */
  public readonly monthTitle: Signal<string> = computed<string>(
    (): string => `${MONTH_LABELS[this.viewMonth()]} ${this.viewYear()}`,
  );

  /** Date du jour au format ISO `YYYY-MM-DD`. */
  public readonly todayIso: string = formatIsoDate(new Date());

  /** Placeholder par défaut adapté au mode actif. */
  public readonly resolvedPlaceholder: Signal<string> = computed<string>((): string => {
    const custom: string = this.placeholder().trim();
    if (custom.length > 0) {
      return custom;
    }
    switch (this.mode()) {
      case 'range':
        return 'YYYY-MM-DD / YYYY-MM-DD';
      case 'date':
      default:
        return 'YYYY-MM-DD';
    }
  });

  /** Plage structurée `{ start, end }` extraite en `mode="range"`. */
  public readonly range: Signal<DateRange> = computed<DateRange>((): DateRange =>
    parseDateRange(this.value()),
  );

  /** Grille de 42 cellules (6 semaines × 7 jours) pour le mois affiché. */
  public readonly calendarDays: Signal<readonly CalendarDayCell[]> = computed<
    readonly CalendarDayCell[]
  >((): readonly CalendarDayCell[] => {
    if (!this.isOpen()) {
      return [];
    }
    return buildCalendarGrid(this.viewYear(), this.viewMonth(), this.minDate(), this.maxDate());
  });

  public constructor() {
    super();
    this.destroyRef.onDestroy((): void => {
      this.closeCalendar();
    });
  }

  /** Met à jour la valeur saisie manuellement. */
  public onDateInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.updateTextValue(target.value);
    const parsed: Date | null = parseIsoDate(this.extractAnchorDate(target.value));
    if (parsed) {
      this.viewYear.set(parsed.getFullYear());
      this.viewMonth.set(parsed.getMonth());
    }
  }

  /** Ouvre ou referme le calendrier mensuel. */
  public toggleCalendar(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    if (this.isOpen()) {
      this.closeCalendar();
    } else {
      this.openCalendar();
    }
  }

  /** Ouvre le calendrier positionné sous le champ. */
  public openCalendar(): void {
    const inputEl: ElementRef<HTMLInputElement> | undefined = this.inputElement();
    const template: TemplateRef<unknown> | undefined = this.panelTemplate();
    if (!inputEl || !template || this.overlayRef() || this.disabled() || this.readonly()) {
      return;
    }
    const parsed: Date | null = parseIsoDate(this.extractAnchorDate(this.value()));
    if (parsed) {
      this.viewYear.set(parsed.getFullYear());
      this.viewMonth.set(parsed.getMonth());
    }
    const anchor: Element =
      inputEl.nativeElement.closest('.cdk-form-field__control') ?? inputEl.nativeElement;
    const overlayRef: OverlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(anchor)
        .withPositions([
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
          { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
        ]),
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });
    overlayRef.attach(new TemplatePortal(template, this.vcr));
    this.overlayRef.set(overlayRef);
    this.isOpen.set(true);

    merge(
      overlayRef.backdropClick(),
      overlayRef
        .keydownEvents()
        .pipe(filter((event: KeyboardEvent): boolean => event.key === 'Escape')),
    )
      .pipe(take(1))
      .subscribe((): void => {
        this.closeCalendar();
        this.markAsTouched();
        this.focus();
      });
  }

  /** Referme le calendrier. */
  public closeCalendar(): void {
    const ref: OverlayRef | null = this.overlayRef();
    if (ref) {
      ref.dispose();
      this.overlayRef.set(null);
    }
    this.hoveredIso.set('');
    this.isOpen.set(false);
  }

  /** Affiche le mois précédent. */
  public previousMonth(): void {
    if (this.viewMonth() === 0) {
      this.viewMonth.set(11);
      this.viewYear.update((year: number): number => year - 1);
    } else {
      this.viewMonth.update((month: number): number => month - 1);
    }
  }

  /** Affiche le mois suivant. */
  public nextMonth(): void {
    if (this.viewMonth() === 11) {
      this.viewMonth.set(0);
      this.viewYear.update((year: number): number => year + 1);
    } else {
      this.viewMonth.update((month: number): number => month + 1);
    }
  }

  /** Sélectionne un jour selon le mode actif (`date` ou `range`). */
  public selectDate(cell: CalendarDayCell): void {
    if (cell.disabled) {
      return;
    }
    switch (this.mode()) {
      case 'range': {
        const current: DateRange = this.range();
        if (!current.start || (current.start && current.end)) {
          this.updateTextValue(cell.iso);
          return;
        }
        const next: string =
          cell.iso < current.start
            ? `${cell.iso}${RANGE_SEPARATOR}${current.start}`
            : `${current.start}${RANGE_SEPARATOR}${cell.iso}`;
        this.updateTextValue(next);
        this.markAsTouched();
        this.closeCalendar();
        this.focus();
        return;
      }
      case 'date':
      default:
        this.updateTextValue(cell.iso);
        this.markAsTouched();
        this.closeCalendar();
        this.focus();
        return;
    }
  }

  /** Sélectionne la date du jour. */
  public selectToday(): void {
    const now: Date = new Date();
    this.viewYear.set(now.getFullYear());
    this.viewMonth.set(now.getMonth());
    this.updateTextValue(this.todayIso);
    this.markAsTouched();
    this.closeCalendar();
    this.focus();
  }

  /** Applique le raccourci « 7 derniers jours » en `mode="range"`. */
  public selectLastSevenDays(): void {
    const end: Date = new Date();
    const start: Date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 6);
    this.updateTextValue(`${formatIsoDate(start)}${RANGE_SEPARATOR}${formatIsoDate(end)}`);
    this.markAsTouched();
    this.closeCalendar();
    this.focus();
  }

  /** Applique le raccourci « Ce mois » en `mode="range"`. */
  public selectCurrentMonth(): void {
    const now: Date = new Date();
    const start: Date = new Date(now.getFullYear(), now.getMonth(), 1);
    const end: Date = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    this.updateTextValue(`${formatIsoDate(start)}${RANGE_SEPARATOR}${formatIsoDate(end)}`);
    this.markAsTouched();
    this.closeCalendar();
    this.focus();
  }

  /** Indique si la cellule est sélectionnée (ou une borne en `mode="range"`). */
  public isCellSelected(iso: string): boolean {
    switch (this.mode()) {
      case 'range':
        return this.isRangeEdge(iso);
      case 'date':
      default:
        return iso === this.value();
    }
  }

  /** Indique si la cellule est une borne de la plage en `mode="range"`. */
  public isRangeEdge(iso: string): boolean {
    const current: DateRange = this.range();
    return iso === current.start || (current.end.length > 0 && iso === current.end);
  }

  /** Indique si la cellule se situe à l'intérieur de la plage (ou de la prévisualisation). */
  public isInRange(iso: string): boolean {
    if (this.mode() !== 'range') {
      return false;
    }
    const current: DateRange = this.range();
    const previewEnd: string = current.end || this.hoveredIso();
    if (!current.start || !previewEnd) {
      return false;
    }
    const low: string = current.start <= previewEnd ? current.start : previewEnd;
    const high: string = current.start <= previewEnd ? previewEnd : current.start;
    return iso > low && iso < high;
  }

  /** Place le focus clavier sur l'élément `<input>`. */
  public override focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }

  private extractAnchorDate(raw: string): string {
    switch (this.mode()) {
      case 'range':
        return parseDateRange(raw).start;
      case 'date':
      default:
        return raw;
    }
  }
}
