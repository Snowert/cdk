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
  BottomSheetComponent,
  BottomSheetRef,
  BottomSheetService,
  ButtonComponent,
  InputComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-bottom-sheet-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    BottomSheetComponent,
    ButtonComponent,
    InputComponent,
    SlideToggleComponent,
  ],
  templateUrl: './bottom-sheet-demo.component.html',
  styleUrl: './bottom-sheet-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomSheetDemoComponent {
  private readonly sheets: BottomSheetService = inject(BottomSheetService);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly sheetRef: WritableSignal<BottomSheetRef<string> | null> =
    signal<BottomSheetRef<string> | null>(null);

  public readonly title: WritableSignal<string> = signal<string>('Actions rapides');
  public readonly disableClose: WritableSignal<boolean> = signal<boolean>(false);
  public readonly lastChoice: WritableSignal<string> = signal<string>('Aucun choix');

  public open(template: TemplateRef<unknown>): void {
    const ref: BottomSheetRef<string> = this.sheets.openTemplate<string>(template, this.vcr, {
      disableClose: this.disableClose(),
    });
    this.sheetRef.set(ref);
    ref.afterClosed().subscribe((result: string | undefined): void => {
      this.lastChoice.set(result ?? 'Fermé (Escape / backdrop)');
      this.sheetRef.set(null);
    });
  }

  public close(choice: string): void {
    this.sheetRef()?.close(choice);
  }
}
