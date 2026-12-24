import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  ButtonToggleComponent,
  GridGap,
  GridListComponent,
  GridTileComponent,
  SelectOption,
  SlideToggleComponent,
  SliderComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-grid-list-demo',
  standalone: true,
  imports: [
    ButtonToggleComponent,
    GridListComponent,
    GridTileComponent,
    SlideToggleComponent,
    SliderComponent,
  ],
  templateUrl: './grid-list-demo.component.html',
  styleUrl: './grid-list-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GridListDemoComponent {
  public readonly cols: WritableSignal<number> = signal<number>(3);
  public readonly gap: WritableSignal<GridGap> = signal<GridGap>('md');
  public readonly firstColspan: WritableSignal<number> = signal<number>(2);
  public readonly responsive: WritableSignal<boolean> = signal<boolean>(false);
  public readonly minTileWidth: WritableSignal<number> = signal<number>(220);

  public readonly gapOptions: readonly SelectOption<string>[] = [
    { value: 'sm', label: 'SM' },
    { value: 'md', label: 'MD' },
    { value: 'lg', label: 'LG' },
  ];

  public readonly colspanOptions: readonly SelectOption<string>[] = [
    { value: '1', label: '1 col.' },
    { value: '2', label: '2 col.' },
  ];

  public onGapChange(next: string): void {
    if (next === 'sm' || next === 'md' || next === 'lg') {
      this.gap.set(next);
    }
  }

  public onColspanChange(next: string): void {
    this.firstColspan.set(next === '2' ? 2 : 1);
  }
}
