import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  WritableSignal,
  computed,
  signal,
} from '@angular/core';
import {
  BadgeComponent,
  ButtonToggleComponent,
  DurationInputComponent,
  DurationUnit,
  SelectOption,
  SlideToggleComponent,
  formatIsoDuration,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-duration-input-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonToggleComponent, DurationInputComponent, SlideToggleComponent],
  templateUrl: './duration-input-demo.component.html',
  styleUrl: './duration-input-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DurationInputDemoComponent {
  public readonly seconds: WritableSignal<number> = signal<number>(5430);
  public readonly maxUnit: WritableSignal<DurationUnit> = signal<DurationUnit>('h');
  public readonly minUnit: WritableSignal<DurationUnit> = signal<DurationUnit>('s');
  public readonly showIsoHint: WritableSignal<boolean> = signal<boolean>(true);
  public readonly readonly: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly unitOptions: readonly SelectOption<string>[] = [
    { value: 'd', label: 'Jours (j)' },
    { value: 'h', label: 'Heures (h)' },
    { value: 'm', label: 'Minutes (min)' },
    { value: 's', label: 'Secondes (s)' },
  ];

  public readonly isoLabel: Signal<string> = computed<string>((): string =>
    formatIsoDuration(this.seconds()),
  );

  public onMaxUnitChange(next: string): void {
    switch (next) {
      case 'd':
        this.maxUnit.set('d');
        break;
      case 'h':
        this.maxUnit.set('h');
        break;
      case 'm':
        this.maxUnit.set('m');
        break;
      case 's':
        this.maxUnit.set('s');
        break;
      default:
        break;
    }
  }

  public onMinUnitChange(next: string): void {
    switch (next) {
      case 'd':
        this.minUnit.set('d');
        break;
      case 'h':
        this.minUnit.set('h');
        break;
      case 'm':
        this.minUnit.set('m');
        break;
      case 's':
        this.minUnit.set('s');
        break;
      default:
        break;
    }
  }
}
