import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  InputSignal,
  ModelSignal,
  Signal,
  TemplateRef,
  ViewContainerRef,
  WritableSignal,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { filter, merge, take } from 'rxjs';
import { AbstractSelectionControl, SelectOption } from '../../../../forms';
import { matchesSearchText } from '../../../../utils';
import { FormFieldComponent } from '../../field/form-field';

/**
 * Liste déroulante accessible (`role="listbox"`) héritant de {@link AbstractSelectionControl}.
 *
 * Prend en charge la sélection simple (`value`) et multiple (`[multiple]="true"` avec `values`),
 * le filtrage optionnel insensible aux diacritiques (`searchable`), les puces supprimables
 * et les actions « Tout sélectionner » / « Tout effacer ».
 *
 * @example
 * ```html
 * <cdk-select label="Région" [options]="regions" [searchable]="true" [(value)]="region" />
 * <cdk-select label="Tags" [multiple]="true" [options]="topics" [(values)]="selectedTopics" />
 * ```
 */
@Component({
  selector: 'cdk-select',
  standalone: true,
  imports: [FormFieldComponent],
  templateUrl: './select.component.html',
  styleUrl: './select.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectComponent extends AbstractSelectionControl<string> {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly triggerElement: Signal<ElementRef<HTMLButtonElement> | undefined> =
    viewChild<ElementRef<HTMLButtonElement>>('triggerEl');
  private readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('panelTpl');
  private readonly overlayRef: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(null);

  /** Valeur sélectionnée en mode simple, synchronisée avec `[formField]` ou `[(value)]`. */
  public override readonly value: ModelSignal<string> = model<string>('');

  /** Active le mode de sélection multiple avec cases à cocher et puces supprimables. */
  public readonly multiple: InputSignal<boolean> = input<boolean>(false);

  /** Liste des valeurs sélectionnées lorsque `multiple()` est actif. */
  public readonly values: ModelSignal<readonly string[]> = model<readonly string[]>([]);

  /** Nombre maximal de puces affichées dans le déclencheur avant le compteur `+N`. */
  public readonly maxVisibleChips: InputSignal<number> = input<number>(3);

  /** Affiche les actions « Tout sélectionner » et « Tout effacer » en mode multiple. */
  public readonly showSelectAll: InputSignal<boolean> = input<boolean>(true);

  /** Texte indicatif affiché lorsqu'aucune option n'est sélectionnée. */
  public readonly placeholder: InputSignal<string> = input<string>('Sélectionner…');

  /** Active un champ de recherche insensible aux diacritiques dans le panneau déroulant. */
  public readonly searchable: InputSignal<boolean> = input<boolean>(false);

  /** Texte indicatif du champ de recherche interne. */
  public readonly searchPlaceholder: InputSignal<string> = input<string>('Rechercher…');

  /** Message affiché lorsqu'aucune option ne correspond au filtre. */
  public readonly emptyText: InputSignal<string> = input<string>('Aucun résultat');

  /** Requête de filtrage saisie dans le panneau. */
  public readonly searchQuery: WritableSignal<string> = signal<string>('');

  /** Indique si la liste déroulante est actuellement ouverte. */
  public readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

  /** Identifiant ARIA de la liste déroulante (`role="listbox"`). */
  public readonly listboxId: Signal<string> = computed<string>(
    (): string => `${this.resolvedId()}-listbox`,
  );

  /** Identifiant ARIA de l'option active lors de la navigation clavier. */
  public readonly activeOptionId: Signal<string | null> = computed<string | null>(
    (): string | null => {
      const idx: number = this.highlightedIndex();
      const opts: readonly SelectOption<string>[] = this.filteredOptions();
      if (!this.isOpen() || idx < 0 || idx >= opts.length) {
        return null;
      }
      return `${this.listboxId()}-opt-${idx}`;
    },
  );

  /** Index de l'option surlignée lors de la navigation clavier. */
  public readonly highlightedIndex: WritableSignal<number> = signal<number>(-1);

  /** Options filtrées selon `searchQuery()` (insensible aux accents et à la casse). */
  public readonly filteredOptions: Signal<readonly SelectOption<string>[]> = computed<
    readonly SelectOption<string>[]
  >((): readonly SelectOption<string>[] => {
    const query: string = this.searchQuery();
    if (!this.searchable() || query.trim().length === 0) {
      return this.options();
    }
    return this.options().filter((option: SelectOption<string>): boolean =>
      matchesSearchText(`${option.label} ${option.value} ${option.description ?? ''}`, query),
    );
  });

  /** Options complètes sélectionnées en mode multiple. */
  public readonly selectedOptions: Signal<readonly SelectOption<string>[]> = computed<
    readonly SelectOption<string>[]
  >((): readonly SelectOption<string>[] => {
    const selected: ReadonlySet<string> = new Set<string>(this.values());
    return this.options().filter((option: SelectOption<string>): boolean =>
      selected.has(option.value),
    );
  });

  /** Sous-ensemble visible de puces dans le déclencheur en mode multiple. */
  public readonly visibleSelectedOptions: Signal<readonly SelectOption<string>[]> = computed<
    readonly SelectOption<string>[]
  >((): readonly SelectOption<string>[] => {
    return this.selectedOptions().slice(0, Math.max(1, this.maxVisibleChips()));
  });

  /** Nombre d'options sélectionnées masquées derrière `+N`. */
  public readonly overflowCount: Signal<number> = computed<number>((): number => {
    return Math.max(0, this.selectedOptions().length - this.visibleSelectedOptions().length);
  });

  public constructor() {
    super();
    this.destroyRef.onDestroy((): void => {
      this.closePanel();
    });
  }

  /** Indique si l'option donnée est sélectionnée dans le mode actif. */
  public isOptionSelected(optionValue: string): boolean {
    return this.multiple() ? this.values().includes(optionValue) : this.isSelected(optionValue);
  }

  /** Ouvre ou referme le panneau déroulant. */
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

  /** Ouvre le panneau positionné sous le déclencheur via `@angular/cdk/overlay`. */
  public openPanel(): void {
    const trigger: ElementRef<HTMLButtonElement> | undefined = this.triggerElement();
    const template: TemplateRef<unknown> | undefined = this.panelTemplate();
    if (!trigger || !template || this.overlayRef() || this.disabled() || this.readonly()) {
      return;
    }
    const anchor: Element =
      trigger.nativeElement.closest('.cdk-form-field__control') ?? trigger.nativeElement;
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
    const currentIdx: number = this.multiple()
      ? 0
      : this.options().findIndex((opt: SelectOption<string>): boolean => opt.value === this.value());
    this.highlightedIndex.set(currentIdx);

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

  /** Referme immédiatement le panneau déroulant et réinitialise le filtre. */
  public closePanel(): void {
    const ref: OverlayRef | null = this.overlayRef();
    if (ref) {
      ref.dispose();
      this.overlayRef.set(null);
    }
    this.searchQuery.set('');
    this.isOpen.set(false);
  }

  /** Met à jour la recherche interne du panneau. */
  public onSearchInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.searchQuery.set(target.value);
    this.highlightedIndex.set(0);
  }

  /** Sélectionne une option (bascule en mode multiple, sélection + fermeture en mode simple). */
  public choose(option: SelectOption<string>): void {
    if (option.disabled || this.disabled() || this.readonly()) {
      return;
    }
    if (this.multiple()) {
      const current: readonly string[] = this.values();
      const next: readonly string[] = current.includes(option.value)
        ? current.filter((item: string): boolean => item !== option.value)
        : [...current, option.value];
      this.values.set(next);
      this.markAsTouched();
      return;
    }
    this.selectOption(option);
    this.closePanel();
    this.focus();
  }

  /** Retire une puce directement depuis le déclencheur en mode multiple. */
  public removeChip(optionValue: string, event: Event): void {
    event.stopPropagation();
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.values.set(this.values().filter((item: string): boolean => item !== optionValue));
    this.markAsTouched();
  }

  /** Sélectionne toutes les options filtrées non désactivées en mode multiple. */
  public selectAllVisible(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const current: readonly string[] = this.values();
    const toAdd: readonly string[] = this.filteredOptions()
      .filter((option: SelectOption<string>): boolean => !option.disabled && !current.includes(option.value))
      .map((option: SelectOption<string>): string => option.value);
    this.values.set([...current, ...toAdd]);
    this.markAsTouched();
  }

  /** Vide intégralement la sélection multiple. */
  public clearAll(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.values.set([]);
    this.markAsTouched();
  }

  /** Gère les raccourcis clavier (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`). */
  public onTriggerKeydown(event: KeyboardEvent): void {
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
        if (!this.isOpen()) {
          this.openPanel();
        } else if (opts.length > 0) {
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
      default:
        break;
    }
  }

  /** Place le focus clavier sur le déclencheur. */
  public override focus(options?: FocusOptions): void {
    this.triggerElement()?.nativeElement.focus(options);
  }

  /** Réinitialise la sélection simple et la sélection multiple. */
  public override reset(): void {
    this.value.set('');
    this.values.set([]);
  }
}
