import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  Signal,
  computed,
  contentChild,
  input,
} from '@angular/core';
import { FigureCaptionAlign, FigureCaptionComponent } from './figure-caption';

/**
 * Position verticale de la légende par rapport au contenu de la figure.
 */
export type FigureCaptionPosition = 'top' | 'bottom';

/**
 * Stratégie de chargement native appliquée à l'image de la figure.
 */
export type FigureImageLoading = 'lazy' | 'eager';

/**
 * Conteneur sémantique autonome (`<figure>`) avec légende optionnelle (`<figcaption>`).
 *
 * Prend en charge une image via `src`/`alt` ou n'importe quel contenu projeté
 * (illustration SVG, bloc de code, citation, tableau compact), ainsi qu'une légende
 * fournie soit par l'entrée `caption`, soit par projection de `<cdk-figure-caption>`.
 *
 * @example
 * ```html
 * <cdk-figure
 *   src="/assets/diagram.svg"
 *   alt="Cycle de vie des tokens"
 *   caption="Figure 1 — Pipeline des variables CSS"
 * />
 * ```
 */
@Component({
  selector: 'cdk-figure',
  standalone: true,
  templateUrl: './figure.component.html',
  styleUrl: './figure.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FigureComponent {
  private readonly projectedCaption: Signal<FigureCaptionComponent | undefined> =
    contentChild<FigureCaptionComponent>(FigureCaptionComponent);

  /**
   * Source de l'image affichée automatiquement lorsqu'elle est renseignée.
   */
  public readonly src: InputSignal<string> = input<string>('');

  /**
   * Texte alternatif de l'image (laisser vide uniquement pour une image décorative).
   */
  public readonly alt: InputSignal<string> = input<string>('');

  /**
   * Stratégie native de chargement de l'image (`lazy` par défaut ou `eager`).
   */
  public readonly loading: InputSignal<FigureImageLoading> = input<FigureImageLoading>('lazy');

  /**
   * Légende texte simple utilisée lorsqu'aucun `<cdk-figure-caption>` n'est projeté.
   */
  public readonly caption: InputSignal<string> = input<string>('');

  /**
   * Position de la légende au-dessus (`top`) ou en dessous (`bottom`) du contenu.
   */
  public readonly captionPosition: InputSignal<FigureCaptionPosition> =
    input<FigureCaptionPosition>('bottom');

  /**
   * Alignement horizontal appliqué à la légende simple (`caption`).
   */
  public readonly captionAlign: InputSignal<FigureCaptionAlign> =
    input<FigureCaptionAlign>('start');

  /**
   * Affiche une bordure périphérique et un séparateur entre contenu et légende.
   */
  public readonly bordered: InputSignal<boolean> = input<boolean>(true);

  /**
   * Active l'élévation de surface (`.cdk-elevated` / `--cdk-shadow-card`).
   */
  public readonly elevated: InputSignal<boolean> = input<boolean>(false);

  /**
   * Ratio d'aspect CSS optionnel appliqué à la zone de contenu (ex. `16 / 9`).
   */
  public readonly aspectRatio: InputSignal<string> = input<string>('');

  /**
   * Libellé accessible optionnel appliqué à l'élément `<figure>`.
   */
  public readonly ariaLabel: InputSignal<string> = input<string>('');

  /**
   * Indique si une légende projetée (`<cdk-figure-caption>`) est présente.
   */
  public readonly hasProjectedCaption: Signal<boolean> = computed<boolean>((): boolean => {
    return this.projectedCaption() !== undefined;
  });

  /**
   * Indique si l'élément `<figcaption>` doit être rendu.
   */
  public readonly hasCaption: Signal<boolean> = computed<boolean>((): boolean => {
    return this.hasProjectedCaption() || this.caption().trim().length > 0;
  });

  /**
   * Classes CSS appliquées à l'élément `<figure>`.
   */
  public readonly figureClasses: Signal<string> = computed<string>((): string => {
    const classes: readonly string[] = [
      'cdk-figure',
      `cdk-figure--caption-${this.captionPosition()}`,
      ...(this.bordered() ? ['cdk-figure--bordered'] : []),
      ...(this.elevated() ? ['cdk-elevated'] : []),
    ];
    return classes.join(' ');
  });

  /**
   * Classes CSS appliquées à la zone de contenu média.
   */
  public readonly contentClasses: Signal<string> = computed<string>((): string => {
    const classes: readonly string[] = [
      'cdk-figure__content',
      ...(this.aspectRatio().trim().length > 0 ? ['cdk-figure__content--ratio'] : []),
    ];
    return classes.join(' ');
  });

  /**
   * Classes CSS appliquées à `<figcaption>`.
   */
  public readonly captionClasses: Signal<string> = computed<string>((): string => {
    const classes: readonly string[] = [
      'cdk-figure__caption',
      ...(this.hasProjectedCaption() ? [] : [`cdk-figure__caption--align-${this.captionAlign()}`]),
    ];
    return classes.join(' ');
  });
}
