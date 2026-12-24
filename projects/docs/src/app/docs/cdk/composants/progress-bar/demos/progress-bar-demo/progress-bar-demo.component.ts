import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  ButtonToggleComponent,
  ProgressBarComponent,
  ProgressMode,
  ProgressVariant,
  SelectOption,
  SliderComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-progress-bar-demo',
  standalone: true,
  imports: [ButtonToggleComponent, ProgressBarComponent, SliderComponent],
  templateUrl: './progress-bar-demo.component.html',
  styleUrl: './progress-bar-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBarDemoComponent {
  public readonly mode: WritableSignal<ProgressMode> = signal<ProgressMode>('determinate');
  public readonly variant: WritableSignal<ProgressVariant> = signal<ProgressVariant>('primary');
  public readonly value: WritableSignal<number> = signal<number>(62);
  public readonly bufferValue: WritableSignal<number> = signal<number>(84);

  public readonly modeOptions: readonly SelectOption<string>[] = [
    { value: 'determinate', label: 'Determinate' },
    { value: 'buffer', label: 'Buffer' },
    { value: 'indeterminate', label: 'Indeterminate' },
  ];

  public readonly variantOptions: readonly SelectOption<string>[] = [
    { value: 'primary', label: 'Primary' },
    { value: 'success', label: 'Success' },
    { value: 'warning', label: 'Warning' },
    { value: 'danger', label: 'Danger' },
  ];

  public onModeChange(next: string): void {
    if (next === 'determinate' || next === 'buffer' || next === 'indeterminate') {
      this.mode.set(next);
    }
  }

  public onVariantChange(next: string): void {
    if (next === 'primary' || next === 'success' || next === 'warning' || next === 'danger') {
      this.variant.set(next);
    }
  }
}
