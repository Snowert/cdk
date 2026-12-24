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
 * Sélecteur d'heure (`HH:mm`) héritant de {@link AbstractTextControl}.
 *
 * Ouvre une liste de créneaux horaires dans un `@angular/cdk/overlay` générés
 * selon `stepMinutes` tout en autorisant la saisie directe.
 *
 * @example
 * ```html
 * <cdk-timepicker label="Heure de début" [stepMinutes]="30" [formField]="form.startTime" />
 * ```
 */
@Component({
  selector: 'cdk-timepicker',
  standalone: true,
  imports: [FormFieldComponent],
  templateUrl: './timepicker.component.html',
  styleUrl: './timepicker.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimepickerComponent extends AbstractTextControl {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly inputElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('panelTpl');
  private readonly overlayRef: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(null);

  /** Pas en minutes entre deux créneaux proposés (défaut : `15`). */
  public readonly stepMinutes: InputSignal<number> = input<number>(15);

  /** Indique si la liste des créneaux est ouverte. */
  public readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

  /** Créneaux générés au format `HH:mm`. */
  public readonly timeSlots: Signal<readonly string[]> = computed<readonly string[]>(
    (): readonly string[] => {
      if (!this.isOpen()) {
        return [];
      }
      const step: number = Math.max(5, Math.min(60, Math.floor(this.stepMinutes())));
      const count: number = Math.floor((24 * 60) / step);
      return Array.from({ length: count }, (_unused: unknown, idx: number): string => {
        const totalMinutes: number = idx * step;
        const hours: string = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
        const minutes: string = String(totalMinutes % 60).padStart(2, '0');
        return `${hours}:${minutes}`;
      });
    },
  );

  public constructor() {
    super();
    this.destroyRef.onDestroy((): void => {
      this.closePanel();
    });
  }

  /** Met à jour la valeur saisie directement. */
  public onTimeInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.updateTextValue(target.value);
  }

  /** Ouvre ou referme la liste des créneaux. */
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

  /** Ouvre la liste déroulante des créneaux horaires. */
  public openPanel(): void {
    const inputEl: ElementRef<HTMLInputElement> | undefined = this.inputElement();
    const template: TemplateRef<unknown> | undefined = this.panelTemplate();
    if (!inputEl || !template || this.overlayRef() || this.disabled() || this.readonly()) {
      return;
    }
    const anchor: Element = inputEl.nativeElement.closest('.cdk-form-field__control') ?? inputEl.nativeElement;
    const width: number = anchor.getBoundingClientRect().width;
    const overlayRef: OverlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      width: `${Math.round(width)}px`,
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
        this.closePanel();
        this.markAsTouched();
        this.focus();
      });
  }

  /** Referme la liste des créneaux. */
  public closePanel(): void {
    const ref: OverlayRef | null = this.overlayRef();
    if (ref) {
      ref.dispose();
      this.overlayRef.set(null);
    }
    this.isOpen.set(false);
  }

  /** Sélectionne un créneau horaire et referme la liste. */
  public selectSlot(slot: string): void {
    this.updateTextValue(slot);
    this.markAsTouched();
    this.closePanel();
    this.focus();
  }

  /** Place le focus clavier sur l'élément `<input>`. */
  public override focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }
}
