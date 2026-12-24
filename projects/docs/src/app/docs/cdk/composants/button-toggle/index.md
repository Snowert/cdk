Groupe segmenté de boutons mutuellement exclusifs héritant de `AbstractSelectionControl<string>` pour choisir rapidement entre quelques options courtes.

## Playground interactif

{{ NgDocActions.playground("ButtonTogglePlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("ButtonToggleDemoComponent") }}

## Utilisation

```html
<cdk-button-toggle
  label="Densité d'affichage"
  [options]="densityOptions"
  [(value)]="density"
/>
```

## Accessibilité

- Expose `role="group"` et `aria-pressed` sur chaque segment actif.
- Compatible avec `disabled` au niveau du groupe ou par option.
