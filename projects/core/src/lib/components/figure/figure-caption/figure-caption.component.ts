import { ChangeDetectionStrategy, Component, InputSignal, Signal, computed, input } from '@angular/core';

/**
 * Alignement horizontal de la légende d'une figure.
 */
export type FigureCaptionAlign = 'start' | 'center' | 'end';

/**
 * Légende structurée projetable à l'intérieur de `<cdk-figure>`.
 *
 * Permet d'associer un texte descriptif enrichi (liens, mise en forme, code)
 * et une source bibliographique optionnelle (`cite`) à une figure sémantique.
 *
 * @example
 * ```html
 * <cdk-figure src="/assets/schema.png" alt="Architecture du socle">
 *   <cdk-figure-caption align="center" cite="Documentation interne">
 *     Schéma d'organisation des modules Angular.
 *   </cdk-figure-caption>
 * </cdk-figure>
 * ```
 */
@Component({
  selector: 'cdk-figure-caption',
  standalone: true,
  templateUrl: './figure-caption.component.html',
  styleUrl: './figure-caption.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FigureCaptionComponent {
  /**
   * Alignement horizontal du texte de légende (`start`, `center` ou `end`).
   */
  public readonly align: InputSignal<FigureCaptionAlign> = input<FigureCaptionAlign>('start');

  /**
   * Source ou crédit affiché à la suite de la légende via `<cite>`.
   */
  public readonly cite: InputSignal<string> = input<string>('');

  /**
   * Classes CSS calculées selon l'alignement demandé.
   */
  public readonly captionClasses: Signal<string> = computed<string>((): string => {
    return `cdk-figure-caption cdk-figure-caption--align-${this.align()}`;
  });
}
