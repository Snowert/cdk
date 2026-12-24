Conteneur à panneau latéral rétractable (`cdk-sidenav`) supportant les modes `side` (pousse le contenu) et `over` (superposé avec backdrop), ancré à gauche (`start`) ou à droite (`end`), avec **rendu paresseux** du tiroir via `cdkSidenavContent`.

## Playground interactif

{{ NgDocActions.playground("SidenavPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("SidenavDemoComponent") }}

## Utilisation

```html
<cdk-sidenav [(opened)]="drawerOpened" mode="over" position="start" ariaLabel="Menu principal">
  <ng-template cdkSidenavContent>
    <!-- Instancié uniquement lorsque le panneau est ouvert -->
    <nav>
      <a href="#overview">Aperçu</a>
      <a href="#settings">Paramètres</a>
    </nav>
  </ng-template>
  <main>Contenu principal</main>
</cdk-sidenav>
```

## Accessibilité

- En mode `over`, le clic sur le backdrop ou la touche `Escape` referme automatiquement le panneau.
- Le panneau `<aside>` expose l'`ariaLabel` fourni.
