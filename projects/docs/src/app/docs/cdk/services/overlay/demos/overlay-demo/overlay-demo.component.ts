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
  ButtonToggleComponent,
  ModalComponent,
  ModalSize,
  OverlayDialogRef,
  OverlayService,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-overlay-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonComponent, ButtonToggleComponent, ModalComponent, SlideToggleComponent],
  templateUrl: './overlay-demo.component.html',
  styleUrl: './overlay-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverlayDemoComponent {
  private readonly overlay: OverlayService = inject(OverlayService);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly dialogRef: WritableSignal<OverlayDialogRef<string> | null> =
    signal<OverlayDialogRef<string> | null>(null);

  public readonly size: WritableSignal<ModalSize> = signal<ModalSize>('md');
  public readonly closeOnBackdrop: WritableSignal<boolean> = signal<boolean>(true);
  public readonly closeOnEscape: WritableSignal<boolean> = signal<boolean>(true);
  public readonly disableClose: WritableSignal<boolean> = signal<boolean>(false);
  public readonly restoreFocus: WritableSignal<boolean> = signal<boolean>(true);
  public readonly status: WritableSignal<string> = signal<string>('Prêt');
  public readonly openCount: WritableSignal<number> = signal<number>(0);

  public readonly sizeOptions: readonly SelectOption<string>[] = [
    { value: 'sm', label: 'SM' },
    { value: 'md', label: 'MD' },
    { value: 'lg', label: 'LG' },
  ];

  public onSizeChange(next: string): void {
    if (next === 'sm' || next === 'md' || next === 'lg') {
      this.size.set(next);
    }
  }

  public open(template: TemplateRef<unknown>): void {
    const ref: OverlayDialogRef<string> = this.overlay.openTemplate<string>(template, this.vcr, {
      size: this.size(),
      closeOnBackdrop: this.closeOnBackdrop(),
      closeOnEscape: this.closeOnEscape(),
      disableClose: this.disableClose(),
      restoreFocus: this.restoreFocus(),
    });
    this.dialogRef.set(ref);
    this.openCount.set(this.overlay.openDialogs.length);
    ref.afterClosed().subscribe((result: string | undefined): void => {
      this.status.set(result ?? 'Fermée (backdrop / Escape)');
      this.openCount.set(this.overlay.openDialogs.length);
      this.dialogRef.set(null);
    });
  }

  public close(result: string): void {
    this.dialogRef()?.close(result);
  }

  public closeAll(): void {
    this.overlay.closeAll();
    this.openCount.set(this.overlay.openDialogs.length);
  }
}
