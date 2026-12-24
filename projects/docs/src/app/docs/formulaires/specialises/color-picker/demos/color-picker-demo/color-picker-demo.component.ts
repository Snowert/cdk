import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ColorPickerComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-color-picker-demo',
  standalone: true,
  imports: [BadgeComponent, ColorPickerComponent, SlideToggleComponent],
  templateUrl: './color-picker-demo.component.html',
  styleUrl: './color-picker-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorPickerDemoComponent {
  public readonly color: WritableSignal<string> = signal<string>('#2563eb');
  public readonly allowCustom: WritableSignal<boolean> = signal<boolean>(true);
  public readonly readonly: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
}
