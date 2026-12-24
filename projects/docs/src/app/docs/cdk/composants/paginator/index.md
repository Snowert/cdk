Barre de pagination accessible (`cdk-paginator`) exposant la taille de page (`pageSizeOptions`, garantissant toujours la présence de `pageSize`), l'indicateur `Page X/Y`, la navigation première/précédente/suivante/dernière page (`showFirstLastButtons`), l'état `disabled` et l'événement typé `PageEvent`.

## Playground interactif

{{ NgDocActions.playground("PaginatorPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("PaginatorDemoComponent") }}

## Utilisation

```html
<cdk-paginator
  [length]="totalItems"
  [pageIndex]="pageIndex"
  [pageSize]="pageSize"
  [pageSizeOptions]="[5, 10, 25, 50, 100]"
  [showFirstLastButtons]="true"
  [disabled]="isLoading"
  (pageChanged)="onPageChange($event)"
/>
```

## Accessibilité

- Encapsulée dans `<nav aria-label="Pagination">` avec des libellés explicites sur chaque bouton de navigation.
- Désactive automatiquement les contrôles en début/fin de plage ou lorsque `disabled` vaut `true`.
