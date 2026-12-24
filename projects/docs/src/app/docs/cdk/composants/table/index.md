Tableau de données accessible (`cdk-table`) optimisé pour les grands volumes : pagination intégrée **active par défaut** (`cdk-paginator`), tri rapide via `Intl.Collator`, en-tête fixe (`stickyHeader`), hauteur maximale défilante (`maxHeight`), colonnes figées (`sticky`), suivi stable des lignes (`trackByKey`), mode compact (`dense`) et pagination serveur (`manualPagination` / `totalLength`).

## Playground interactif

{{ NgDocActions.playground("TablePlayground") }}

## Configurateur grandes tables (9 ou 1 000 lignes)

{{ NgDocActions.demo("TableDemoComponent") }}

## Optimisations intégrées

- **Pagination active par défaut** (`paginated: true`, `pageSizeOptions: [5, 10, 25, 50, 100]`) pour éviter d'injecter des milliers de lignes dans le DOM.
- **Synchronisation réactive (`linkedSignal`)** : la taille de page suit l'input `pageSize` et l'index de page est automatiquement re-borné lorsqu'un filtre réduit le nombre total de lignes.
- **Tri `Intl.Collator` unique** : tri naturel et numérique sans réinstancier `localeCompare` à chaque comparaison.
- **Défilement et figement** : `stickyHeader` et `column.sticky` conservent les repères visuels lors des défilements vertical et horizontal (`border-collapse: separate`).
- **`content-visibility: auto`** sur les lignes pour accélérer le rendu navigateur même lorsque la pagination est désactivée.
- **Chargement différé (`@defer`) du paginateur** : `cdk-paginator` est encapsulé dans `@defer (on viewport; prefetch on idle)` avec un placeholder dimensionné (`min-height: var(--cdk-control-height)`) pour éviter tout décalage de mise en page (CLS).
- **Pagination serveur** : passez `[manualPagination]="true"` et `[totalLength]="serverTotal"` puis écoutez `(pageChanged)` et `(sortChanged)`.

## Utilisation

```html
<cdk-table
  ariaLabel="Catalogue des composants"
  trackByKey="id"
  maxHeight="420px"
  [columns]="columns"
  [rows]="rows"
  [paginated]="true"
  [pageSize]="25"
  [stickyHeader]="true"
  (pageChanged)="onPageChange($event)"
  (sortChanged)="onSortChange($event)"
  (rowClicked)="onRowClick($event)"
/>
```

## Accessibilité

- Expose `aria-label` sur la table et `aria-sort` sur chaque colonne triable.
- Les lignes restent lisibles et les états vides affichent explicitement `emptyText`.
