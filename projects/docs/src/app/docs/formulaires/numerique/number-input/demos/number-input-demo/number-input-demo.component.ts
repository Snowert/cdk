import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  NumberInputComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-number-input-demo',
  standalone: true,
  imports: [BadgeComponent, NumberInputComponent, SlideToggleComponent],
  templateUrl: './number-input-demo.component.html',
  styleUrl: './number-input-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NumberInputDemoComponent {
  public readonly quantity: WritableSignal<number> = signal<number>(4);
  public readonly price: WritableSignal<number> = signal<number>(19.5);
  public readonly showSteppers: WritableSignal<boolean> = signal<boolean>(true);
  public readonly readonly: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
}
