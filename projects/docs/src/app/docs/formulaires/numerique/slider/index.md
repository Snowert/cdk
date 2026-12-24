Curseur numérique accessible héritant de `AbstractNumericControl` (Signal Forms `[formField]`), avec bornes (`fallbackMin` / `fallbackMax` ou validateurs `min`/`max`), pas (`step`), unité (`unit`) et affichage optionnel de la valeur courante.

## Playground interactif

{{ NgDocActions.playground("SliderPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("SliderDemoComponent") }}

## Utilisation

```html
<cdk-slider
  label="Seuil d'alerte CPU"
  [fallbackMin]="0"
  [fallbackMax]="100"
  [step]="5"
  unit="%"
  [(value)]="threshold"
/>
```

## Accessibilité

- Repose sur un `<input type="range">` natif relié par `Uuid` à son libellé et son message d'aide.
- Prend en charge le clavier (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
