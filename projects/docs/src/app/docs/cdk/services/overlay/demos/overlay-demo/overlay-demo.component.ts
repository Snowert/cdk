import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewContainerRef,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import {
  BadgeComponent,
  ButtonComponent,
  ModalComponent,
  OverlayDialogRef,
  OverlayService,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-overlay-demo',
  standalone: true,
  imports: [ButtonComponent, BadgeComponent, ModalComponent],
  templateUrl: './overlay-demo.component.html',
  styleUrl: './overlay-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverlayDemoComponent {
  private readonly overlay: OverlayService = inject(OverlayService);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly dialogRef: WritableSignal<OverlayDialogRef<string> | null> =
    signal<OverlayDialogRef<string> | null>(null);

  public readonly closeOnBackdrop: WritableSignal<boolean> = signal<boolean>(true);
  public readonly closeOnEscape: WritableSignal<boolean> = signal<boolean>(true);
  public readonly status: WritableSignal<string> = signal<string>('');

  public toggleBackdrop(event: Event): void {
    const inputEl: HTMLInputElement = event.target as HTMLInputElement;
    this.closeOnBackdrop.set(inputEl.checked);
  }

  public toggleEscape(event: Event): void {
    const inputEl: HTMLInputElement = event.target as HTMLInputElement;
    this.closeOnEscape.set(inputEl.checked);
  }

  public open(template: TemplateRef<unknown>): void {
    const ref: OverlayDialogRef<string> = this.overlay.openTemplate<string>(template, this.vcr, {
      closeOnBackdrop: this.closeOnBackdrop(),
      closeOnEscape: this.closeOnEscape(),
    });
    this.dialogRef.set(ref);
    ref.afterClosed().subscribe((result) => {
      this.status.set(result ?? 'Backdrop / Escape');
      this.dialogRef.set(null);
    });
  }

  public close(result: string): void {
    this.dialogRef()?.close(result);
  }
}
