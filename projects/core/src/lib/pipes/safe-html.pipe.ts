import { Pipe, PipeTransform, SecurityContext, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Pipe utilitaire de sécurisation de fragments HTML via Angular `DomSanitizer`.
 *
 * Par défaut (`trustHtml = false`), la chaîne est assainie avec `SecurityContext.HTML`
 * afin de supprimer les balises ou attributs dangereux (scripts, gestionnaires inline).
 * Passer `trustHtml = true` uniquement pour du HTML de confiance déjà validé côté serveur.
 *
 * @example
 * ```html
 * <div [innerHTML]="richContent | cdkSafeHtml"></div>
 * <div [innerHTML]="trustedSvgMarkup | cdkSafeHtml:true"></div>
 * ```
 */
@Pipe({
  name: 'cdkSafeHtml',
  standalone: true,
  pure: true,
})
export class SafeHtmlPipe implements PipeTransform {
  private readonly sanitizer: DomSanitizer = inject(DomSanitizer);

  /**
   * Transforme une chaîne HTML en valeur `SafeHtml` exploitable dans `[innerHTML]`.
   *
   * @param value Contenu HTML brut à assainir ou marquer comme sûr.
   * @param trustHtml Si `true`, contourne l'assainissement HTML par défaut (à utiliser avec prudence).
   * @returns Valeur sécurisée compatible avec la liaison `[innerHTML]`.
   */
  public transform(value: string | null | undefined, trustHtml: boolean = false): SafeHtml {
    if (!value) {
      return '';
    }
    if (trustHtml) {
      return this.sanitizer.bypassSecurityTrustHtml(value);
    }
    const sanitized: string = this.sanitizer.sanitize(SecurityContext.HTML, value) ?? '';
    return this.sanitizer.bypassSecurityTrustHtml(sanitized);
  }
}
