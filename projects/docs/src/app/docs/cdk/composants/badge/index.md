Badge de statut compact décliné en quatre teintes sémantiques (`success`, `warning`, `danger`, `info`) avec indicateur circulaire optionnel (`dot`).

## Playground interactif

{{ NgDocActions.playground("BadgePlayground") }}

## Configurateur des variantes

{{ NgDocActions.demo("BadgeVariantsDemoComponent") }}

## Utilisation

```ts
import { Component } from '@angular/core';
import { BadgeComponent } from '@cdk/core';

@Component({
  standalone: true,
  imports: [BadgeComponent],
  template: `
    <cdk-badge variant="success" [dot]="true">En ligne</cdk-badge>
    <cdk-badge variant="warning">Dégradé</cdk-badge>
    <cdk-badge variant="danger">Incident</cdk-badge>
    <cdk-badge variant="info">Bêta</cdk-badge>
  `,
})
export class ExempleComponent {}
```

## Accessibilité

- Ne reposez pas uniquement sur la couleur pour transmettre l'information : accompagnez toujours le badge d'un libellé explicite.
- En mode sombre, les fonds utilisent des teintes translucides préservant le contraste des tokens `--cdk-status-*`.
