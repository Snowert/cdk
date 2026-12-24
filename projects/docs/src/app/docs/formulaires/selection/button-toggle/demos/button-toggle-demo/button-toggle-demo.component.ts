import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ButtonToggleComponent,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-button-toggle-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonToggleComponent, SlideToggleComponent],
  templateUrl: './button-toggle-demo.component.html',
  styleUrl: './button-toggle-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonToggleDemoComponent {
  public readonly mode: WritableSignal<string> = signal<string>('comfortable');
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly options: readonly SelectOption<string>[] = [
    { value: 'compact', label: 'Compact' },
    { value: 'comfortable', label: 'Confort' },
    { value: 'spacious', label: 'Aéré' },
  ];
}
