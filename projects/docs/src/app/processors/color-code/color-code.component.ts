import { ChangeDetectionStrategy, Component, InputSignal, input } from '@angular/core';

@Component({
  selector: 'docs-color-code',
  standalone: true,
  templateUrl: './color-code.component.html',
  styleUrl: './color-code.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.docs-color-code--active]': 'color().length > 0',
  },
})
export class ColorCodeComponent {
  public readonly color: InputSignal<string> = input<string>('');
}
