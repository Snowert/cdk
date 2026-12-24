import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  BooleanLabelPosition,
  ButtonToggleComponent,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-slide-toggle-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonToggleComponent, SlideToggleComponent],
  templateUrl: './slide-toggle-demo.component.html',
  styleUrl: './slide-toggle-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SlideToggleDemoComponent {
  public readonly alertsEnabled: WritableSignal<boolean> = signal<boolean>(true);
  public readonly maintenance: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
  public readonly labelPosition: WritableSignal<BooleanLabelPosition> =
    signal<BooleanLabelPosition>('after');

  public readonly positionOptions: readonly SelectOption<string>[] = [
    { value: 'after', label: 'Après' },
    { value: 'before', label: 'Avant' },
  ];

  public onPositionChange(next: string): void {
    this.labelPosition.set(next === 'before' ? 'before' : 'after');
  }
}
