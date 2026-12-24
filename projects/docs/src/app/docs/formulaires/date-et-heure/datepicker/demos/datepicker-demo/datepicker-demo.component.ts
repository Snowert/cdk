import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ButtonToggleComponent,
  DatepickerComponent,
  DatepickerMode,
  InputComponent,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-datepicker-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonToggleComponent,
    DatepickerComponent,
    InputComponent,
    SlideToggleComponent,
  ],
  templateUrl: './datepicker-demo.component.html',
  styleUrl: './datepicker-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatepickerDemoComponent {
  public readonly mode: WritableSignal<DatepickerMode> = signal<DatepickerMode>('date');
  public readonly selectedDate: WritableSignal<string> = signal<string>('2026-12-24');
  public readonly minDate: WritableSignal<string> = signal<string>('2026-12-01');
  public readonly maxDate: WritableSignal<string> = signal<string>('2027-01-31');
  public readonly clearable: WritableSignal<boolean> = signal<boolean>(true);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly modeOptions: readonly SelectOption<string>[] = [
    { value: 'date', label: 'Date' },
    { value: 'range', label: 'Plage' },
  ];

  public onModeChange(next: string): void {
    switch (next) {
      case 'date':
        this.mode.set('date');
        this.selectedDate.set('2026-12-24');
        break;
      case 'range':
        this.mode.set('range');
        this.selectedDate.set('2026-12-18 / 2026-12-24');
        break;
      default:
        break;
    }
  }
}
