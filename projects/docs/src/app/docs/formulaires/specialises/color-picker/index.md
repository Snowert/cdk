Sélecteur de couleur hexadécimale (`#rrggbb`) combinant saisie directe, palette de raccourcis prédéfinis et sélecteur natif `<input type="color">`.

## Playground interactif

{{ NgDocActions.playground("ColorPickerPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("ColorPickerDemoComponent") }}

## Utilisation

```html
<cdk-color-picker
  label="Couleur d'accent"
  [allowCustom]="true"
  [(value)]="accentColor"
/>
```

## Accessibilité

- Chaque pastille de la palette dispose d'un `aria-label` explicite avec le code hexadécimal.
- Le panneau overlay déclare `role="dialog"` et `aria-modal="true"`.
