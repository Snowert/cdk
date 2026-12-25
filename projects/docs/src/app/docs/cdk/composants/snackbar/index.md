Notification temporaire (`cdk-snackbar`) affichée en file d'attente FIFO par `SnackbarService`, supportant cinq variantes (`default`, `info`, `success`, `warning`, `danger`), un bouton d'action et une durée personnalisable.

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

- Utilise `role="alert"` / `aria-live="assertive"` pour la variante `danger` et `role="status"` / `aria-live="polite"` pour les autres variantes (`default`, `info`, `success`, `warning`).
- Associe une icône décorative (`aria-hidden="true"`) et une barre d'accent latérale afin que la variante ne repose pas uniquement sur une fine bordure.
- Affiche un anneau `:focus-visible` contrasté sur les boutons d'action et de fermeture.
- Passer `duration: 0` maintient la notification ouverte jusqu'à fermeture manuelle.
