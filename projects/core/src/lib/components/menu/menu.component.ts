import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  input,
  output,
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
}
