En-tête de colonne cliquable (`cdk-sort-header`) alternant entre tri croissant (`asc`), décroissant (`desc`) et inactif (`''`), et émettant `SortState` via `(sortChanged)`.

## Playground interactif

{{ NgDocActions.playground("SortHeaderPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("SortHeaderDemoComponent") }}

## Utilisation

```html
<cdk-sort-header
  column="name"
  [active]="activeColumn"
  [direction]="direction"
  (sortChanged)="onSort($event)"
>
  Composant
</cdk-sort-header>
```

## Accessibilité

- Le contrôle interne est un `<button type="button">` avec indicateur visuel de direction.
- Utilisez-le dans un `<th>` portant `aria-sort` (`ascending`, `descending` ou `none`).
