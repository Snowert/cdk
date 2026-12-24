Champ de saisie texte accessible (`text`, `email`, `password` avec bascule afficher/masquer, `search`, `tel`, `url`, masques `mask`) héritant de `AbstractTextControl` et pleinement intégré à Angular Signal Forms (`[formField]` et `Validators` réexportés par `@cdk/core`). Pour les nombres typés avec steppers `−` / `+` et bornage, utilisez `<cdk-number-input>`.

## Playground interactif

{{ NgDocActions.playground("InputPlayground") }}

## Formulaire Signal Forms en direct

{{ NgDocActions.demo("InputDemoComponent") }}

## Utilisation

```ts
import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { Validators } from '@cdk/core';

public readonly model = signal({ projectName: '', email: '' });
public readonly profileForm = form(this.model, (schema) => {
  Validators.required(schema.projectName);
  Validators.minLength(schema.projectName, 3);
  Validators.required(schema.email);
  Validators.email(schema.email);
});
```

```html
<cdk-input label="Nom du projet" [formField]="profileForm.projectName" [clearable]="true" />
<cdk-input label="E-mail" type="email" [formField]="profileForm.email" />
```

## Accessibilité

- Chaque instance génère un identifiant `Uuid` unique liant `<label>` et `<input>`.
- Les attributs `aria-invalid` et `aria-describedby` sont automatiquement synchronisés avec le texte d'aide et les erreurs Signal Forms.
