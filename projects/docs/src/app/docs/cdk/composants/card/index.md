Conteneur de contenu structuré proposant un en-tête (`title`, `subtitle`, visuel gauche via `headerImage`, `headerIcon` ou slot `[cdkCardAvatar]`, slot droit `[cdkCardHeader]`), un corps libre, un pied de carte (`[cdkCardFooter]`) et une élévation pilotée par le thème actif.

## Playground interactif

{{ NgDocActions.playground("CardPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("CardDemoComponent") }}

## Utilisation

```html
<!-- Avec icône FontAwesome -->
<cdk-card title="Facturation" subtitle="Période en cours" headerIcon="star">
  <span cdkCardHeader>Actif</span>
  <p>Montant estimé : 120 € HT.</p>
  <div cdkCardFooter>
    <cdk-button variant="primary">Télécharger</cdk-button>
  </div>
</cdk-card>

<!-- Avec image / avatar -->
<cdk-card
  title="Camille Laurent"
  subtitle="Architecte Frontend"
  headerImage="/assets/avatar.png"
  headerImageAlt="Portrait de Camille Laurent"
>
  <p>Responsable du socle Angular CDK.</p>
</cdk-card>

<!-- Avec contenu libre projeté dans l'avatar -->
<cdk-card title="Équipe Core" subtitle="8 membres">
  <span cdkCardAvatar aria-hidden="true">EC</span>
  <p>Maintenance des composants et des tokens CSS.</p>
</cdk-card>
```

## Accessibilité

- Le conteneur utilise la balise sémantique `<article>` avec un titre `<h3>` lorsque `title` est renseigné.
- Renseignez `headerImageAlt` lorsque l'image porte une information utile ; laissez-le vide pour une image purement décorative.
- Conservez un ordre logique des titres autour de la carte afin de préserver la navigation par lecteur d'écran.
