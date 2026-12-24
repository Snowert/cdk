Champ d'import de fichiers avec zone glisser-déposer (`readonly File[]`), contrôle de taille maximale (`maxFileSize`) et de nombre maximal (`maxFiles`).

## Playground interactif

{{ NgDocActions.playground("FileInputPlayground") }}

## Configurateur en direct

{{ NgDocActions.demo("FileInputDemoComponent") }}

## Utilisation

```html
<cdk-file-input
  label="Documents justificatifs"
  accept=".pdf,.png"
  [multiple]="true"
  [maxFiles]="3"
  [maxFileSize]="2097152"
  [(value)]="files"
/>
```

## Accessibilité

- Relie `<label>` à l'élément `<input type="file">` via un identifiant `Uuid`.
- Les erreurs de taille ou de quota s'affichent avec `role="alert"`.
