Enveloppe de champ partagée par les contrôles Signal Forms (`cdk-input`, `cdk-select`, `cdk-autocomplete`, `cdk-datepicker`, `cdk-timepicker`). Elle gère l'étiquette, l'indicateur requis, les slots `[cdkFormFieldPrefix]` / `[cdkFormFieldSuffix]`, le texte d'aide et le message d'erreur.

## Playground interactif

{{ NgDocActions.playground("FormFieldPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("FormFieldDemoComponent") }}

## Utilisation

```html
<cdk-form-field
  label="Domaine"
  hint="Sous-domaine public"
  [required]="true"
  htmlFor="domain-input"
  hintKey="domain-hint"
>
  <span cdkFormFieldPrefix>https://</span>
  <input id="domain-input" type="text" aria-describedby="domain-hint" />
  <span cdkFormFieldSuffix>.exemple.fr</span>
</cdk-form-field>
```

## Accessibilité

- Relie `<label>` au contrôle via `htmlFor`.
- Le message d'erreur porte `role="alert"` afin d'être annoncé immédiatement par les lecteurs d'écran.
