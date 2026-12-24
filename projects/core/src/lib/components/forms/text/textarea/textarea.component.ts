import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  Signal,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { AbstractTextControl } from '../../../../forms';
import { FormFieldComponent } from '../../field/form-field';

/**
 * Modes de redimensionnement natif autorisés sur `cdk-textarea`.
 */
export type TextareaResize = 'vertical' | 'none' | 'both';

/**
 * Zone de texte multiligne accessible héritant de {@link AbstractTextControl}.
 *
 * Compatible nativement avec Angular Signal Forms (`[formField]`), le compteur
 * de caractères (`showCounter`), l'ajustement automatique de hauteur (`autoResize`)
 * et {@link FormFieldComponent}.
 *
 * @example
 * ```html
 * <cdk-textarea
 *   label="Description"
 *   [rows]="4"
 *   [autoResize]="true"
 *   [showCounter]="true"
 *   [formField]="form.description"
 * />
 * ```
 */
@Component({
  selector: 'cdk-textarea',
  standalone: true,
  imports: [FormFieldComponent],
  templateUrl: './textarea.component.html',
  styleUrl: './textarea.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaComponent extends AbstractTextControl {
  private readonly controlElement: Signal<ElementRef<HTMLTextAreaElement> | undefined> =
    viewChild<ElementRef<HTMLTextAreaElement>>('controlEl');

  /** Nombre minimal de lignes visibles. */
  public readonly rows: InputSignal<number> = input<number>(4);

  /** Nombre maximal de lignes atteint lorsque `autoResize` est actif. */
  public readonly maxRows: InputSignal<number> = input<number>(12);

  /** Ajuste automatiquement la hauteur du champ selon le contenu saisi. */
  public readonly autoResize: InputSignal<boolean> = input<boolean>(false);

  /** Affiche un compteur de caractères sous le champ. */
  public readonly showCounter: InputSignal<boolean> = input<boolean>(false);

  /** Stratégie de redimensionnement manuel appliquée à la zone de texte. */
  public readonly resize: InputSignal<TextareaResize> = input<TextareaResize>('vertical');

  /** Longueur courante de la chaîne saisie. */
  public readonly characterCount: Signal<number> = computed<number>(
    (): number => this.value().length,
  );

  /** Texte formaté du compteur de caractères. */
  public readonly counterLabel: Signal<string> = computed<string>((): string => {
    const limit: number | undefined = this.maxLength();
    return limit !== undefined ? `${this.characterCount()} / ${limit}` : `${this.characterCount()}`;
  });

  /** Classes CSS du `<textarea>` natif. */
  public readonly textareaClasses: Signal<string> = computed<string>((): string => {
    return `cdk-textarea__native cdk-textarea__native--resize-${this.autoResize() ? 'none' : this.resize()}`;
  });

  /** Met à jour la valeur et recalcule la hauteur si `autoResize` est activé. */
  public onInput(event: Event): void {
    const target: HTMLTextAreaElement = event.target as HTMLTextAreaElement;
    this.updateTextValue(target.value);
    if (this.autoResize()) {
      this.adjustHeight(target);
    }
  }

  /** Émet l'événement `touch` lorsque le focus quitte le champ. */
  public onBlur(): void {
    this.markAsTouched();
  }

  /** Place le focus clavier sur l'élément `<textarea>` natif. */
  public override focus(options?: FocusOptions): void {
    this.controlElement()?.nativeElement.focus(options);
  }

  private adjustHeight(element: HTMLTextAreaElement): void {
    const style: CSSStyleDeclaration = getComputedStyle(element);
    const lineHeight: number = Number.parseFloat(style.lineHeight) || 22;
    const maxHeight: number = Math.max(this.rows(), this.maxRows()) * lineHeight;
    element.style.height = 'auto';
    element.style.height = `${Math.min(element.scrollHeight, maxHeight)}px`;
  }
}
