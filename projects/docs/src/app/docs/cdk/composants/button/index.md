Bouton interactif accessible prenant en charge quatre variantes (`primary`, `secondary`, `ghost`, `danger`), le type HTML (`button`, `submit`, `reset`), l'état désactivé et un focus clavier visible (`:focus-visible`).

## Playground interactif

{{ NgDocActions.playground("ButtonPlayground") }}

## Configurateur des variantes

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
    <cdk-button variant="secondary">Annuler</cdk-button>
    <cdk-button variant="ghost">Plus d'options</cdk-button>
    <cdk-button variant="danger" [disabled]="true">Supprimer</cdk-button>
  `,
})
export class ExempleComponent {
  public save(): void {}
}
```

## Accessibilité

- Le composant encapsule un `<button>` natif avec `type` explicite (`button` par défaut).
- L'événement `(clicked)` n'est jamais émis lorsque `disabled` vaut `true`.
- Renseignez `ariaLabel` pour les boutons ne contenant qu'une icône.
