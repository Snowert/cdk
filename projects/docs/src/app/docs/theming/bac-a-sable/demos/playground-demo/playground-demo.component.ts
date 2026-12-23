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
  CardComponent,
  InputComponent,
  ModalComponent,
  OverlayDialogRef,
  OverlayService,
} from '../../../../../../../../core/src/public-api';
import { ThemeStateService } from '../../../../../theme-state.service';

@Component({
  selector: 'docs-playground-demo',
  standalone: true,
  imports: [ButtonComponent, BadgeComponent, CardComponent, InputComponent, ModalComponent],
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

  public readonly activeMetrics: Signal<string> = computed<string>((): string =>
    this.themeState.theme() === 'organique'
      ? '44px · radius 12px · DM Sans'
      : '34px · radius 6px · IBM Plex Sans',
  );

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

  public openModal(template: TemplateRef<unknown>): void {
    const ref: OverlayDialogRef<string> = this.overlay.openTemplate<string>(template, this.vcr, {
      closeOnBackdrop: true,
      closeOnEscape: true,
    });
    this.dialogRef.set(ref);
    ref.afterClosed().subscribe((result) => {
      this.lastModalResult.set(result ?? 'Fermée (Escape / backdrop)');
      this.dialogRef.set(null);
    });
  }

  public closeModal(result: string): void {
    this.dialogRef()?.close(result);
  }
}
