import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  ButtonComponent,
  ChipComponent,
  ChipVariant,
  ChipsComponent,
  InputComponent,
  SelectComponent,
  SelectOption,
} from '../../../../../../../../../core/src/public-api';

interface DemoChipItem {
  readonly label: string;
  readonly variant: ChipVariant;
  readonly selected: boolean;
}

const INITIAL_CHIPS: readonly DemoChipItem[] = [
  { label: 'Angular 22', variant: 'info', selected: true },
  { label: 'TypeScript 6', variant: 'default', selected: false },
  { label: 'Signals', variant: 'success', selected: true },
];

@Component({
  selector: 'docs-chips-demo',
  standalone: true,
  imports: [ButtonComponent, ChipComponent, ChipsComponent, InputComponent, SelectComponent],
  templateUrl: './chips-demo.component.html',
  styleUrl: './chips-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipsDemoComponent {
  public readonly chips: WritableSignal<readonly DemoChipItem[]> =
    signal<readonly DemoChipItem[]>(INITIAL_CHIPS);
  public readonly draftLabel: WritableSignal<string> = signal<string>('');
  public readonly draftVariant: WritableSignal<ChipVariant> = signal<ChipVariant>('default');

  public readonly variantOptions: readonly SelectOption<string>[] = [
    { value: 'default', label: 'default' },
    { value: 'info', label: 'info' },
    { value: 'success', label: 'success' },
    { value: 'warning', label: 'warning' },
    { value: 'danger', label: 'danger' },
  ];

  public onVariantChange(value: string): void {
    if (
      value === 'default' ||
      value === 'info' ||
      value === 'success' ||
      value === 'warning' ||
      value === 'danger'
    ) {
      this.draftVariant.set(value);
    }
  }

  public addChip(): void {
    const label: string = this.draftLabel().trim();
    if (!label || this.chips().some((item: DemoChipItem): boolean => item.label === label)) {
      return;
    }
    this.chips.update((items: readonly DemoChipItem[]): readonly DemoChipItem[] => [
      ...items,
      { label, variant: this.draftVariant(), selected: false },
    ]);
    this.draftLabel.set('');
  }

  public toggleChip(label: string, selected: boolean): void {
    this.chips.update((items: readonly DemoChipItem[]): readonly DemoChipItem[] =>
      items.map((item: DemoChipItem): DemoChipItem =>
        item.label === label ? { ...item, selected } : item,
      ),
    );
  }

  public removeChip(label: string): void {
    this.chips.update((items: readonly DemoChipItem[]): readonly DemoChipItem[] =>
      items.filter((item: DemoChipItem): boolean => item.label !== label),
    );
  }

  public reset(): void {
    this.chips.set(INITIAL_CHIPS);
  }
}
