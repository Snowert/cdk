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
import { AbstractTextControl } from '../../forms';
import { FormFieldComponent } from '../form-field';

/**
 * Cellule d'un jour dans le calendrier mensuel de `cdk-datepicker`.
 */
export interface CalendarDayCell {
  /** Date complète au format ISO `YYYY-MM-DD`. */
  readonly iso: string;
  /** Numéro du jour dans le mois (`1` à `31`). */
  readonly day: number;
  /** Indique si le jour appartient au mois affiché. */
  readonly inCurrentMonth: boolean;
  /** Indique si le jour est désactivé par `minDate`/`maxDate`. */
  readonly disabled: boolean;
}

const WEEKDAY_LABELS: readonly string[] = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MONTH_LABELS: readonly string[] = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

function formatIsoDate(date: Date): string {
  const year: string = String(date.getFullYear());
  const month: string = String(date.getMonth() + 1).padStart(2, '0');
  const day: string = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseIsoDate(raw: string): Date | null {
  const match: RegExpMatchArray | null = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) {
    return null;
  }
  const year: number = Number(match[1]);
  const month: number = Number(match[2]) - 1;
  const day: number = Number(match[3]);
  const date: Date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return null;
  }
  return date;
}

/**
 * Sélecteur de date au format ISO (`YYYY-MM-DD`) héritant de {@link AbstractTextControl}.
 *
 * Ouvre un calendrier mensuel dans un `@angular/cdk/overlay` avec navigation par mois,
 * sélection directe, raccourci « Aujourd'hui » et bornes `minDate` / `maxDate`.
 *
 * @example
 * ```html
 * <cdk-datepicker label="Date de livraison" [formField]="form.deliveryDate" />
 * ```
 */
@Component({
  selector: 'cdk-datepicker',
  standalone: true,
  imports: [FormFieldComponent],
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

  /** Date minimale sélectionnable au format ISO `YYYY-MM-DD`. */
  public readonly minDate: InputSignal<string> = input<string>('');

  /** Date maximale sélectionnable au format ISO `YYYY-MM-DD`. */
  public readonly maxDate: InputSignal<string> = input<string>('');

  /** Année actuellement affichée dans le calendrier. */
  public readonly viewYear: WritableSignal<number> = signal<number>(new Date().getFullYear());

  /** Mois actuellement affiché (`0` à `11`). */
  public readonly viewMonth: WritableSignal<number> = signal<number>(new Date().getMonth());

  /** Indique si le calendrier overlay est ouvert. */
  public readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

  /** Titre du mois/année affiché dans l'en-tête du calendrier. */
  public readonly monthTitle: Signal<string> = computed<string>(
    (): string => `${MONTH_LABELS[this.viewMonth()]} ${this.viewYear()}`,
  );

  /** Date du jour au format ISO `YYYY-MM-DD`. */
  public readonly todayIso: string = formatIsoDate(new Date());

  /** Grille de 42 cellules (6 semaines × 7 jours) pour le mois affiché. */
  public readonly calendarDays: Signal<readonly CalendarDayCell[]> = computed<
    readonly CalendarDayCell[]
  >((): readonly CalendarDayCell[] => {
    if (!this.isOpen()) {
      return [];
    }
    const year: number = this.viewYear();
    const month: number = this.viewMonth();
    const firstOfMonth: Date = new Date(year, month, 1);
    const startOffset: number = (firstOfMonth.getDay() + 6) % 7;
    const minIso: string = this.minDate().trim();
    const maxIso: string = this.maxDate().trim();
    const cells: readonly CalendarDayCell[] = Array.from(
      { length: 42 },
      (_unused: unknown, index: number): CalendarDayCell => {
        const current: Date = new Date(year, month, index - startOffset + 1);
        const iso: string = formatIsoDate(current);
        const beforeMin: boolean = minIso.length > 0 && iso < minIso;
        const afterMax: boolean = maxIso.length > 0 && iso > maxIso;
        return {
          iso,
          day: current.getDate(),
          inCurrentMonth: current.getMonth() === month,
          disabled: beforeMin || afterMax,
        };
      },
    );
    return cells;
  });

  public constructor() {
    super();
    this.destroyRef.onDestroy((): void => {
      this.closeCalendar();
    });
  }

  /** Met à jour la valeur ISO saisie manuellement. */
  public onDateInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.updateTextValue(target.value);
    const parsed: Date | null = parseIsoDate(target.value);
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
    const parsed: Date | null = parseIsoDate(this.value());
    if (parsed) {
      this.viewYear.set(parsed.getFullYear());
      this.viewMonth.set(parsed.getMonth());
    }
    const anchor: Element = inputEl.nativeElement.closest('.cdk-form-field__control') ?? inputEl.nativeElement;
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
      overlayRef.keydownEvents().pipe(filter((event: KeyboardEvent): boolean => event.key === 'Escape')),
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

  /** Sélectionne une date depuis la grille et referme le calendrier. */
  public selectDate(cell: CalendarDayCell): void {
    if (cell.disabled) {
      return;
    }
    this.updateTextValue(cell.iso);
    this.markAsTouched();
    this.closeCalendar();
    this.focus();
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

  /** Place le focus clavier sur l'élément `<input>`. */
  public override focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }
}
