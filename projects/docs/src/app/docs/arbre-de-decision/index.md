Inspiré de l'*Operator Decision Tree* de RxJS, cet assistant interactif vous guide en quelques clics vers le **composant**, la **directive**, le **service**, le **pipe** ou l'outil **Signal Forms** adapté à votre besoin dans `@cdk/core`.

Utilisez le **parcours guidé** ci-dessous (chaque réponse choisie reste cliquable pour revenir en arrière) ou la **recherche directe** par mot-clé et catégorie.

{{ NgDocActions.demo("DecisionTreeDemoComponent", { container: false }) }}

## Vue d'ensemble des 7 familles

```mermaid
flowchart LR
  Root["Que voulez-vous faire ?"] --> Forms["Saisir / valider"]
  Root --> Actions["Déclencher une action"]
  Root --> Display["Afficher un état"]
  Root --> Layout["Structurer / naviguer"]
  Root --> Overlays["Overlay / temporaire"]
  Root --> Data["Collection de données"]
  Root --> Behaviors["Pipes & directives"]

  Forms --> F1["input, textarea, number-input, autocomplete, checkbox, slide-toggle, radio, select, chip-input, file-input, color-picker, otp-input, slider, datepicker, datetime-picker, duration-input, timepicker, form-field, Validators"]
  Actions --> A1["button, menu, button-toggle"]
  Display --> D1["badge, chips, icon, card, figure, progress-bar, progress-spinner"]
  Layout --> L1["toolbar, sidenav, grid-list, divider, tabs, expansion-panel, stepper"]
  Overlays --> O1["modal, bottom-sheet, snackbar, tooltip, OverlayService"]
  Data --> C1["table, list, tree, paginator, sort-header"]
  Behaviors --> B1["cdkSafeHtml, Pipes Angular, cdkTooltip, cdkRipple, cdkMenuTriggerFor"]
```
