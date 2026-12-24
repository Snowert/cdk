Sélecteur déroulant reposant sur `@angular/cdk/overlay`, héritant de `AbstractSelectionControl<string>`. Prend en charge la **sélection simple** (`[(value)]`), la **multi-sélection** (`[multiple]="true"` + `[(values)]`) avec puces supprimables et actions groupées, ainsi que le **filtrage insensible aux diacritiques** (`searchable`).

## Playground interactif

{{ NgDocActions.playground("SelectPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("SelectDemoComponent") }}

## Utilisation

```html
<!-- Sélection simple -->
<cdk-select
  label="Région de déploiement"
  [searchable]="true"
  [options]="regions"
  [(value)]="selectedRegion"
/>

<!-- Sélection multiple -->
<cdk-select
  label="Thématiques"
  [multiple]="true"
  [searchable]="true"
  [showSelectAll]="true"
  [options]="topics"
  [(values)]="selectedTopics"
/>
```

## Accessibilité

- Expose `role="listbox"` (avec `aria-multiselectable="true"` en mode multiple).
- Gère le clavier (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), la fermeture au clic extérieur et le retrait des puces au clavier.
