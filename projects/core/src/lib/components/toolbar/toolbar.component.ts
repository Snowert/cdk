import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';

/**
 * Variantes visuelles supportées par `cdk-toolbar`.
 */
export type ToolbarVariant = 'surface' | 'subtle' | 'primary';

/**
 * Barre d'outils horizontale structurée en trois emplacements (`[cdkToolbarStart]`, contenu principal, `[cdkToolbarEnd]`).
 *
 * @example
 * ```html
 * <cdk-toolbar variant="surface" ariaLabel="Actions principales">
 *   <span cdkToolbarStart>Tableau de bord</span>
 *   <cdk-button cdkToolbarEnd variant="primary">Nouveau</cdk-button>
 * </cdk-toolbar>
 * ```
 */
@Component({
  selector: 'cdk-toolbar',
  standalone: true,
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.cdk-toolbar-host--sticky]': 'sticky()',
  },
})
export class ToolbarComponent {
  /** Variante chromatique de la barre d'outils. */
  public readonly variant: InputSignal<ToolbarVariant> = input<ToolbarVariant>('surface');

  /** Maintient la barre collée en haut de son conteneur défilant. */
  public readonly sticky: InputSignal<boolean> = input<boolean>(false);

  /** Libellé accessible associé au rôle `toolbar`. */
  public readonly ariaLabel: InputSignal<string> = input<string>('Barre d’outils');

  /** Classes CSS calculées selon la variante active. */
  public readonly toolbarClasses: Signal<string> = computed<string>(
    (): string => `cdk-toolbar cdk-toolbar--${this.variant()}`,
  );
}
