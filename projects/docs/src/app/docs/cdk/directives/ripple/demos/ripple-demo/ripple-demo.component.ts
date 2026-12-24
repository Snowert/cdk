import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import { RippleDirective, SlideToggleComponent } from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-ripple-demo',
  standalone: true,
  imports: [RippleDirective, SlideToggleComponent],
  templateUrl: './ripple-demo.component.html',
  styleUrl: './ripple-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RippleDemoComponent {
  public readonly centered: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
}
