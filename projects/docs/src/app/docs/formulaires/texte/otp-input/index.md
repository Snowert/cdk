Champ de saisie de code OTP / PIN segmenté héritant de `AbstractTextControl`, avec avancement automatique du focus, navigation clavier et collage complet.

## Playground interactif

{{ NgDocActions.playground("OtpInputPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("OtpInputDemoComponent") }}

## Utilisation

```html
<cdk-otp-input
  label="Code de double authentification"
  [length]="6"
  mode="numeric"
  [(value)]="code"
/>
```

## Accessibilité

- Le groupe expose `role="group"` et chaque case indique son rang (`Caractère i sur N`).
- La première case utilise `autocomplete="one-time-code"` pour faciliter l'auto-remplissage mobile.
