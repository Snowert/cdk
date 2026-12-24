Champ de saisie libre de tags / puces (`readonly string[]`) avec séparation clavier (`Enter`, `,`, `;`), dédoublonnage normalisé et suggestions insensibles aux diacritiques (`maree` retrouve `Marée`).

## Playground interactif

{{ NgDocActions.playground("ChipInputPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("ChipInputDemoComponent") }}

## Utilisation

```html
<cdk-chip-input
  label="Mots-clés"
  [suggestions]="['Marée', 'Météo', 'Énergie']"
  [maxTags]="5"
  [(value)]="tags"
/>
```

## Accessibilité

- `Backspace` sur champ vide retire le dernier tag.
- Chaque bouton de suppression expose un `aria-label` explicite (`Retirer <tag>`).
