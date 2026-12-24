Case à cocher accessible héritant de `AbstractBooleanControl` (Signal Forms `[formField]`), supportant l'état indéterminé (`indeterminate`) et le placement du libellé (`before` / `after`).

## Playground interactif

{{ NgDocActions.playground("CheckboxPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("CheckboxDemoComponent") }}

## Utilisation

```ts
import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { Validators } from '@cdk/core';

public readonly model = signal({ acceptTerms: false });
public readonly consentForm = form(this.model, (schema) => {
  Validators.required(schema.acceptTerms);
});
```

```html
<cdk-checkbox label="J'accepte les conditions" [formField]="consentForm.acceptTerms" />
<cdk-checkbox label="Sélection partielle" [indeterminate]="true" labelPosition="before" />
```

## Accessibilité

- S'appuie sur `<input type="checkbox">` natif relié par `Uuid`.
- L'état `indeterminate` est reflété sur la propriété DOM native pour être correctement annoncé.
