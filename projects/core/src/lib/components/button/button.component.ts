import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  OutputEmitterRef,
  Signal,
  computed,
  input,
  output,
} from '@angular/core';

/**
 * Variantes visuelles supportées par le composant `cdk-button`.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

/**
 * Types HTML supportés par le bouton natif de `cdk-button`.
 */
export type ButtonType = 'button' | 'submit' | 'reset';

/**
 * Bouton interactif entièrement stylé par les tokens `--cdk-*`.
 *
 * Prend en charge les variantes `primary`, `secondary`, `ghost` et `danger`,
 * l'état désactivé ainsi qu'un anneau de focus clavier accessible (`:focus-visible`).
 *
 * @example
 * ```html
 * <cdk-button variant="primary" (clicked)="save()">Enregistrer</cdk-button>
 * <cdk-button variant="danger" [disabled]="isLoading()">Supprimer</cdk-button>
 * ```
 */
@Component({
  selector: 'cdk-button',
  standalone: true,
  templateUrl: './button.component.html',
  styleUrl: './button.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  /**
   * Variante visuelle du bouton.
   */
  public readonly variant: InputSignal<ButtonVariant> = input<ButtonVariant>('primary');

  /**
   * Attribut HTML `type` appliqué au bouton natif.
   */
  public readonly type: InputSignal<ButtonType> = input<ButtonType>('button');

  /**
   * Désactive les interactions utilisateur et applique le style visuel correspondant.
   */
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  /**
   * Libellé accessible optionnel (`aria-label`) pour les boutons icône ou abrégés.
   */
  public readonly ariaLabel: InputSignal<string | undefined> = input<string | undefined>(undefined);

  /**
   * Émis lors d'un clic actif sur le bouton (jamais émis lorsque `disabled` vaut `true`).
   */
  public readonly clicked: OutputEmitterRef<MouseEvent> = output<MouseEvent>();

  /**
   * Classes CSS calculées réactivement selon la variante active.
   */
  public readonly buttonClasses: Signal<string> = computed<string>(
    (): string => `cdk-btn cdk-btn--${this.variant()}`,
  );

  /**
   * Relaye l'événement de clic uniquement si le bouton est actif.
   *
   * @param event Événement souris natif déclenché par le bouton.
   */
  public handleClick(event: MouseEvent): void {
    if (this.disabled()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    this.clicked.emit(event);
  }
}
