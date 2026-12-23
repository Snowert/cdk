Service singleton basé sur `@angular/cdk/overlay` permettant d'ouvrir des modales (depuis un `TemplateRef` ou un composant standalone) avec gestion complète du cycle de vie :

- centrage global au-dessus du viewport,
- blocage du défilement en arrière-plan,
- backdrop translucide piloté par `--cdk-backdrop-bg`,
- fermeture configurable par clic sur le backdrop ou touche `Escape`,
- mémorisation et restauration automatique du focus précédent à la fermeture.

## Démo interactive

{{ NgDocActions.demo("OverlayDemoComponent") }}
