import { ChangeDetectionStrategy, Component, WritableSignal, inject, signal } from '@angular/core';
import {
  BadgeComponent,
  ButtonComponent,
  ButtonToggleComponent,
  InputComponent,
  SelectComponent,
  SelectOption,
  SnackbarRef,
  SnackbarService,
  SnackbarVariant,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-snackbar-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonComponent,
    ButtonToggleComponent,
    InputComponent,
    SelectComponent,
  ],
  templateUrl: './snackbar-demo.component.html',
  styleUrl: './snackbar-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SnackbarDemoComponent {
  private readonly snackbar: SnackbarService = inject(SnackbarService);

  public readonly message: WritableSignal<string> = signal<string>('Modifications enregistrées.');
  public readonly actionLabel: WritableSignal<string> = signal<string>('Annuler');
  public readonly variant: WritableSignal<SnackbarVariant> = signal<SnackbarVariant>('success');
  public readonly duration: WritableSignal<string> = signal<string>('3500');
  public readonly lastLog: WritableSignal<string> = signal<string>('Aucune notification');

  public readonly variantOptions: readonly SelectOption<string>[] = [
    { value: 'default', label: 'default' },
    { value: 'success', label: 'success' },
    { value: 'warning', label: 'warning' },
    { value: 'danger', label: 'danger' },
  ];

  public readonly durationOptions: readonly SelectOption<string>[] = [
    { value: '0', label: 'Manuelle (0 ms)' },
    { value: '2000', label: '2 secondes' },
    { value: '3500', label: '3,5 secondes' },
    { value: '6000', label: '6 secondes' },
  ];

  public onVariantChange(next: string): void {
    if (next === 'default' || next === 'success' || next === 'warning' || next === 'danger') {
      this.variant.set(next);
    }
  }

  public notify(): void {
    const ref: SnackbarRef = this.snackbar.open(this.message(), this.actionLabel(), {
      variant: this.variant(),
      duration: Number(this.duration()),
    });
    this.lastLog.set(`Affichée (${this.variant()})`);
    ref.onAction().subscribe((): void => {
      this.lastLog.set(`Action « ${this.actionLabel() || 'OK'} » cliquée`);
    });
    ref.afterDismissed().subscribe((): void => {
      if (this.lastLog().startsWith('Affichée')) {
        this.lastLog.set('Fermée');
      }
    });
  }

  public dismiss(): void {
    this.snackbar.dismiss();
  }
}
