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
import { AbstractTextControl } from '../../../../forms';

/**
 * Type de caractères autorisés dans `cdk-otp-input`.
 */
export type OtpMode = 'numeric' | 'alphanumeric';

/**
 * Champ de saisie de code OTP / PIN segmenté (`cdk-otp-input`) héritant de {@link AbstractTextControl}.
 *
 * Gère l'avancement automatique du focus, la navigation clavier (`ArrowLeft` / `ArrowRight`),
 * le retour arrière (`Backspace`) et le collage complet d'un code depuis le presse-papiers.
 *
 * @example
 * ```html
 * <cdk-otp-input
 *   label="Code de vérification"
 *   [length]="6"
 *   mode="numeric"
 *   [formField]="form.code"
 * />
 * ```
 */
@Component({
  selector: 'cdk-otp-input',
  standalone: true,
  templateUrl: './otp-input.component.html',
  styleUrl: './otp-input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OtpInputComponent extends AbstractTextControl {
  private readonly cellElements: Signal<readonly ElementRef<HTMLInputElement>[]> =
    viewChildren<ElementRef<HTMLInputElement>>('cellEl');

  /** Nombre de caractères attendus dans le code. */
  public readonly length: InputSignal<number> = input<number>(6);

  /** Restriction des caractères acceptés (`numeric` ou `alphanumeric`). */
  public readonly mode: InputSignal<OtpMode> = input<OtpMode>('numeric');

  /** Masque les caractères saisis (`type="password"`). */
  public readonly masked: InputSignal<boolean> = input<boolean>(false);

  /** Déplace automatiquement le focus vers la case suivante après chaque caractère saisi. */
  public readonly autoFocusNext: InputSignal<boolean> = input<boolean>(true);

  /** Index de chaque case de saisie. */
  public readonly slots: Signal<readonly number[]> = computed<readonly number[]>(
    (): readonly number[] => {
      const size: number = Math.max(1, Math.min(12, Math.floor(this.length())));
      return Array.from({ length: size }, (_unused: unknown, idx: number): number => idx);
    },
  );

  /** Tableau des caractères répartis par case. */
  public readonly chars: Signal<readonly string[]> = computed<readonly string[]>(
    (): readonly string[] => {
      const raw: string = this.value();
      return this.slots().map((idx: number): string => raw[idx] ?? '');
    },
  );

  /** Type HTML appliqué à chaque case. */
  public readonly cellType: Signal<string> = computed<string>(
    (): string => (this.masked() ? 'password' : 'text'),
  );

  /** Attribut `inputmode` transmis aux claviers virtuels. */
  public readonly cellInputMode: Signal<string> = computed<string>(
    (): string => (this.mode() === 'numeric' ? 'numeric' : 'text'),
  );

  /** Met à jour la case d'index donné. */
  public onCellInput(index: number, event: Event): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    const target: HTMLInputElement = event.target as HTMLInputElement;
    const filtered: string = this.sanitize(target.value);
    const char: string = filtered.slice(-1);
    const nextChars: readonly string[] = this.chars().map((c: string, idx: number): string =>
      idx === index ? char : c,
    );
    target.value = char;
    this.updateTextValue(nextChars.join(''));
    if (char.length > 0 && this.autoFocusNext() && index < this.slots().length - 1) {
      this.focusCell(index + 1);
    }
  }

  /** Gère `Backspace`, `ArrowLeft` et `ArrowRight`. */
  public onCellKeydown(index: number, event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }
    switch (event.key) {
      case 'ArrowLeft':
        if (index > 0) {
          event.preventDefault();
          this.focusCell(index - 1);
        }
        break;
      case 'ArrowRight':
        if (index < this.slots().length - 1) {
          event.preventDefault();
          this.focusCell(index + 1);
        }
        break;
      case 'Backspace': {
        if (this.readonly()) {
          break;
        }
        const currentChar: string = this.chars()[index] ?? '';
        if (currentChar.length === 0 && index > 0) {
          event.preventDefault();
          this.focusCell(index - 1);
        }
        break;
      }
      default:
        break;
    }
  }

  /** Distribue un code collé depuis le presse-papiers sur l'ensemble des cases. */
  public onPaste(event: ClipboardEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    event.preventDefault();
    const pasted: string = event.clipboardData?.getData('text') ?? '';
    const sanitized: string = this.sanitize(pasted).slice(0, this.slots().length);
    if (sanitized.length === 0) {
      return;
    }
    this.updateTextValue(sanitized);
    this.markAsTouched();
    const targetIdx: number = Math.min(sanitized.length, this.slots().length - 1);
    this.focusCell(targetIdx);
  }

  /** Place le focus sur la première case. */
  public override focus(options?: FocusOptions): void {
    this.cellElements()[0]?.nativeElement.focus(options);
  }

  private focusCell(index: number): void {
    this.cellElements()[index]?.nativeElement.focus();
  }

  private sanitize(raw: string): string {
    return this.mode() === 'numeric'
      ? raw.replace(/\D/g, '')
      : raw.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  }
}
