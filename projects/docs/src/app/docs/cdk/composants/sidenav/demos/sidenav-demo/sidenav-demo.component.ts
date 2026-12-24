import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  ButtonComponent,
  ButtonToggleComponent,
  SelectOption,
  SidenavComponent,
  SidenavMode,
  SidenavPosition,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-sidenav-demo',
  standalone: true,
  imports: [ButtonComponent, ButtonToggleComponent, SidenavComponent, SlideToggleComponent],
  templateUrl: './sidenav-demo.component.html',
  styleUrl: './sidenav-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidenavDemoComponent {
  public readonly opened: WritableSignal<boolean> = signal<boolean>(true);
  public readonly mode: WritableSignal<SidenavMode> = signal<SidenavMode>('side');
  public readonly position: WritableSignal<SidenavPosition> = signal<SidenavPosition>('start');

  public readonly modeOptions: readonly SelectOption<string>[] = [
    { value: 'side', label: 'Side' },
    { value: 'over', label: 'Over' },
  ];

  public readonly positionOptions: readonly SelectOption<string>[] = [
    { value: 'start', label: 'Start' },
    { value: 'end', label: 'End' },
  ];

  public onModeChange(next: string): void {
    this.mode.set(next === 'over' ? 'over' : 'side');
  }

  public onPositionChange(next: string): void {
    this.position.set(next === 'end' ? 'end' : 'start');
  }

  public toggle(): void {
    this.opened.update((current: boolean): boolean => !current);
  }
}
