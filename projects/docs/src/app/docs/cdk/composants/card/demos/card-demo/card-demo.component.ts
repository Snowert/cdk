import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BadgeComponent, ButtonComponent, CardComponent } from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-card-demo',
  standalone: true,
  imports: [CardComponent, BadgeComponent, ButtonComponent],
  templateUrl: './card-demo.component.html',
  styleUrl: './card-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardDemoComponent { }
