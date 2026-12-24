Champ de saisie numérique typé `number`, héritant de `AbstractNumericControl` avec boutons `−`/`+`, unité optionnelle et bornage automatique.

## Playground interactif

{{ NgDocActions.playground("NumberInputPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("NumberInputDemoComponent") }}

## Utilisation

```html
<cdk-number-input
  label="Température cible"
  [fallbackMin]="10"
  [fallbackMax]="30"
  [step]="0.5"
  unit="°C"
  [(value)]="temperature"
/>
```

## Accessibilité

- Supporte les flèches `ArrowUp` et `ArrowDown` au clavier.
- Les boutons d'incrément/décrément exposent des libellés ARIA explicites et sont désactivés aux bornes.
