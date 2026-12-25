import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  OutputEmitterRef,
  Signal,
  input,
  output,
  viewChildren,
} from '@angular/core';

/**
 * Entrée affichée dans un panneau {@link MenuComponent}.
 */
export interface MenuItem {
  /** Identifiant unique émis lors de la sélection. */
  readonly key: string;
  /** Libellé affiché à l'utilisateur. */
  readonly label: string;
  /** Désactive l'entrée de menu. */
  readonly disabled?: boolean;
  /** Applique le style destructif (`danger`). */
  readonly danger?: boolean;
  /** Insère un séparateur visuel avant cette entrée. */
  readonly dividerBefore?: boolean;
}

/**
 * Panneau de menu contextuel accessible (`role="menu"` / `role="menuitem"`).
 *
 * @example
 * ```html
 * <cdk-menu [items]="actions" (itemSelected)="handle($event)" />
 * ```
 */
@Component({
  selector: 'cdk-menu',
  standalone: true,
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuComponent {
  private readonly menuItemButtons: Signal<readonly ElementRef<HTMLButtonElement>[]> =
    viewChildren<ElementRef<HTMLButtonElement>>('menuItemBtn');

  /** Liste des entrées du menu. */
  public readonly items: InputSignal<readonly MenuItem[]> = input<readonly MenuItem[]>([]);

  /** Libellé accessible associé au rôle `menu`. */
  public readonly ariaLabel: InputSignal<string> = input<string>('Menu');

  /** Émis lorsqu'une entrée active est sélectionnée. */
  public readonly itemSelected: OutputEmitterRef<MenuItem> = output<MenuItem>();

  /** Déclenche la sélection si l'entrée n'est pas désactivée. */
  public select(item: MenuItem): void {
    if (item.disabled) {
      return;
    }
    this.itemSelected.emit(item);
  }

  /** Gère la navigation clavier WAI-ARIA (`ArrowDown`, `ArrowUp`, `Home`, `End`). */
  public onMenuKeydown(event: KeyboardEvent, currentIndex: number): void {
    const enabledButtons: readonly HTMLButtonElement[] = this.menuItemButtons()
      .map((ref: ElementRef<HTMLButtonElement>): HTMLButtonElement => ref.nativeElement)
      .filter((btn: HTMLButtonElement): boolean => !btn.disabled);
    if (enabledButtons.length === 0) {
      return;
    }
    const currentButton: HTMLButtonElement | undefined =
      this.menuItemButtons()[currentIndex]?.nativeElement;
    const enabledIdx: number = currentButton ? enabledButtons.indexOf(currentButton) : -1;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        const nextIdx: number = enabledIdx < 0 ? 0 : (enabledIdx + 1) % enabledButtons.length;
        enabledButtons[nextIdx]?.focus();
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        const prevIdx: number =
          enabledIdx <= 0 ? enabledButtons.length - 1 : enabledIdx - 1;
        enabledButtons[prevIdx]?.focus();
        break;
      }
      case 'Home':
        event.preventDefault();
        enabledButtons[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        enabledButtons[enabledButtons.length - 1]?.focus();
        break;
      default:
        break;
    }
  }
}
