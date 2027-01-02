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
  DashIfNullPipe,
  OtpInputComponent,
  OtpMode,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-otp-input-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonToggleComponent,
    DashIfNullPipe,
    OtpInputComponent,
    SlideToggleComponent,
  ],
  templateUrl: './otp-input-demo.component.html',
  styleUrl: './otp-input-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OtpInputDemoComponent {
  public readonly code: WritableSignal<string> = signal<string>('');
  public readonly displayCode: Signal<string | null> = computed<string | null>((): string | null =>
    this.code().length > 0 ? this.code() : null,
  );
  public readonly mode: WritableSignal<OtpMode> = signal<OtpMode>('numeric');
  public readonly masked: WritableSignal<boolean> = signal<boolean>(false);
  public readonly readonly: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly modeOptions: readonly SelectOption<string>[] = [
    { value: 'numeric', label: 'Numérique' },
    { value: 'alphanumeric', label: 'Alphanumérique' },
  ];

  public onModeChange(next: string): void {
    if (next === 'numeric' || next === 'alphanumeric') {
      this.mode.set(next);
      this.code.set('');
    }
  }
}
