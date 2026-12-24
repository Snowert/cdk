Conteneur sémantique autonome conforme aux éléments HTML [`<figure>`](https://developer.mozilla.org/fr/docs/Web/HTML/Reference/Elements/figure) et `<figcaption>`. Il permet d'encapsuler une image (`src` / `alt`) ou tout contenu autonome projeté (diagramme SVG, extrait de code, citation, tableau compact) avec une légende associée.

## Playground interactif

{{ NgDocActions.playground("FigurePlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("FigureDemoComponent") }}

## Utilisation

```html
<!-- Mode image avec légende simple -->
<cdk-figure
  src="/assets/architecture.svg"
  alt="Schéma des couches du CDK"
  caption="Figure 1 — Organisation du monorepo Angular."
  captionPosition="bottom"
  captionAlign="center"
  aspectRatio="16 / 9"
/>

<!-- Mode contenu projeté avec légende structurée et source -->
<cdk-figure [bordered]="true" [elevated]="true">
  <pre><code>export const theme = 'technique';</code></pre>
  <cdk-figure-caption align="start" cite="Guide interne — Chapitre 3">
    Déclaration minimale du thème par défaut.
  </cdk-figure-caption>
</cdk-figure>
```

## API

| Composant | Sélecteur | Rôle |
| --- | --- | --- |
| `FigureComponent` | `<cdk-figure>` | Conteneur `<figure>` affichant une image (`src`) ou un contenu projeté, avec `<figcaption>` conditionnel. |
| `FigureCaptionComponent` | `<cdk-figure-caption>` | Légende structurée projetable avec alignement (`align`) et attribution bibliographique (`cite` → `<cite>`). |

## Accessibilité

- Le rendu utilise systématiquement une balise sémantique `<figure>` et, dès qu'une légende est fournie (`caption` ou `<cdk-figure-caption>`), une balise `<figcaption>` associée directement.
- En mode image (`src`), renseignez `alt` lorsque l'image véhicule une information ; laissez-le vide uniquement si la légende suffit ou si l'image est décorative.
- N'imbriquez jamais un autre `<figcaption>` à l'intérieur de `<cdk-figure-caption>` : ce composant gère déjà la sémantique de légende pour le parent `<cdk-figure>`.
- Utilisez `ariaLabel` uniquement lorsqu'aucune légende visible n'est présente ou qu'un nom accessible distinct est requis.
