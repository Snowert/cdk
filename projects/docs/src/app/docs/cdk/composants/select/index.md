Sélecteur déroulant reposant sur `@angular/cdk/overlay`, héritant de `AbstractSelectionControl<string>` et pleinement intégré à `cdk-form-field` et Signal Forms.

## Playground interactif

{{ NgDocActions.playground("SelectPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("SelectDemoComponent") }}

## Utilisation

```html
<cdk-select
  label="Région de déploiement"
  placeholder="Choisir une région…"
  [options]="regions"
  [(value)]="selectedRegion"
/>
```

## Accessibilité

- Gère le clavier (`Enter`, `Space`, `Escape`, fermeture au clic extérieur).
- Le panneau overlay est rattaché à `.cdk-overlay-container` et hérite automatiquement du thème et du mode actifs.
