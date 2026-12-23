Bouton interactif accessible prenant en charge quatre variantes (`primary`, `secondary`, `ghost`, `danger`), l'état désactivé et un focus clavier visible (`:focus-visible`).

## Playground interactif

{{ NgDocActions.playground("ButtonPlayground") }}

## Toutes les variantes

{{ NgDocActions.demo("ButtonVariantsDemoComponent") }}

## Utilisation

```ts
import { Component } from '@angular/core';
import { ButtonComponent } from '@cdk/core';

@Component({
  standalone: true,
  imports: [ButtonComponent],
  template: `
    <cdk-button variant="primary" (clicked)="save()">Enregistrer</cdk-button>
    <cdk-button variant="danger" [disabled]="true">Supprimer</cdk-button>
  `,
})
export class ExempleComponent {
  save(): void {}
}
```
