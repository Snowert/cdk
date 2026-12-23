Badge sémantique compact (`success`, `warning`, `danger`, `info`) avec indicateur circulaire optionnel. Son arrondi et son arrière-plan s'adaptent automatiquement au thème et au mode actifs.

## Playground interactif

{{ NgDocActions.playground("BadgePlayground") }}

## Toutes les variantes

{{ NgDocActions.demo("BadgeVariantsDemoComponent") }}

## Utilisation

```ts
import { Component } from '@angular/core';
import { BadgeComponent } from '@cdk/core';

@Component({
  standalone: true,
  imports: [BadgeComponent],
  template: `
    <cdk-badge variant="success" [dot]="true">Opérationnel</cdk-badge>
    <cdk-badge variant="warning">En révision</cdk-badge>
  `,
})
export class ExempleComponent {}
```
