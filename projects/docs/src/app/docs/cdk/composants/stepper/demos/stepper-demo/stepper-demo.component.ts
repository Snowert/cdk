import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ButtonComponent,
  ButtonToggleComponent,
  SelectOption,
  SlideToggleComponent,
  StepComponent,
  StepperComponent,
  StepperOrientation,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-stepper-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonComponent,
    ButtonToggleComponent,
    SlideToggleComponent,
    StepComponent,
    StepperComponent,
  ],
  templateUrl: './stepper-demo.component.html',
  styleUrl: './stepper-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperDemoComponent {
  public readonly stepIndex: WritableSignal<number> = signal<number>(0);
  public readonly linear: WritableSignal<boolean> = signal<boolean>(true);
  public readonly orientation: WritableSignal<StepperOrientation> =
    signal<StepperOrientation>('horizontal');
  public readonly step1Done: WritableSignal<boolean> = signal<boolean>(false);
  public readonly step2Done: WritableSignal<boolean> = signal<boolean>(false);

  public readonly orientationOptions: readonly SelectOption<string>[] = [
    { value: 'horizontal', label: 'Horizontal' },
    { value: 'vertical', label: 'Vertical' },
  ];

  public onOrientationChange(next: string): void {
    this.orientation.set(next === 'vertical' ? 'vertical' : 'horizontal');
  }

  public previous(): void {
    this.stepIndex.update((i: number): number => Math.max(0, i - 1));
  }

  public next(): void {
    if (this.linear() && this.stepIndex() === 0 && !this.step1Done()) {
      return;
    }
    this.stepIndex.update((i: number): number => Math.min(2, i + 1));
  }

  public reset(): void {
    this.stepIndex.set(0);
    this.step1Done.set(false);
    this.step2Done.set(false);
  }
}
