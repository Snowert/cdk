Groupe de boutons radio à sélection unique héritant de `AbstractSelectionControl<string>`, avec orientation `vertical` ou `horizontal` et options individuellement désactivables.

## Playground interactif

{{ NgDocActions.playground("RadioPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("RadioDemoComponent") }}

## Utilisation

```html
<cdk-radio
  label="Environnement cible"
  orientation="horizontal"
  [options]="environments"
  [(value)]="selectedEnv"
/>
```

## Accessibilité

- Encapsule un groupe `radiogroup` relié à son libellé et à ses messages d'aide/erreur.
- La navigation entre options s'effectue avec les touches fléchées natives.
