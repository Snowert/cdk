import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  WritableSignal,
  computed,
  signal,
} from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  AsyncPipe,
  ButtonToggleComponent,
  CardComponent,
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  I18nPluralPipe,
  I18nSelectPipe,
  InputComponent,
  JsonPipe,
  KeyValuePipe,
  LowerCasePipe,
  PercentPipe,
  SelectComponent,
  SelectOption,
  SlicePipe,
  SliderComponent,
  TitleCasePipe,
  UpperCasePipe,
} from '../../../../../../../../../core/src/public-api';

interface SamplePayload {
  readonly library: string;
  readonly amount: number;
  readonly currency: string;
  readonly role: string;
}

@Component({
  selector: 'docs-angular-pipes-demo',
  standalone: true,
  imports: [
    AsyncPipe,
    ButtonToggleComponent,
    CardComponent,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    I18nPluralPipe,
    I18nSelectPipe,
    InputComponent,
    JsonPipe,
    KeyValuePipe,
    LowerCasePipe,
    PercentPipe,
    SelectComponent,
    SlicePipe,
    SliderComponent,
    TitleCasePipe,
    UpperCasePipe,
  ],
  templateUrl: './angular-pipes-demo.component.html',
  styleUrl: './angular-pipes-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AngularPipesDemoComponent {
  public readonly sampleText: WritableSignal<string> = signal<string>('angular cdk pipes');
  public readonly sliceEnd: WritableSignal<number> = signal<number>(2);
  public readonly amount: WritableSignal<number> = signal<number>(1234.56);
  public readonly currencyCode: WritableSignal<string> = signal<string>('EUR');
  public readonly ratioPercent: WritableSignal<number> = signal<number>(84);
  public readonly dateFormat: WritableSignal<string> = signal<string>('medium');
  public readonly itemCount: WritableSignal<number> = signal<number>(3);
  public readonly selectedRole: WritableSignal<string> = signal<string>('admin');

  public readonly referenceDate: Date = new Date('2026-12-24T13:30:00Z');
  public readonly tags: readonly string[] = ['alpha', 'beta', 'gamma', 'delta'];
  public readonly status$: Observable<string> = of('Synchronisé');

  public readonly currencyOptions: readonly SelectOption<string>[] = [
    { value: 'EUR', label: 'EUR' },
    { value: 'USD', label: 'USD' },
    { value: 'GBP', label: 'GBP' },
  ];

  public readonly dateFormatOptions: readonly SelectOption<string>[] = [
    { value: 'shortDate', label: 'shortDate' },
    { value: 'medium', label: 'medium' },
    { value: 'fullDate', label: 'fullDate' },
  ];

  public readonly countOptions: readonly SelectOption<string>[] = [
    { value: '0', label: '0' },
    { value: '1', label: '1' },
    { value: '3', label: '3' },
  ];

  public readonly roleOptions: readonly SelectOption<string>[] = [
    { value: 'admin', label: 'admin' },
    { value: 'editor', label: 'editor' },
    { value: 'viewer', label: 'viewer' },
  ];

  public readonly pluralMapping: Readonly<Record<string, string>> = {
    '=0': 'Aucun élément',
    '=1': 'Un élément',
    other: '# éléments',
  };

  public readonly roleMapping: Readonly<Record<string, string>> = {
    admin: 'Administrateur',
    editor: 'Éditeur',
    other: 'Lecteur',
  };

  public readonly metadata: Readonly<Record<string, string>> = {
    socle: '@angular/cdk',
    style: 'tokens.css',
    pipes: '@cdk/core',
  };

  public readonly ratio: Signal<number> = computed<number>((): number => this.ratioPercent() / 100);

  public readonly payload: Signal<SamplePayload> = computed<SamplePayload>(
    (): SamplePayload => ({
      library: '@cdk/core',
      amount: this.amount(),
      currency: this.currencyCode(),
      role: this.selectedRole(),
    }),
  );

  public onCountChange(next: string): void {
    this.itemCount.set(Number(next));
  }
}
