Navigation par onglets (`cdk-tabs` et `cdk-tab`) pilotée par signaux, prenant en charge la navigation clavier, les badges de compteur, les onglets désactivés et le **chargement paresseux** du contenu via `cdkTabContent`.

## Playground interactif

{{ NgDocActions.playground("TabsPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("TabsDemoComponent") }}

## Utilisation

```html
<cdk-tabs ariaLabel="Détails du projet" [(selectedIndex)]="activeIndex">
  <cdk-tab label="Aperçu">Contenu immédiat</cdk-tab>
  <cdk-tab label="Alertes" badge="4">
    <ng-template cdkTabContent>
      <!-- Instancié uniquement lorsque l'onglet devient actif -->
      <p>Contenu paresseux chargé à la demande.</p>
    </ng-template>
  </cdk-tab>
  <cdk-tab label="Archives" [disabled]="true">Indisponible</cdk-tab>
</cdk-tabs>
```

## Accessibilité

- Respecte le motif ARIA `tablist` / `tab` / `tabpanel`.
- Prend en charge la navigation par flèches gauche/droite entre les onglets actifs.
