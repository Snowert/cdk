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
  InputComponent,
  ModalComponent,
  ModalSize,
  OverlayDialogRef,
  OverlayService,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-modal-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonComponent,
    ButtonToggleComponent,
    InputComponent,
    ModalComponent,
    SlideToggleComponent,
  ],
  templateUrl: './modal-demo.component.html',
  styleUrl: './modal-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalDemoComponent {
  private readonly overlay: OverlayService = inject(OverlayService);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly dialogRef: WritableSignal<OverlayDialogRef<string> | null> =
    signal<OverlayDialogRef<string> | null>(null);

  public readonly size: WritableSignal<ModalSize> = signal<ModalSize>('md');
  public readonly title: WritableSignal<string> = signal<string>('Confirmer la publication');
  public readonly description: WritableSignal<string> = signal<string>(
    'La nouvelle version sera visible par tous les utilisateurs.',
  );
  public readonly showCloseButton: WritableSignal<boolean> = signal<boolean>(true);
  public readonly disableClose: WritableSignal<boolean> = signal<boolean>(false);
  public readonly lastStatus: WritableSignal<string> = signal<string>('Aucune fermeture');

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
      closeOnBackdrop: !this.disableClose(),
      closeOnEscape: !this.disableClose(),
      disableClose: this.disableClose(),
    });
    this.dialogRef.set(ref);
    ref.afterClosed().subscribe((result: string | undefined): void => {
      this.lastStatus.set(result ?? 'Fermée (Escape ou backdrop)');
      this.dialogRef.set(null);
    });
  }

  public close(result: string): void {
    this.dialogRef()?.close(result);
  }
}
