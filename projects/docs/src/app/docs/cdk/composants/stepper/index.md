Parcours guidé multi-étapes (`cdk-stepper` et `cdk-step`) en mode `horizontal` ou `vertical`, libre ou linéaire (`linear`), avec méthodes `next()`, `previous()`, `reset()` et **contenu paresseux** via `cdkStepContent`.

## Playground interactif

{{ NgDocActions.playground("StepperPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("StepperDemoComponent") }}

## Utilisation

```html
<cdk-stepper [linear]="true" orientation="horizontal" [(selectedIndex)]="stepIndex">
  <cdk-step label="Compte" [completed]="accountValid">Étape 1</cdk-step>
  <cdk-step label="Options" [optional]="true">
    <ng-template cdkStepContent>
      <!-- Instancié uniquement lorsque l'étape devient active -->
      <p>Options avancées</p>
    </ng-template>
  </cdk-step>
  <cdk-step label="Confirmation">Étape 3</cdk-step>
</cdk-stepper>
```

## Accessibilité

- Chaque en-tête d'étape est un bouton accessible indiquant son état courant (`aria-current="step"`).
- En mode `linear`, les étapes suivantes restent verrouillées tant que les étapes obligatoires précédentes ne sont pas marquées `completed`.
