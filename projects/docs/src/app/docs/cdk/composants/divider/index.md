Ligne de séparation sémantique (`role="separator"`) supportant les orientations `horizontal` et `vertical` ainsi qu'une marge latérale optionnelle (`inset`).

## Playground interactif

{{ NgDocActions.playground("DividerPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("DividerDemoComponent") }}

## Utilisation

```html
<cdk-divider />
<cdk-divider [inset]="true" />
<cdk-divider orientation="vertical" />
```

## Accessibilité

- Porte `role="separator"` et `aria-orientation` synchronisé avec l'input `orientation`.
- En mode `vertical`, placez le séparateur dans un conteneur flex ou grid disposant d'une hauteur définie.
