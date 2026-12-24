Liste structurée (`cdk-list` et `cdk-list-item`) prenant en charge le mode compact (`dense`), les séparateurs (`divided`), l'interaction au clic/clavier, l'état sélectionné et l'état désactivé.

## Playground interactif

{{ NgDocActions.playground("ListPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("ListDemoComponent") }}

## Utilisation

```html
<cdk-list ariaLabel="Navigation" [dense]="false" [divided]="true">
  <cdk-list-item [interactive]="true" [selected]="true" (activated)="select('home')">
    Accueil
  </cdk-list-item>
  <cdk-list-item [interactive]="true" (activated)="select('settings')">
    Paramètres
  </cdk-list-item>
</cdk-list>
```

## Accessibilité

- `cdk-list` expose `role="list"` et `aria-label`.
- Les entrées interactives exposent un focus clavier visible et ignorent toute activation lorsqu'elles sont désactivées.
