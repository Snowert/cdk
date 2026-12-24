import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ButtonComponent,
  SelectComponent,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-select-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonComponent, SelectComponent, SlideToggleComponent],
  templateUrl: './select-demo.component.html',
  styleUrl: './select-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectDemoComponent {
  public readonly region: WritableSignal<string> = signal<string>('eu-west');
  public readonly regions: WritableSignal<readonly string[]> = signal<readonly string[]>([
    'eu-west',
    'maree',
  ]);
  public readonly multiple: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
  public readonly required: WritableSignal<boolean> = signal<boolean>(true);
  public readonly searchable: WritableSignal<boolean> = signal<boolean>(true);

  public readonly options: readonly SelectOption<string>[] = [
    { value: 'eu-west', label: 'Europe (Paris)' },
    { value: 'eu-central', label: 'Europe (Francfort)' },
    { value: 'us-east', label: 'Amérique (Virginie)' },
    { value: 'maree', label: 'Station Marée haute' },
    { value: 'ap-south', label: 'Asie (indisponible)', disabled: true },
  ];

  public reset(): void {
    this.region.set('');
    this.regions.set([]);
  }
}
