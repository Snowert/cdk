import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  ButtonToggleComponent,
  DividerComponent,
  DividerOrientation,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-divider-demo',
  standalone: true,
  imports: [ButtonToggleComponent, DividerComponent, SlideToggleComponent],
  templateUrl: './divider-demo.component.html',
  styleUrl: './divider-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DividerDemoComponent {
  public readonly orientation: WritableSignal<DividerOrientation> = signal<DividerOrientation>('horizontal');
  public readonly inset: WritableSignal<boolean> = signal<boolean>(false);

  public readonly orientationOptions: readonly SelectOption<string>[] = [
    { value: 'horizontal', label: 'Horizontal' },
    { value: 'vertical', label: 'Vertical' },
  ];

  public onOrientationChange(value: string): void {
    this.orientation.set(value === 'vertical' ? 'vertical' : 'horizontal');
  }
}
