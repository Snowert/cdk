import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ButtonToggleComponent,
  RadioComponent,
  RadioOrientation,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-radio-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonToggleComponent, RadioComponent, SlideToggleComponent],
  templateUrl: './radio-demo.component.html',
  styleUrl: './radio-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioDemoComponent {
  public readonly environment: WritableSignal<string> = signal<string>('staging');
  public readonly orientation: WritableSignal<RadioOrientation> = signal<RadioOrientation>('vertical');
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
  public readonly readonly: WritableSignal<boolean> = signal<boolean>(false);

  public readonly orientationOptions: readonly SelectOption<string>[] = [
    { value: 'vertical', label: 'Vertical' },
    { value: 'horizontal', label: 'Horizontal' },
  ];

  public readonly options: readonly SelectOption<string>[] = [
    { value: 'dev', label: 'Développement' },
    { value: 'staging', label: 'Préproduction' },
    { value: 'prod', label: 'Production (verrouillée)', disabled: true },
  ];

  public onOrientationChange(next: string): void {
    this.orientation.set(next === 'horizontal' ? 'horizontal' : 'vertical');
  }
}
