import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  AutocompleteComponent,
  BadgeComponent,
  InputComponent,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-autocomplete-demo',
  standalone: true,
  imports: [AutocompleteComponent, BadgeComponent, InputComponent, SlideToggleComponent],
  templateUrl: './autocomplete-demo.component.html',
  styleUrl: './autocomplete-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutocompleteDemoComponent {
  public readonly country: WritableSignal<string> = signal<string>('');
  public readonly emptyText: WritableSignal<string> = signal<string>('Aucun pays correspondant');
  public readonly clearable: WritableSignal<boolean> = signal<boolean>(true);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly countries: readonly SelectOption<string>[] = [
    { value: 'FR', label: 'France' },
    { value: 'BE', label: 'Belgique' },
    { value: 'CH', label: 'Suisse' },
    { value: 'LU', label: 'Luxembourg' },
    { value: 'DE', label: 'Allemagne' },
    { value: 'ES', label: 'Espagne' },
    { value: 'IT', label: 'Italie' },
    { value: 'MR', label: 'Marée haute' },
    { value: 'ET', label: 'Été côtier' },
    { value: 'CO', label: 'Cœur de ville' },
  ];
}
