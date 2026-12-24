Composant d'icône vectorielle adossé à `@fortawesome/angular-fontawesome` (`<fa-icon>`). Les icônes peuvent être fournies directement par définition (`[icon]="faCheck"`) ou référencées par nom après enregistrement dans `FaIconLibrary`.

## Playground interactif

{{ NgDocActions.playground("IconPlayground") }}

## Configurateur et galerie

{{ NgDocActions.demo("IconDemoComponent") }}

## Utilisation

```ts
import { inject } from '@angular/core';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faBell, faCheck } from '@fortawesome/free-solid-svg-icons';

private readonly library: FaIconLibrary = inject(FaIconLibrary);

public constructor() {
  this.library.addIcons(faCheck, faBell);
}
```

```html
<cdk-icon [icon]="faCheck" size="md" label="Validé" />
<cdk-icon icon="bell" size="lg" />
<cdk-icon icon="spinner" [spin]="true" />
```

## Accessibilité

- Sans `label`, l'icône est purement décorative (`aria-hidden="true"`).
- Dès que `label` est fourni, le composant expose `role="img"` et `aria-label`.
