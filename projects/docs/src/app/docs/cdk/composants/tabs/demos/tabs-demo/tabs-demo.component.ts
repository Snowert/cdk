import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  ButtonComponent,
  InputComponent,
  SlideToggleComponent,
  TabComponent,
  TabContentDirective,
  TabsComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-tabs-demo',
  standalone: true,
  imports: [ButtonComponent, InputComponent, SlideToggleComponent, TabComponent, TabContentDirective, TabsComponent],
  templateUrl: './tabs-demo.component.html',
  styleUrl: './tabs-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsDemoComponent {
  public readonly activeIndex: WritableSignal<number> = signal<number>(0);
  public readonly disableThird: WritableSignal<boolean> = signal<boolean>(false);
  public readonly alertBadge: WritableSignal<string> = signal<string>('3');

  public goToTab(index: number): void {
    this.activeIndex.set(index);
  }
}
