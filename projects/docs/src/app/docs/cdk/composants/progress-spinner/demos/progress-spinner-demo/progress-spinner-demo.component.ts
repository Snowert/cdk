import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  ButtonToggleComponent,
  ProgressSpinnerComponent,
  ProgressVariant,
  SelectOption,
  SliderComponent,
  SpinnerMode,
  SpinnerSize,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-progress-spinner-demo',
  standalone: true,
  imports: [ButtonToggleComponent, ProgressSpinnerComponent, SliderComponent],
  templateUrl: './progress-spinner-demo.component.html',
  styleUrl: './progress-spinner-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressSpinnerDemoComponent {
  public readonly mode: WritableSignal<SpinnerMode> = signal<SpinnerMode>('determinate');
  public readonly size: WritableSignal<SpinnerSize> = signal<SpinnerSize>('lg');
  public readonly variant: WritableSignal<ProgressVariant> = signal<ProgressVariant>('primary');
  public readonly value: WritableSignal<number> = signal<number>(70);

  public readonly modeOptions: readonly SelectOption<string>[] = [
    { value: 'determinate', label: 'Determinate' },
    { value: 'indeterminate', label: 'Indeterminate' },
  ];

  public readonly sizeOptions: readonly SelectOption<string>[] = [
    { value: 'sm', label: 'SM' },
    { value: 'md', label: 'MD' },
    { value: 'lg', label: 'LG' },
  ];

  public readonly variantOptions: readonly SelectOption<string>[] = [
    { value: 'primary', label: 'Primary' },
    { value: 'success', label: 'Success' },
    { value: 'warning', label: 'Warning' },
    { value: 'danger', label: 'Danger' },
  ];

  public onModeChange(next: string): void {
    this.mode.set(next === 'indeterminate' ? 'indeterminate' : 'determinate');
  }

  public onSizeChange(next: string): void {
    if (next === 'sm' || next === 'md' || next === 'lg') {
      this.size.set(next);
    }
  }

  public onVariantChange(next: string): void {
    if (next === 'primary' || next === 'success' || next === 'warning' || next === 'danger') {
      this.variant.set(next);
    }
  }
}
