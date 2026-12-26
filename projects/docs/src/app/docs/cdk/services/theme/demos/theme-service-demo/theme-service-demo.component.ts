import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  BadgeComponent,
  ButtonComponent,
  ButtonToggleComponent,
  SelectOption,
  SliderComponent,
  TimepickerComponent,
} from '../../../../../../../../../core/src/public-api';
import { ThemeStateService } from '../../../../../../theme-state.service';

@Component({
  selector: 'docs-theme-service-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonComponent,
    ButtonToggleComponent,
    SliderComponent,
    TimepickerComponent,
  ],
  templateUrl: './theme-service-demo.component.html',
  styleUrl: './theme-service-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeServiceDemoComponent {
  public readonly themeState: ThemeStateService = inject(ThemeStateService);

  public readonly strategyOptions: readonly SelectOption<string>[] = [
    { value: 'manual', label: 'Manuel' },
    { value: 'system', label: 'Système / OS' },
    { value: 'schedule', label: 'Horaire' },
  ];

  public readonly quickTimes: readonly string[] = ['06:30', '12:00', '19:15', '23:30'];

  public onStrategyChange(next: string): void {
    switch (next) {
      case 'manual':
        this.themeState.setStrategy('manual');
        break;
      case 'system':
        this.themeState.enableSystemMode();
        break;
      case 'schedule':
        this.themeState.enableScheduleMode();
        break;
      default:
        break;
    }
  }

  public onSimulatedMinutesChange(minutes: number): void {
    if (this.themeState.strategy() !== 'schedule') {
      this.themeState.enableScheduleMode();
    }
    this.themeState.setSimulatedTime(minutes);
  }

  public simulateTime(time: string): void {
    if (this.themeState.strategy() !== 'schedule') {
      this.themeState.enableScheduleMode();
    }
    this.themeState.setSimulatedTime(time);
  }
}
