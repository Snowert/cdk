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
import { FormFieldComponent } from '../../field/form-field';

const DEFAULT_COLOR_PRESETS: readonly string[] = [
  '#2563eb',
  '#0f766e',
  '#16a34a',
  '#ca8a04',
  '#ea580c',
  '#dc2626',
  '#db2777',
  '#7c3aed',
  '#0f172a',
  '#475569',
  '#94a3b8',
  '#ffffff',
];

const HEX_COLOR_REGEX: RegExp = /^#[0-9a-fA-F]{6}$/;

/**
 * Sélecteur de couleur hexadécimale (`#rrggbb`) héritant de {@link AbstractTextControl}.
 *
 * Associe une saisie directe du code hexadécimal, une pastille de prévisualisation et
 * un panneau overlay offrant une palette de raccourcis ainsi que le sélecteur natif.
 *
 * @example
 * ```html
 * <cdk-color-picker label="Couleur d'accent" [formField]="form.accentColor" />
 * ```
 */
@Component({
  selector: 'cdk-color-picker',
  standalone: true,
  imports: [A11yModule, FormFieldComponent],
  templateUrl: './color-picker.component.html',
  styleUrl: './color-picker.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorPickerComponent extends AbstractTextControl {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly inputElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('panelTpl');
  private readonly overlayRef: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(null);

  /** Palette de couleurs hexadécimales proposées en accès rapide. */
  public readonly presets: InputSignal<readonly string[]> =
    input<readonly string[]>(DEFAULT_COLOR_PRESETS);

  /** Autorise l'ouverture du sélecteur de couleur natif du navigateur. */
  public readonly allowCustom: InputSignal<boolean> = input<boolean>(true);

  /** Indique si le panneau de palette est ouvert. */
  public readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

  /** Couleur hexadécimale valide transmise à la pastille et au sélecteur natif. */
  public readonly validHex: Signal<string> = computed<string>((): string => {
    const candidate: string = this.value().trim();
    return HEX_COLOR_REGEX.test(candidate) ? candidate : DEFAULT_COLOR_PRESETS[0];
  });

  public constructor() {
    super();
    this.destroyRef.onDestroy((): void => {
      this.closePanel();
    });
  }

  /** Met à jour la valeur hexadécimale saisie au clavier. */
  public onHexInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.updateTextValue(target.value);
  }

  /** Met à jour la valeur depuis le sélecteur `<input type="color">` natif. */
  public onNativeColorChange(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.updateTextValue(target.value);
    this.markAsTouched();
  }

  /** Ouvre ou referme le panneau de palette. */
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

  /** Ouvre le panneau overlay ancré au champ. */
  public openPanel(): void {
    const inputEl: ElementRef<HTMLInputElement> | undefined = this.inputElement();
    const template: TemplateRef<unknown> | undefined = this.panelTemplate();
    if (!inputEl || !template || this.overlayRef() || this.disabled() || this.readonly()) {
      return;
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

  /** Choisit une couleur prédéfinie et referme le panneau. */
  public selectPreset(hex: string): void {
    this.updateTextValue(hex);
    this.markAsTouched();
    this.closePanel();
    this.focus();
  }

  /** Place le focus clavier sur l'élément `<input>`. */
  public override focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }
}
