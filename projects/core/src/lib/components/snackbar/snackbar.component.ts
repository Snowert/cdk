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
 * Variantes sémantiques supportées par `cdk-snackbar`.
 */
export type SnackbarVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

/**
 * Bannière de notification temporaire (`role="status"`), affichée par {@link SnackbarService}.
 *
 * @example
 * ```html
 * <cdk-snackbar message="Modifications enregistrées" actionLabel="Annuler" variant="success" />
 * ```
 */
@Component({
  selector: 'cdk-snackbar',
  standalone: true,
  templateUrl: './snackbar.component.html',
  styleUrl: './snackbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SnackbarComponent {
  /** Message principal affiché dans la notification. */
  public readonly message: InputSignal<string> = input.required<string>();

  /** Libellé optionnel du bouton d'action. */
  public readonly actionLabel: InputSignal<string> = input<string>('');

  /** Variante sémantique de la notification. */
  public readonly variant: InputSignal<SnackbarVariant> = input<SnackbarVariant>('default');

  /** Émis lorsque l'utilisateur clique sur le bouton d'action. */
  public readonly actionClicked: OutputEmitterRef<void> = output<void>();

  /** Émis lorsque l'utilisateur ferme manuellement la notification. */
  public readonly dismissed: OutputEmitterRef<void> = output<void>();

  /** Classes CSS calculées selon la variante active. */
  public readonly snackbarClasses: Signal<string> = computed<string>(
    (): string => `cdk-snackbar cdk-snackbar--${this.variant()}`,
  );
}
