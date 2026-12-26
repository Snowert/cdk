import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  TemplateRef,
  ViewContainerRef,
  WritableSignal,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  BadgeComponent,
  ButtonComponent,
  ButtonToggleComponent,
  CardComponent,
  InputComponent,
  ModalComponent,
  OverlayDialogRef,
  OverlayService,
  SelectOption,
  SliderComponent,
  ThemeModeStrategy,
  TimepickerComponent,
} from '../../../../../../../../core/src/public-api';
import { ThemeStateService } from '../../../../../theme-state.service';

@Component({
  selector: 'docs-playground-demo',
  standalone: true,
  imports: [
    ButtonComponent,
    ButtonToggleComponent,
    BadgeComponent,
    CardComponent,
    InputComponent,
    ModalComponent,
    SliderComponent,
    TimepickerComponent,
  ],
  templateUrl: './playground-demo.component.html',
  styleUrl: './playground-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaygroundDemoComponent {
  public readonly themeState: ThemeStateService = inject(ThemeStateService);
  private readonly overlay: OverlayService = inject(OverlayService);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly dialogRef: WritableSignal<OverlayDialogRef<string> | null> =
    signal<OverlayDialogRef<string> | null>(null);

  public readonly lastModalResult: WritableSignal<string> = signal<string>('');

  public readonly strategyOptions: readonly SelectOption<string>[] = [
    { value: 'manual', label: 'Manuel' },
    { value: 'system', label: 'Système / OS' },
    { value: 'schedule', label: 'Horaire' },
  ];

  public readonly quickTimes: readonly string[] = ['06:30', '12:00', '18:45', '19:15', '23:30'];

  public readonly activeMetrics: Signal<string> = computed<string>((): string =>
    this.themeState.theme() === 'organique'
      ? '44px · radius 12px · DM Sans'
      : '34px · radius 6px · IBM Plex Sans',
  );

  public readonly strategyLabel: Signal<string> = computed<string>((): string => {
    switch (this.themeState.strategy()) {
      case 'system':
        return 'Automatique (système / OS)';
      case 'schedule':
        return 'Automatique (horaire)';
      case 'manual':
      default:
        return 'Manuel';
    }
  });

  public readonly swatches: readonly string[] = [
    '--cdk-bg-app',
    '--cdk-bg-surface',
    '--cdk-bg-surface-subtle',
    '--cdk-border-default',
    '--cdk-action-primary',
    '--cdk-status-success',
    '--cdk-status-warning',
    '--cdk-status-danger',
  ];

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

  public onDarkStartChange(value: string): void {
    this.themeState.setSchedule({ darkStart: value });
  }

  public onLightStartChange(value: string): void {
    this.themeState.setSchedule({ lightStart: value });
  }

  public onSimulatedMinutesChange(minutes: number): void {
    if (this.themeState.strategy() !== 'schedule') {
      this.themeState.enableScheduleMode();
    }
    this.themeState.setSimulatedTime(minutes);
  }

  public simulatePreset(time: string): void {
    if (this.themeState.strategy() !== 'schedule') {
      this.themeState.enableScheduleMode();
    }
    this.themeState.setSimulatedTime(time);
  }

  public openModal(template: TemplateRef<unknown>): void {
    const ref: OverlayDialogRef<string> = this.overlay.openTemplate<string>(template, this.vcr, {
      closeOnBackdrop: true,
      closeOnEscape: true,
    });
    this.dialogRef.set(ref);
    ref.afterClosed().subscribe((result: string | undefined): void => {
      this.lastModalResult.set(result ?? 'Fermée (Escape / backdrop)');
      this.dialogRef.set(null);
    });
  }

  public closeModal(result: string): void {
    this.dialogRef()?.close(result);
  }

  public isActiveStrategy(target: ThemeModeStrategy): boolean {
    return this.themeState.strategy() === target;
  }
}
