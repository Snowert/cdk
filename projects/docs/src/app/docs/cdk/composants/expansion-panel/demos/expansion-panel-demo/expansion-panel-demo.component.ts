import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  AccordionComponent,
  BadgeComponent,
  ExpansionPanelComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-expansion-panel-demo',
  standalone: true,
  imports: [AccordionComponent, BadgeComponent, ExpansionPanelComponent, SlideToggleComponent],
  templateUrl: './expansion-panel-demo.component.html',
  styleUrl: './expansion-panel-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpansionPanelDemoComponent {
  public readonly multi: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disableLast: WritableSignal<boolean> = signal<boolean>(false);
  public readonly lastEvent: WritableSignal<string> = signal<string>('Aucun événement');

  public logEvent(eventLabel: string): void {
    this.lastEvent.set(eventLabel);
  }
}
