import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  DatepickerComponent,
  InputComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-datepicker-demo',
  standalone: true,
  imports: [BadgeComponent, DatepickerComponent, InputComponent, SlideToggleComponent],
  templateUrl: './datepicker-demo.component.html',
  styleUrl: './datepicker-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatepickerDemoComponent {
  public readonly selectedDate: WritableSignal<string> = signal<string>('2026-12-24');
  public readonly minDate: WritableSignal<string> = signal<string>('2026-12-01');
  public readonly maxDate: WritableSignal<string> = signal<string>('2027-01-31');
  public readonly clearable: WritableSignal<boolean> = signal<boolean>(true);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
}
