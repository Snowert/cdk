/**
 * Point d'entrée unique des pipes standards Angular (`@angular/common`).
 *
 * Dans le même esprit que `Validators`, cette façade réexpose de façon transparente
 * les 13 pipes intégrés d'Angular ainsi que leurs tokens et types compagnons afin
 * de centraliser les imports dans `@cdk/core` et permettre une surcharge ciblée
 * ultérieure sans modifier les composants consommateurs.
 *
 * Les réexports directs préservent intégralement le tree-shaking, les surcharges
 * TypeScript, la pureté (`pure: false` sur `AsyncPipe`, `JsonPipe`, `KeyValuePipe`,
 * `SlicePipe`) et l'injection de dépendances.
 *
 * @example
 * ```ts
 * import { AsyncPipe, CurrencyPipe, DatePipe } from '@cdk/core';
 *
 * @Component({
 *   standalone: true,
 *   imports: [AsyncPipe, CurrencyPipe, DatePipe],
 *   template: `{{ today | date:'shortDate' }} — {{ amount | currency:'EUR' }}`,
 * })
 * export class ExampleComponent {}
 * ```
 */
export {
  AsyncPipe,
  CurrencyPipe,
  DATE_PIPE_DEFAULT_OPTIONS,
  DATE_PIPE_DEFAULT_TIMEZONE,
  DatePipe,
  DecimalPipe,
  I18nPluralPipe,
  I18nSelectPipe,
  JsonPipe,
  KeyValuePipe,
  LowerCasePipe,
  PercentPipe,
  SlicePipe,
  TitleCasePipe,
  UpperCasePipe,
} from '@angular/common';
export type { DatePipeConfig, KeyValue } from '@angular/common';
