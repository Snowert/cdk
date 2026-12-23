import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-button-variants-demo',
  standalone: true,
  imports: [ButtonComponent],
  templateUrl: './button-variants-demo.component.html',
  styleUrl: './button-variants-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonVariantsDemoComponent { }
