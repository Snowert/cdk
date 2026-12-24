Champ de saisie de **durée segmentée** (`j`, `h`, `min`, `s`) héritant de `AbstractNumericControl`. La valeur du modèle est stockée en **secondes** (`number`) et les entrées `maxUnit` (segment haut) et `minUnit` (segment bas) contrôlent exactement quels segments sont affichés.

## Playground interactif

{{ NgDocActions.playground("DurationInputPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("DurationInputDemoComponent") }}

## Utilisation

```html
<!-- Heures uniquement -->
<cdk-duration-input label="Quota horaire" maxUnit="h" minUnit="h" [(value)]="seconds" />

<!-- Minutes et secondes (5400s s'affiche 90 min : 0 s) -->
<cdk-duration-input label="Minuterie" maxUnit="m" minUnit="s" [(value)]="seconds" />

<!-- Jours, heures, minutes et secondes avec aperçu ISO 8601 -->
<cdk-duration-input
  label="Fenêtre de rétention"
  maxUnit="d"
  minUnit="s"
  [showIsoHint]="true"
  [(value)]="seconds"
/>
```

## Accessibilité

- Chaque segment dispose d'un `aria-label` explicite (`Jours`, `Heures`, `Minutes`, `Secondes`).
- `ArrowUp` et `ArrowDown` incrémentent ou décrémentent l'unité du segment actif avec report automatique entre segments.
