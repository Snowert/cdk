Notification temporaire (`cdk-snackbar`) affichée en file d'attente FIFO par `SnackbarService`, supportant quatre variantes (`default`, `success`, `warning`, `danger`), un bouton d'action et une durée personnalisable.

## Playground interactif

{{ NgDocActions.playground("SnackbarPlayground") }}

## Configurateur avec `SnackbarService`

{{ NgDocActions.demo("SnackbarDemoComponent") }}

## Utilisation

```ts
const ref: SnackbarRef = this.snackbar.open('Sauvegarde effectuée', 'Annuler', {
  variant: 'success',
  duration: 3500,
});
ref.onAction().subscribe((): void => {
  // Annuler l'opération
});
```

## Accessibilité

- Utilise une zone dynamique (`role="status"` / `aria-live="polite"`) pour annoncer les notifications sans interrompre la navigation.
- Passer `duration: 0` maintient la notification ouverte jusqu'à fermeture manuelle.
