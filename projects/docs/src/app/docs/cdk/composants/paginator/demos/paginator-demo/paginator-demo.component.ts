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
  PageEvent,
  PaginatorComponent,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-paginator-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonToggleComponent, PaginatorComponent, SlideToggleComponent],
  templateUrl: './paginator-demo.component.html',
  styleUrl: './paginator-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginatorDemoComponent {
  public readonly length: WritableSignal<number> = signal<number>(120);
  public readonly pageIndex: WritableSignal<number> = signal<number>(0);
  public readonly pageSize: WritableSignal<number> = signal<number>(10);
  public readonly showFirstLastButtons: WritableSignal<boolean> = signal<boolean>(true);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly lengthOptions: readonly SelectOption<string>[] = [
    { value: '25', label: '25 éléments' },
    { value: '120', label: '120 éléments' },
    { value: '1000', label: '1 000 éléments' },
  ];

  public readonly rangeLabel: Signal<string> = computed<string>((): string => {
    const start: number = this.pageIndex() * this.pageSize() + 1;
    const end: number = Math.min(this.length(), start + this.pageSize() - 1);
    return `${start}–${end} sur ${this.length()}`;
  });

  public onLengthChange(next: string): void {
    this.length.set(Number(next) || 120);
    this.pageIndex.set(0);
  }

  public onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }
}
