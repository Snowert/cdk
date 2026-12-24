Mise en page en grille CSS (`cdk-grid-list` et `cdk-grid-tile`) avec nombre de colonnes fixe (`cols`) ou mode responsive automatique (`minTileWidth`), espacement par tokens (`sm`, `md`, `lg`), hauteur de ligne (`rowHeight`), fusion de cellules (`colspan`, `rowspan`) et isolation de rendu (`contain: layout style`, `content-visibility: auto`).

## Playground interactif

{{ NgDocActions.playground("GridListPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("GridListDemoComponent") }}

## Utilisation

```html
<!-- Nombre de colonnes fixe -->
<cdk-grid-list [cols]="3" gap="md" rowHeight="96px">
  <cdk-grid-tile [colspan]="2">KPI principal</cdk-grid-tile>
  <cdk-grid-tile>Détail</cdk-grid-tile>
</cdk-grid-list>

<!-- Mode responsive automatique -->
<cdk-grid-list minTileWidth="220px" gap="md">
  <cdk-grid-tile>Tuile A</cdk-grid-tile>
  <cdk-grid-tile>Tuile B</cdk-grid-tile>
  <cdk-grid-tile>Tuile C</cdk-grid-tile>
</cdk-grid-list>
```

## Accessibilité

- Respectez l'ordre visuel et l'ordre du DOM afin que la navigation clavier reste cohérente.
- En mode colonnes fixes, évitez les valeurs de `colspan` supérieures à `cols` sur les petits écrans.
