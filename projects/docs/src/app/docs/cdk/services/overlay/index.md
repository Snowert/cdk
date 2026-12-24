Service singleton qui orchestre l'ouverture, la fermeture et l'empilement des overlays globaux (`@angular/cdk/overlay` + `@angular/cdk/portal`). Il centralise le blocage du défilement, la gestion de `Escape`, du backdrop, de `disableClose`, la restauration du focus et le suivi `openDialogs`.

## Configurateur en direct

{{ NgDocActions.demo("OverlayDemoComponent") }}

## Utilisation

```ts
import { Component, TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { OverlayDialogRef, OverlayService } from '@cdk/core';

@Component({ standalone: true, template: '' })
export class ExempleComponent {
  private readonly overlay: OverlayService = inject(OverlayService);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);

  public open(template: TemplateRef<unknown>): void {
    const ref: OverlayDialogRef<string> = this.overlay.openTemplate<string>(template, this.vcr, {
      size: 'md',
      closeOnBackdrop: true,
      closeOnEscape: true,
      restoreFocus: true,
    });
    ref.afterClosed().subscribe((result: string | undefined): void => {
      // Traitement du résultat
    });
  }
}
```

## Accessibilité

- Restaure automatiquement le focus sur l'élément actif avant l'ouverture lorsque `restoreFocus` vaut `true`.
- Fournit `beforeClosed()`, `backdropClick()`, `keydownEvents()` et `closeAll()` pour contrôler finement la fermeture.
