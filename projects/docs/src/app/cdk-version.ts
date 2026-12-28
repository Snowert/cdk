/**
 * Métadonnées de version du CDK affichées dans le portail de documentation.
 */
export interface CdkDocsVersionInfo {
  readonly label: string;
  readonly isDev: boolean;
}

/**
 * Version courante du CDK.
 * En développement local (hors publication GitHub), la valeur par défaut est `"unstable (dev)"`.
 * Le workflow `deploy-docs.yml` remplace ce fichier au build via `scripts/set-docs-version.mjs`.
 */
export const CDK_DOCS_VERSION: CdkDocsVersionInfo = {
  label: 'unstable (dev)',
  isDev: true,
};
