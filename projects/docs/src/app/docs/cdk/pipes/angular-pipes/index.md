Dans le même esprit que `Validators`, `@cdk/core` réexporte de façon transparente les **13 pipes standards** d'`@angular/common` ainsi que leurs tokens et types compagnons.

Ce point d'entrée unique conserve 100 % de la syntaxe Angular (`imports: [DatePipe]` et `{% raw %}{{ value | date }}{% endraw %}`), préserve intégralement le tree-shaking, la pureté d'exécution et l'injection de dépendances, et permet de substituer ou d'enrichir un pipe ultérieurement sans modifier les composants consommateurs.

> **Règle `cdk-lint` (`use-cdk-pipes`)** : tout import direct de l'un de ces 13 pipes depuis `@angular/common` hors de `projects/core/src/lib/pipes/angular-pipes.ts` déclenche une erreur.

## Exemple d'import

```ts
import {
  AsyncPipe,
  CurrencyPipe,
  DatePipe,
  type DatePipeConfig,
  DATE_PIPE_DEFAULT_OPTIONS,
} from '@cdk/core';
```

## Catalogue des pipes réexportés

| Sélecteur | Classe | Pure | Rôle | Tokens / types associés |
| --- | --- | --- | --- | --- |
| `async` | `AsyncPipe` | Non | Souscrit à un `Observable` ou une `Promise` | — |
| `currency` | `CurrencyPipe` | Oui | Formate un nombre en devise | — |
| `date` | `DatePipe` | Oui | Formate une date selon la locale | `DATE_PIPE_DEFAULT_OPTIONS`, `DATE_PIPE_DEFAULT_TIMEZONE`, `DatePipeConfig` |
| `number` | `DecimalPipe` | Oui | Formate un nombre décimal | — |
| `i18nPlural` | `I18nPluralPipe` | Oui | Pluralise un message selon une valeur numérique | — |
| `i18nSelect` | `I18nSelectPipe` | Oui | Choisit un libellé à partir d'une clé | — |
| `json` | `JsonPipe` | Non | Sérialise une valeur en JSON lisible | — |
| `keyvalue` | `KeyValuePipe` | Non | Transforme un objet ou une `Map` en paires clé/valeur | `KeyValue` |
| `lowercase` | `LowerCasePipe` | Oui | Convertit une chaîne en minuscules | — |
| `percent` | `PercentPipe` | Oui | Formate un ratio en pourcentage | — |
| `slice` | `SlicePipe` | Non | Extrait une sous-partie d'un tableau ou d'une chaîne | — |
| `titlecase` | `TitleCasePipe` | Oui | Met en majuscule la première lettre de chaque mot | — |
| `uppercase` | `UpperCasePipe` | Oui | Convertit une chaîne en majuscules | — |

## Démo interactive

{{ NgDocActions.demo("AngularPipesDemoComponent") }}
