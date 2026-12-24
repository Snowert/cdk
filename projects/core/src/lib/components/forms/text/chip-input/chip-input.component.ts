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
import { AbstractControl } from '../../../../forms';
import { matchesSearchText, normalizeSearchText } from '../../../../utils';
import { FormFieldComponent } from '../../field/form-field';

/**
 * Champ de saisie libre de tags / puces (`cdk-chip-input`) héritant de {@link AbstractControl}.
 *
 * Prend en charge la validation par `Enter` ou séparateur (`,`, `;`), la suppression au clavier
 * (`Backspace` sur saisie vide), et des suggestions optionnelles filtrées sans diacritiques.
 *
 * @example
 * ```html
 * <cdk-chip-input
 *   label="Mots-clés"
 *   [suggestions]="['Marée', 'Météo', 'Énergie']"
 *   [formField]="form.tags"
 * />
 * ```
 */
@Component({
  selector: 'cdk-chip-input',
  standalone: true,
  imports: [FormFieldComponent],
  templateUrl: './chip-input.component.html',
  styleUrl: './chip-input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipInputComponent extends AbstractControl<readonly string[]> {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly inputElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('panelTpl');
  private readonly overlayRef: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(null);

  /** Liste des tags enregistrés. */
  public override readonly value: ModelSignal<readonly string[]> = model<readonly string[]>([]);

  /** Texte indicatif affiché dans la zone de saisie. */
  public readonly placeholder: InputSignal<string> = input<string>('Ajouter un tag…');

  /** Suggestions optionnelles filtrées de manière insensible aux diacritiques. */
  public readonly suggestions: InputSignal<readonly string[]> = input<readonly string[]>([]);

  /** Autorise l'ajout de tags identiques (comparaison insensible à la casse/aux accents). */
  public readonly allowDuplicates: InputSignal<boolean> = input<boolean>(false);

  /** Nombre maximal de tags (`0` = illimité). */
  public readonly maxTags: InputSignal<number> = input<number>(0);

  /** Convertit automatiquement le texte en cours en tag lors de la perte de focus. */
  public readonly addOnBlur: InputSignal<boolean> = input<boolean>(true);

  /** Caractères déclenchant la création d'un tag. */
  public readonly separators: InputSignal<readonly string[]> = input<readonly string[]>([',', ';']);

  /** Texte actuellement saisi dans l'input interne. */
  public readonly draft: WritableSignal<string> = signal<string>('');

  /** Indique si le panneau de suggestions est ouvert. */
  public readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

  /** Suggestions filtrées excluant les doublons si nécessaire. */
  public readonly filteredSuggestions: Signal<readonly string[]> = computed<readonly string[]>(
    (): readonly string[] => {
      if (!this.isOpen() || this.suggestions().length === 0) {
        return [];
      }
      const query: string = this.draft();
      const existing: ReadonlySet<string> = new Set<string>(
        this.value().map((tag: string): string => normalizeSearchText(tag)),
      );
      return this.suggestions().filter((item: string): boolean => {
        if (!this.allowDuplicates() && existing.has(normalizeSearchText(item))) {
          return false;
        }
        return matchesSearchText(item, query);
      });
    },
  );

  public constructor() {
    super();
    this.destroyRef.onDestroy((): void => {
      this.closePanel();
    });
  }

  /** Met à jour la saisie et ouvre les suggestions éventuelles. */
  public onDraftInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this.draft.set(target.value);
    if (this.suggestions().length > 0 && !this.isOpen()) {
      this.openPanel();
    }
  }

  /** Gère `Enter`, séparateurs et `Backspace`. */
  public onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    if (event.key === 'Enter' || this.separators().includes(event.key)) {
      const currentDraft: string = this.draft().trim();
      if (currentDraft.length > 0) {
        event.preventDefault();
        this.addTag(currentDraft);
      }
    } else if (event.key === 'Backspace' && this.draft().length === 0 && this.value().length > 0) {
      this.removeTag(this.value().length - 1);
    } else if (event.key === 'Escape' && this.isOpen()) {
      this.closePanel();
    }
  }

  /** Ajoute le tag en attente lors de la perte de focus si `addOnBlur` est actif. */
  public onBlur(): void {
    if (this.isOpen()) {
      return;
    }
    if (this.addOnBlur() && this.draft().trim().length > 0) {
      this.addTag(this.draft());
    }
    this.markAsTouched();
  }

  /** Ajoute un tag à la liste en respectant `allowDuplicates` et `maxTags`. */
  public addTag(raw: string): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const clean: string = raw.trim();
    if (clean.length === 0) {
      return;
    }
    const limit: number = this.maxTags();
    if (limit > 0 && this.value().length >= limit) {
      this.draft.set('');
      return;
    }
    const normalized: string = normalizeSearchText(clean);
    const exists: boolean = this.value().some(
      (tag: string): boolean => normalizeSearchText(tag) === normalized,
    );
    if (!this.allowDuplicates() && exists) {
      this.draft.set('');
      return;
    }
    this.value.set([...this.value(), clean]);
    this.draft.set('');
    this.markAsTouched();
  }

  /** Sélectionne une suggestion. */
  public chooseSuggestion(suggestion: string): void {
    this.addTag(suggestion);
    this.focus();
  }

  /** Retire un tag par son index. */
  public removeTag(index: number): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.value.set(this.value().filter((_tag: string, idx: number): boolean => idx !== index));
    this.markAsTouched();
  }

  /** Ouvre le panneau de suggestions. */
  public openPanel(): void {
    const inputEl: ElementRef<HTMLInputElement> | undefined = this.inputElement();
    const template: TemplateRef<unknown> | undefined = this.panelTemplate();
    if (
      !inputEl ||
      !template ||
      this.overlayRef() ||
      this.suggestions().length === 0 ||
      this.disabled() ||
      this.readonly()
    ) {
      return;
    }
    const anchor: Element =
      inputEl.nativeElement.closest('.cdk-form-field__control') ?? inputEl.nativeElement;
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
      overlayRef
        .keydownEvents()
        .pipe(filter((event: KeyboardEvent): boolean => event.key === 'Escape')),
    )
      .pipe(take(1))
      .subscribe((): void => {
        this.closePanel();
        this.markAsTouched();
      });
  }

  /** Referme le panneau de suggestions. */
  public closePanel(): void {
    const ref: OverlayRef | null = this.overlayRef();
    if (ref) {
      ref.dispose();
      this.overlayRef.set(null);
    }
    this.isOpen.set(false);
  }

  /** Place le focus clavier sur l'élément `<input>` interne. */
  public override focus(options?: FocusOptions): void {
    this.inputElement()?.nativeElement.focus(options);
  }

  /** Réinitialise la liste de tags et le brouillon. */
  public override reset(): void {
    this.value.set([]);
    this.draft.set('');
  }
}
