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
  buildTimeSlots,
  formatIsoDate,
  formatTimeHm,
  parseIsoDate,
} from '../../../../utils';
import { FormFieldComponent } from '../../field/form-field';

/**
 * Sélecteur combiné date et heure (`YYYY-MM-DDTHH:mm` ou `YYYY-MM-DDTHH:mm:ss`).
 *
 * Hérite de {@link AbstractTextControl} et propose une double saisie directe
 * (date + heure côte à côte) complétée par un panneau `@angular/cdk/overlay`
 * réunissant le calendrier mensuel et les créneaux horaires.
 *
 * @example
 * ```html
 * <cdk-datetime-picker
 *   label="Date et heure de mise en ligne"
 *   [stepMinutes]="30"
 *   [showSeconds]="false"
 *   [formField]="form.releaseAt"
 * />
 * ```
 */
@Component({
  selector: 'cdk-datetime-picker',
  standalone: true,
  imports: [A11yModule, FormFieldComponent],
  templateUrl: './datetime-picker.component.html',
  styleUrl: './datetime-picker.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatetimePickerComponent extends AbstractTextControl {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly dateInputElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('dateEl');
  private readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('panelTpl');
  private readonly overlayRef: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(null);

  /** Libellés courts des jours (lundi à dimanche). */
  public readonly weekdays: readonly string[] = WEEKDAY_LABELS;

  /** Date minimale sélectionnable au format ISO `YYYY-MM-DD`. */
  public readonly minDate: InputSignal<string> = input<string>('');

  /** Date maximale sélectionnable au format ISO `YYYY-MM-DD`. */
  public readonly maxDate: InputSignal<string> = input<string>('');

  /** Pas en minutes entre deux créneaux horaires dans le panneau overlay. */
  public readonly stepMinutes: InputSignal<number> = input<number>(30);

  /** Affiche et accepte les secondes (`HH:mm:ss`) dans la saisie horaire. */
  public readonly showSeconds: InputSignal<boolean> = input<boolean>(false);

  /** Année affichée dans le calendrier. */
  public readonly viewYear: WritableSignal<number> = signal<number>(new Date().getFullYear());

  /** Mois affiché (`0` à `11`). */
  public readonly viewMonth: WritableSignal<number> = signal<number>(new Date().getMonth());

  /** Indique si le panneau date + heure est ouvert. */
  public readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

  /** Date du jour au format ISO `YYYY-MM-DD`. */
  public readonly todayIso: string = formatIsoDate(new Date());

  /** Titre du mois affiché. */
  public readonly monthTitle: Signal<string> = computed<string>(
    (): string => `${MONTH_LABELS[this.viewMonth()]} ${this.viewYear()}`,
  );

  /** Partie date (`YYYY-MM-DD`) extraite de la valeur combinée. */
  public readonly datePart: Signal<string> = computed<string>(
    (): string => this.value().split('T')[0] ?? '',
  );

  /** Partie heure (`HH:mm` ou `HH:mm:ss`) extraite de la valeur combinée. */
  public readonly timePart: Signal<string> = computed<string>((): string => {
    const rawTime: string = this.value().split('T')[1] ?? '';
    return this.showSeconds() ? rawTime.slice(0, 8) : rawTime.slice(0, 5);
  });

  /** Indique le placeholder de la saisie horaire selon `showSeconds()`. */
  public readonly timePlaceholder: Signal<string> = computed<string>((): string =>
    this.showSeconds() ? 'HH:mm:ss' : 'HH:mm',
  );

  /** Grille mensuelle calculée à la demande. */
  public readonly calendarDays: Signal<readonly CalendarDayCell[]> = computed<
    readonly CalendarDayCell[]
  >((): readonly CalendarDayCell[] => {
    if (!this.isOpen()) {
      return [];
    }
    return buildCalendarGrid(this.viewYear(), this.viewMonth(), this.minDate(), this.maxDate());
  });

  /** Liste des créneaux horaires calculée à la demande. */
  public readonly timeSlots: Signal<readonly string[]> = computed<readonly string[]>(
    (): readonly string[] => {
      if (!this.isOpen()) {
        return [];
      }
      return buildTimeSlots(this.stepMinutes());
    },
  );

  public constructor() {
    super();
    this.destroyRef.onDestroy((): void => {
      this.closePanel();
    });
  }

  /** Met à jour la composante date sans écraser l'heure courante. */
  public onDatePartInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    const nextDate: string = target.value.trim();
    const parsed: Date | null = parseIsoDate(nextDate);
    if (parsed) {
      this.viewYear.set(parsed.getFullYear());
      this.viewMonth.set(parsed.getMonth());
    }
    this.composeValue(nextDate, this.timePart());
  }

  /** Met à jour la composante heure sans écraser la date courante. */
  public onTimePartInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.composeValue(this.datePart(), target.value.trim());
  }

  /** Ouvre ou referme le panneau overlay. */
  public togglePanel(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    if (this.isOpen()) {
      this.closePanel();
    } else {
      this.openPanel();
    }
  }

  /** Ouvre le panneau combiné date + heure. */
  public openPanel(): void {
    const dateEl: ElementRef<HTMLInputElement> | undefined = this.dateInputElement();
    const template: TemplateRef<unknown> | undefined = this.panelTemplate();
    if (!dateEl || !template || this.overlayRef() || this.disabled() || this.readonly()) {
      return;
    }
    const parsed: Date | null = parseIsoDate(this.datePart());
    if (parsed) {
      this.viewYear.set(parsed.getFullYear());
      this.viewMonth.set(parsed.getMonth());
    }
    const anchor: Element =
      dateEl.nativeElement.closest('.cdk-form-field__control') ?? dateEl.nativeElement;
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
        this.closePanel();
        this.markAsTouched();
        this.focus();
      });
  }

  /** Referme le panneau overlay. */
  public closePanel(): void {
    const ref: OverlayRef | null = this.overlayRef();
    if (ref) {
      ref.dispose();
      this.overlayRef.set(null);
    }
    this.isOpen.set(false);
  }

  /** Passe au mois précédent. */
  public previousMonth(): void {
    if (this.viewMonth() === 0) {
      this.viewMonth.set(11);
      this.viewYear.update((year: number): number => year - 1);
    } else {
      this.viewMonth.update((month: number): number => month - 1);
    }
  }

  /** Passe au mois suivant. */
  public nextMonth(): void {
    if (this.viewMonth() === 11) {
      this.viewMonth.set(0);
      this.viewYear.update((year: number): number => year + 1);
    } else {
      this.viewMonth.update((month: number): number => month + 1);
    }
  }

  /** Sélectionne un jour dans le calendrier en conservant l'heure. */
  public selectDate(cell: CalendarDayCell): void {
    if (cell.disabled) {
      return;
    }
    const defaultTime: string = this.showSeconds() ? '09:00:00' : '09:00';
    this.composeValue(cell.iso, this.timePart() || defaultTime);
    this.markAsTouched();
  }

  /** Sélectionne un créneau horaire en conservant la date et referme le panneau. */
  public selectTime(slot: string): void {
    const nextDate: string = this.datePart() || this.todayIso;
    const nextTime: string = this.showSeconds() ? `${slot}:00` : slot;
    this.composeValue(nextDate, nextTime);
    this.markAsTouched();
    this.closePanel();
    this.focus();
  }

  /** Positionne la valeur sur la date et l'heure actuelles. */
  public selectNow(): void {
    const now: Date = new Date();
    this.viewYear.set(now.getFullYear());
    this.viewMonth.set(now.getMonth());
    const seconds: string = String(now.getSeconds()).padStart(2, '0');
    const timeStr: string = this.showSeconds()
      ? `${formatTimeHm(now)}:${seconds}`
      : formatTimeHm(now);
    this.composeValue(formatIsoDate(now), timeStr);
    this.markAsTouched();
    this.closePanel();
    this.focus();
  }

  /** Place le focus clavier sur le champ date. */
  public override focus(options?: FocusOptions): void {
    this.dateInputElement()?.nativeElement.focus(options);
  }

  private composeValue(date: string, time: string): void {
    if (date.length === 0 && time.length === 0) {
      this.updateTextValue('');
      return;
    }
    if (date.length === 0) {
      this.updateTextValue(`T${time}`);
      return;
    }
    this.updateTextValue(time.length > 0 ? `${date}T${time}` : date);
  }
}
