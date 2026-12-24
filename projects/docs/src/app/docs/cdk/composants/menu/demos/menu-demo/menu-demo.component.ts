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
  ButtonComponent,
  MenuComponent,
  MenuItem,
  MenuTriggerDirective,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-menu-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonComponent, MenuComponent, MenuTriggerDirective, SlideToggleComponent],
  templateUrl: './menu-demo.component.html',
  styleUrl: './menu-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuDemoComponent {
  public readonly lastAction: WritableSignal<string> = signal<string>('Aucune action');
  public readonly disableArchive: WritableSignal<boolean> = signal<boolean>(true);

  public readonly items: Signal<readonly MenuItem[]> = computed<readonly MenuItem[]>(
    (): readonly MenuItem[] => [
      { key: 'edit', label: 'Modifier' },
      { key: 'duplicate', label: 'Dupliquer' },
      { key: 'archive', label: 'Archiver', disabled: this.disableArchive() },
      { key: 'delete', label: 'Supprimer', danger: true, dividerBefore: true },
    ],
  );

  public onSelect(item: MenuItem): void {
    this.lastAction.set(item.label);
  }
}
