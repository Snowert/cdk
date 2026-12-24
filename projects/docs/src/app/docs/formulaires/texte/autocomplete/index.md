Champ de saisie avec filtrage instantané insensible à la casse, aux diacritiques et aux ligatures (`marée` = `maree`, `cœur` = `coeur`) dans un panneau `@angular/cdk/overlay`. Hérite de `AbstractTextControl` et prend en charge un message personnalisé lorsque aucun résultat ne correspond (`emptyText`).

## Playground interactif

{{ NgDocActions.playground("AutocompletePlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("AutocompleteDemoComponent") }}

## Utilisation

```html
<cdk-autocomplete
  label="Pays"
  placeholder="Rechercher…"
  emptyText="Aucun résultat"
  [options]="countries"
  [clearable]="true"
  [(value)]="country"
/>
```

## Accessibilité

- Gère l'ouverture/fermeture au clavier (`ArrowDown`, `Escape`) et au clic extérieur.
- Relie le libellé, le message d'aide et l'état d'erreur via `cdk-form-field`.
