Directive d'onde tactile (`[cdkRipple]`) apportant un retour visuel au point de clic (ou centré via `cdkRippleCentered`), intégralement pilotée par les tokens `--cdk-*`.

## Playground interactif

{{ NgDocActions.playground("RipplePlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("RippleDemoComponent") }}

## Utilisation

```html
<button type="button" cdkRipple [cdkRippleCentered]="false">
  Cliquez ici
</button>
```

## Accessibilité

- L'effet visuel n'altère ni le focus clavier ni les rôles sémantiques de l'élément hôte.
- Respecte `prefers-reduced-motion` via la feuille de tokens et peut être désactivé avec `cdkRippleDisabled`.
