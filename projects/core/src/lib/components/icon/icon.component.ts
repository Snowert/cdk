import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  input,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

/**
 * Tailles prédéfinies supportées par `cdk-icon`.
 */
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Composant d'icône vectorielle adossé à `@fortawesome/angular-fontawesome`.
 *
 * Accepte directement une `IconDefinition` (ex. `faCheck`), un nom enregistré dans
 * `FaIconLibrary` (ex. `'bell'`) ou un tuple `[prefix, iconName]` (ex. `['far', 'bell']`).
 *
 * @example
 * ```html
 * <cdk-icon [icon]="faCheck" size="md" label="Validé" />
 * <cdk-icon icon="spinner" [spin]="true" />
 * ```
 */
@Component({
  selector: 'cdk-icon',
  standalone: true,
  imports: [FaIconComponent],
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconComponent {
  /** Définition, nom enregistré dans `FaIconLibrary` ou tuple FontAwesome. */
  public readonly icon: InputSignal<IconProp | undefined> = input<IconProp | undefined>(undefined);

  /** Taille prédéfinie de l'icône. */
  public readonly size: InputSignal<IconSize> = input<IconSize>('md');

  /** Active une rotation continue de l'icône. */
  public readonly spin: InputSignal<boolean> = input<boolean>(false);

  /** Libellé accessible (`role="img"` et info-bulle `title`). Si vide, l'icône est décorative. */
  public readonly label: InputSignal<string> = input<string>('');

  /** Classes CSS calculées selon la taille active. */
  public readonly iconClasses: Signal<string> = computed<string>(
    (): string => `cdk-icon cdk-icon--${this.size()}`,
  );
}
