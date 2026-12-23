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
  ButtonComponent,
  InputComponent,
  ModalComponent,
  OverlayDialogRef,
  OverlayService,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-modal-demo',
  standalone: true,
  imports: [ButtonComponent, InputComponent, ModalComponent],
  templateUrl: './modal-demo.component.html',
  styleUrl: './modal-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalDemoComponent {
  private readonly overlay: OverlayService = inject(OverlayService);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly dialogRef: WritableSignal<OverlayDialogRef<string> | null> =
    signal<OverlayDialogRef<string> | null>(null);

  public readonly lastStatus: WritableSignal<string> = signal<string>('');

  public open(template: TemplateRef<unknown>): void {
    const ref: OverlayDialogRef<string> = this.overlay.openTemplate<string>(template, this.vcr, {
      closeOnBackdrop: true,
      closeOnEscape: true,
    });
    this.dialogRef.set(ref);
    ref.afterClosed().subscribe((result) => {
      this.lastStatus.set(result ?? 'Fermée (Escape ou backdrop)');
      this.dialogRef.set(null);
    });
  }

  public close(result: string): void {
    this.dialogRef()?.close(result);
  }
}
