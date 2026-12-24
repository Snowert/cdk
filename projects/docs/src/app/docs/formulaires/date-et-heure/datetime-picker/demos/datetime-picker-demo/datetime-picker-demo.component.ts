import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  DatetimePickerComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-datetime-picker-demo',
  standalone: true,
  imports: [BadgeComponent, DatetimePickerComponent, SlideToggleComponent],
  templateUrl: './datetime-picker-demo.component.html',
  styleUrl: './datetime-picker-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatetimePickerDemoComponent {
  public readonly value: WritableSignal<string> = signal<string>('2026-12-24T14:30');
  public readonly showSeconds: WritableSignal<boolean> = signal<boolean>(false);
  public readonly clearable: WritableSignal<boolean> = signal<boolean>(true);
  public readonly readonly: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
}
