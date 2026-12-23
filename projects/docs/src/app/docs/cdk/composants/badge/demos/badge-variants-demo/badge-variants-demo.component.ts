import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BadgeComponent } from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-badge-variants-demo',
  standalone: true,
  imports: [BadgeComponent],
  templateUrl: './badge-variants-demo.component.html',
  styleUrl: './badge-variants-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeVariantsDemoComponent { }
