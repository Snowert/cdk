import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ButtonToggleComponent,
  SelectOption,
  SlideToggleComponent,
  TimepickerComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-timepicker-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonToggleComponent, SlideToggleComponent, TimepickerComponent],
  templateUrl: './timepicker-demo.component.html',
  styleUrl: './timepicker-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimepickerDemoComponent {
  public readonly startTime: WritableSignal<string> = signal<string>('14:30');
  public readonly stepMinutes: WritableSignal<number> = signal<number>(15);
  public readonly clearable: WritableSignal<boolean> = signal<boolean>(true);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly stepOptions: readonly SelectOption<string>[] = [
    { value: '5', label: '5 min' },
    { value: '15', label: '15 min' },
    { value: '30', label: '30 min' },
    { value: '60', label: '60 min' },
  ];

  public onStepChange(next: string): void {
    this.stepMinutes.set(Number(next) || 15);
  }
}
