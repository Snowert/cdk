Fenêtre de dialogue accessible (`cdk-modal`) unifiant modales et boîtes de dialogue, conçue pour être affichée via `OverlayService` (`@angular/cdk/overlay` + piège de focus `cdkTrapFocus` de `@angular/cdk/a11y`).

## Playground interactif

{{ NgDocActions.playground("ModalPlayground") }}

## Configurateur et ouverture via `OverlayService`

{{ NgDocActions.demo("ModalDemoComponent") }}

## Utilisation

```ts
const ref: OverlayDialogRef<string> = this.overlay.openTemplate(tpl, this.vcr, {
  size: 'md',
  closeOnBackdrop: true,
  closeOnEscape: true,
  disableClose: false,
});
ref.afterClosed().subscribe((result: string | undefined): void => {
  // Traitement du résultat
});
```

## Accessibilité

- Expose `role="dialog"` et `aria-modal="true"`.
- Piège automatiquement le focus clavier à l'intérieur (`cdkTrapFocus`) et le restaure sur l'élément déclencheur à la fermeture.
- La fermeture par `Escape` ou clic sur le backdrop est pilotée par `OverlayConfig`.
