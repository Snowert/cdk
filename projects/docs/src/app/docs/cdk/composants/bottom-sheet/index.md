Panneau inférieur glissant (`cdk-bottom-sheet`) piloté par `BottomSheetService` (`@angular/cdk/overlay` + piège de focus), adapté aux menus contextuels et confirmations sur mobile ou bureau.

## Playground interactif

{{ NgDocActions.playground("BottomSheetPlayground") }}

## Configurateur avec `BottomSheetService`

{{ NgDocActions.demo("BottomSheetDemoComponent") }}

## Utilisation

```ts
const ref: BottomSheetRef<string> = this.sheets.openTemplate(sheetTpl, this.vcr, {
  disableClose: false,
});
ref.afterClosed().subscribe((result: string | undefined): void => {
  // Traitement du choix
});
```

## Accessibilité

- Expose `role="dialog"` et `aria-modal="true"`.
- Piège le focus clavier à l'intérieur du panneau et gère `Escape` ainsi que le clic sur le backdrop lorsque `disableClose` est `false`.
