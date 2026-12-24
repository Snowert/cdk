Arborescence hiérarchique (`cdk-tree`) avec dépliement/repliement des nœuds, sélection active (`nodeSelected`) et méthodes impératives `expandAll()` / `collapseAll()`.

## Playground interactif

{{ NgDocActions.playground("TreePlayground") }}

## Configurateur avec actions globales

{{ NgDocActions.demo("TreeDemoComponent") }}

## Utilisation

```html
<cdk-tree
  ariaLabel="Arborescence des fichiers"
  [nodes]="nodes"
  (nodeSelected)="onSelect($event)"
/>
```

## Accessibilité

- Expose les rôles `tree` et `treeitem` ainsi que `aria-expanded` et `aria-selected`.
- Les clés de nœuds garantissent un rendu stable et des sélections sans ambiguïté.
