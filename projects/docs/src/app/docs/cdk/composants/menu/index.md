Menu d'actions (`cdk-menu`) déclenché depuis n'importe quel élément via la directive `[cdkMenuTriggerFor]` et affiché dans un panneau `@angular/cdk/overlay`.

## Playground interactif

{{ NgDocActions.playground("MenuPlayground") }}

## Configurateur avec `[cdkMenuTriggerFor]`

{{ NgDocActions.demo("MenuDemoComponent") }}

## Utilisation

```html
<cdk-button [cdkMenuTriggerFor]="actionsMenu">Actions</cdk-button>

<ng-template #actionsMenu>
  <cdk-menu ariaLabel="Actions" [items]="items" (itemSelected)="onSelect($event)" />
</ng-template>
```

## Accessibilité

- Expose `role="menu"` et `role="menuitem"`.
- Les entrées désactivées ne sont pas activables et la touche `Escape` referme le panneau.
