import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  ButtonComponent,
  ButtonToggleComponent,
  InputComponent,
  SelectOption,
  SlideToggleComponent,
  SliderComponent,
  TooltipDirective,
  TooltipPosition,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-tooltip-demo',
  standalone: true,
  imports: [
    ButtonComponent,
    ButtonToggleComponent,
    InputComponent,
    SlideToggleComponent,
    SliderComponent,
    TooltipDirective,
  ],
  templateUrl: './tooltip-demo.component.html',
  styleUrl: './tooltip-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipDemoComponent {
  public readonly text: WritableSignal<string> = signal<string>('Action rapide configurable');
  public readonly position: WritableSignal<TooltipPosition> = signal<TooltipPosition>('top');
  public readonly delay: WritableSignal<number> = signal<number>(150);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly positionOptions: readonly SelectOption<string>[] = [
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
  ];

  public onPositionChange(next: string): void {
    if (next === 'top' || next === 'bottom' || next === 'left' || next === 'right') {
      this.position.set(next);
    }
  }
}
