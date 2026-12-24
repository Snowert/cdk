Zone de texte multiligne accessible héritant de `AbstractTextControl` et intégrée à `cdk-form-field` et Angular Signal Forms (`[formField]`).

## Playground interactif

{{ NgDocActions.playground("TextareaPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("TextareaDemoComponent") }}

## Utilisation

```html
<cdk-textarea
  label="Description"
  [rows]="4"
  [autoResize]="true"
  [showCounter]="true"
  [maxLength]="300"
  [(value)]="notes"
/>
```

## Accessibilité

- Associe `<label>` et `<textarea>` via un identifiant `Uuid` unique.
- Le compteur `showCounter` expose les mises à jour via `aria-live="polite"`.
