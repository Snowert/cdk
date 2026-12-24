Panneau dépliable (`cdk-expansion-panel`) pouvant être utilisé seul ou regroupé dans un accordéon (`cdk-accordion`) avec ouverture simple ou multiple (`multi`) et **contenu paresseux** via `cdkExpansionPanelContent`.

## Playground interactif

{{ NgDocActions.playground("ExpansionPanelPlayground") }}

## Accordéon configurable

{{ NgDocActions.demo("ExpansionPanelDemoComponent") }}

## Utilisation

```html
<cdk-accordion [multi]="false">
  <cdk-expansion-panel title="Général" description="Nom et description" [expanded]="true">
    <p>Contenu de la section générale.</p>
  </cdk-expansion-panel>
  <cdk-expansion-panel title="Sécurité" (opened)="onOpen()">
    <ng-template cdkExpansionPanelContent>
      <!-- Instancié uniquement à l'ouverture du panneau -->
      <p>Politiques d'accès et jetons.</p>
    </ng-template>
  </cdk-expansion-panel>
</cdk-accordion>
```

## Accessibilité

- L'en-tête est un `<button type="button">` relié au panneau via `aria-expanded`, `aria-controls` et `aria-labelledby`.
- Le corps déplié porte `role="region"`.
