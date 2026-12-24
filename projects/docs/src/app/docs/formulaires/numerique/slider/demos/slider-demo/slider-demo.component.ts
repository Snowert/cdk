import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  WritableSignal,
  computed,
  signal,
} from '@angular/core';
import {
  BadgeComponent,
  BadgeVariant,
  ButtonToggleComponent,
  SelectOption,
  SlideToggleComponent,
  SliderComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-slider-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonToggleComponent, SlideToggleComponent, SliderComponent],
  templateUrl: './slider-demo.component.html',
  styleUrl: './slider-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderDemoComponent {
  public readonly threshold: WritableSignal<number> = signal<number>(65);
  public readonly step: WritableSignal<number> = signal<number>(5);
  public readonly unit: WritableSignal<string> = signal<string>('%');
  public readonly showValue: WritableSignal<boolean> = signal<boolean>(true);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly stepOptions: readonly SelectOption<string>[] = [
    { value: '1', label: '1' },
    { value: '5', label: '5' },
    { value: '10', label: '10' },
  ];

  public readonly unitOptions: readonly SelectOption<string>[] = [
    { value: '%', label: '%' },
    { value: 'ms', label: 'ms' },
    { value: 'px', label: 'px' },
  ];

  public readonly statusVariant: Signal<BadgeVariant> = computed<BadgeVariant>((): BadgeVariant => {
    const val: number = this.threshold();
    if (val >= 85) {
      return 'danger';
    }
    if (val >= 65) {
      return 'warning';
    }
    return 'success';
  });

  public readonly statusLabel: Signal<string> = computed<string>((): string => {
    const val: number = this.threshold();
    if (val >= 85) {
      return 'Critique';
    }
    if (val >= 65) {
      return 'Élevé';
    }
    return 'Nominal';
  });

  public onStepChange(next: string): void {
    this.step.set(Number(next) || 5);
  }
}
