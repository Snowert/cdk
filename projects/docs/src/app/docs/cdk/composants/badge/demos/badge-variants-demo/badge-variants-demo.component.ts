import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  InputComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-badge-variants-demo',
  standalone: true,
  imports: [BadgeComponent, InputComponent, SlideToggleComponent],
  templateUrl: './badge-variants-demo.component.html',
  styleUrl: './badge-variants-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeVariantsDemoComponent {
  public readonly label: WritableSignal<string> = signal<string>('Statut');
  public readonly showDot: WritableSignal<boolean> = signal<boolean>(true);
}
