Les **19 composants de formulaire** de `@cdk/core` sont regroupés dans `projects/core/src/lib/components/forms/` en **6 familles fonctionnelles**. Tous s'appuient sur **Angular Signal Forms** (`[formField]`), la hiérarchie commune `AbstractControl` et les validateurs `Validators` réexportés par `@cdk/core`.

## Hiérarchie commune

```mermaid
flowchart TD
  Base["AbstractControl&lt;T&gt;\n(FormValueControl, UUID, label, hint, error, ARIA)"]
  Text["AbstractTextControl\n(string, placeholder, clearable, pattern)"]
  Bool["AbstractBooleanControl\n(boolean, labelPosition)"]
  Sel["AbstractSelectionControl&lt;T&gt;\n(options, selectedOption)"]
  Num["AbstractNumericControl\n(number, min/max/step, percentage)"]

  Base --> Text
  Base --> Bool
  Base --> Sel
  Base --> Num
  Base --> Multi["ChipInput\n(readonly string[])"]
  Base --> Files["FileInput\n(readonly File[])"]

  Text --> T1["input, textarea, autocomplete, otp-input, datepicker (date/range), datetime-picker, timepicker, color-picker"]
  Bool --> B1["checkbox, slide-toggle"]
  Sel --> S1["select (simple/multiple), radio, button-toggle"]
  Num --> N1["number-input, duration-input, slider"]
```

## Les 6 familles de composants

| Famille | Dossier source | Composants |
| --- | --- | --- |
| **Champ** | `components/forms/field/` | `cdk-form-field` |
| **Date & Heure** | `components/forms/date-time/` | `cdk-datepicker` (`date` / `range`), `cdk-datetime-picker`, `cdk-duration-input`, `cdk-timepicker` |
| **Numérique** | `components/forms/numeric/` | `cdk-number-input`, `cdk-slider` |
| **Sélection** | `components/forms/selection/` | `cdk-button-toggle`, `cdk-checkbox`, `cdk-radio`, `cdk-select` (simple / `multiple`), `cdk-slide-toggle` |
| **Spécialisés** | `components/forms/specialized/` | `cdk-color-picker`, `cdk-file-input` |
| **Texte** | `components/forms/text/` | `cdk-autocomplete`, `cdk-chip-input`, `cdk-input`, `cdk-otp-input`, `cdk-textarea` |

## Conventions transversales

### Validation centralisée (`Validators`)

Importez systématiquement `Validators` depuis `@cdk/core` plutôt que les validateurs bruts d'`@angular/forms/signals` :

```ts
import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { Validators } from '@cdk/core';

public readonly model = signal({ email: '', password: '' });
public readonly loginForm = form(this.model, (schema) => {
  Validators.required(schema.email);
  Validators.email(schema.email);
  Validators.minLength(schema.password, 8);
});
```

### États `disabled` et `readonly`

- **`disabled`** : bloque toute interaction, exclut la valeur du flux utilisateur et atténue le contraste (`cursor: not-allowed`).
- **`readonly`** : empêche la modification (y compris sur `radio`, `checkbox` et `slider`), conserve la lisibilité et affiche une bordure pointillée (`aria-readonly="true"`).

### Recherche insensible aux diacritiques

Les composants filtrables (`cdk-autocomplete`, `cdk-select`, `cdk-chip-input`) utilisent `matchesSearchText` et `normalizeSearchText` (`@cdk/core`) :

- `marée` = `maree`
- `été` = `ete`
- `cœur` = `coeur`
- `ça` = `ca`
- `ß` = `ss`
