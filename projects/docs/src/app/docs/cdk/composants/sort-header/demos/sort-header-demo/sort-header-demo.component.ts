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
  SlideToggleComponent,
  SortDirection,
  SortHeaderComponent,
  SortState,
} from '../../../../../../../../../core/src/public-api';

interface SortDemoRow {
  readonly name: string;
  readonly category: string;
  readonly version: number;
}

const SAMPLE_ROWS: readonly SortDemoRow[] = [
  { name: 'Table', category: 'Données', version: 2 },
  { name: 'Button', category: 'Action', version: 1 },
  { name: 'Modal', category: 'Overlay', version: 3 },
  { name: 'Input', category: 'Formulaire', version: 2 },
];

@Component({
  selector: 'docs-sort-header-demo',
  standalone: true,
  imports: [BadgeComponent, SlideToggleComponent, SortHeaderComponent],
  templateUrl: './sort-header-demo.component.html',
  styleUrl: './sort-header-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SortHeaderDemoComponent {
  public readonly activeColumn: WritableSignal<string> = signal<string>('name');
  public readonly direction: WritableSignal<SortDirection> = signal<SortDirection>('asc');
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly sortedRows: Signal<readonly SortDemoRow[]> = computed<readonly SortDemoRow[]>(
    (): readonly SortDemoRow[] => {
      const col: string = this.activeColumn();
      const dir: SortDirection = this.direction();
      if (!dir) {
        return SAMPLE_ROWS;
      }
      const factor: number = dir === 'asc' ? 1 : -1;
      return [...SAMPLE_ROWS].sort((a: SortDemoRow, b: SortDemoRow): number => {
        if (col === 'version') {
          return (a.version - b.version) * factor;
        }
        const av: string = col === 'category' ? a.category : a.name;
        const bv: string = col === 'category' ? b.category : b.name;
        return av.localeCompare(bv, 'fr') * factor;
      });
    },
  );

  public onSort(state: SortState): void {
    this.activeColumn.set(state.active);
    this.direction.set(state.direction);
  }
}
