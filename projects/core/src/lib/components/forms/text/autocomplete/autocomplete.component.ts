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
import { AbstractTextControl, SelectOption } from '../../../../forms';
import { matchesSearchText } from '../../../../utils';
import { FormFieldComponent } from '../../field/form-field';

/**
 * Champ de saisie avec autocomplétion filtrée (`role="combobox"`) héritant de {@link AbstractTextControl}.
 *
 * @example
 * ```html
 * <cdk-autocomplete
 *   label="Pays"
 *   placeholder="Rechercher un pays…"
 *   [options]="countries"
 *   [formField]="form.country"
 * />
 * ```
 */
@Component({
  selector: 'cdk-autocomplete',
  standalone: true,
  imports: [FormFieldComponent],
  templateUrl: './autocomplete.component.html',
  styleUrl: './autocomplete.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutocompleteComponent extends AbstractTextControl {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly inputElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('panelTpl');
  private readonly overlayRef: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(null);

  /** Liste complète des suggestions filtrables. */
  public readonly options: InputSignal<readonly SelectOption<string>[]> = input<
    readonly SelectOption<string>[]
  >([]);

  /** Message affiché lorsqu'aucune suggestion ne correspond à la saisie. */
  public readonly emptyText: InputSignal<string> = input<string>('Aucun résultat');

  /** Indique si la liste de suggestions est ouverte. */
  public readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

  /** Index de l'option surlignée au clavier. */
  public readonly highlightedIndex: WritableSignal<number> = signal<number>(-1);

  /** Suggestions filtrées de manière insensible à la casse et aux diacritiques. */
  public readonly filteredOptions: Signal<readonly SelectOption<string>[]> = computed<
    readonly SelectOption<string>[]
  >((): readonly SelectOption<string>[] => {
    if (!this.isOpen()) {
      return [];
    }
    const query: string = this.value();
    if (query.trim().length === 0) {
      return this.options();
    }
    return this.options().filter((option: SelectOption<string>): boolean =>
      matchesSearchText(`${option.label} ${option.value}`, query),
    );
  });

  public constructor() {
    super();
    this.destroyRef.onDestroy((): void => {
      this.closePanel();
    });
  }

  /** Met à jour la saisie et ouvre le panneau de suggestions. */
  public onSearchInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.updateTextValue(target.value);
    this.highlightedIndex.set(0);
    this.openPanel();
  }

  /** Ouvre le panneau de suggestions sous le champ. */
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
      });
  }

  /** Referme immédiatement le panneau de suggestions. */
  public closePanel(): void {
    const ref: OverlayRef | null = this.overlayRef();
    if (ref) {
      ref.dispose();
      this.overlayRef.set(null);
    }
    this.isOpen.set(false);
  }

  /** Sélectionne une suggestion et referme la liste. */
  public choose(option: SelectOption<string>): void {
    if (option.disabled) {
      return;
    }
    this.updateTextValue(option.label);
    this.markAsTouched();
    this.closePanel();
    this.focus();
  }

  /** Gère la navigation clavier (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`). */
  public onKeydown(event: KeyboardEvent): void {
    const opts: readonly SelectOption<string>[] = this.filteredOptions();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.isOpen()) {
          this.openPanel();
        } else if (opts.length > 0) {
          this.highlightedIndex.update((idx: number): number => (idx + 1) % opts.length);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (this.isOpen() && opts.length > 0) {
          this.highlightedIndex.update((idx: number): number => (idx <= 0 ? opts.length - 1 : idx - 1));
        }
        break;
      case 'Enter': {
        if (!this.isOpen()) {
          break;
        }
        const target: SelectOption<string> | undefined = opts[this.highlightedIndex()];
        if (target && !target.disabled) {
          event.preventDefault();
          this.choose(target);
        }
        break;
      }
      case 'Escape':
        if (this.isOpen()) {
          event.preventDefault();
          this.closePanel();
        }
        break;
      default:
        break;
    }
  }

  /** Place le focus clavier sur l'élément `<input>`. */
  public override focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }
}
