import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ButtonComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-button-variants-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonComponent, SlideToggleComponent],
  templateUrl: './button-variants-demo.component.html',
  styleUrl: './button-variants-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonVariantsDemoComponent {
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
  public readonly clicks: WritableSignal<number> = signal<number>(0);
  public readonly lastVariant: WritableSignal<string> = signal<string>('Aucune');

  public onAction(variant: string): void {
    this.clicks.update((count: number): number => count + 1);
    this.lastVariant.set(variant);
  }

  public reset(): void {
    this.clicks.set(0);
    this.lastVariant.set('Aucune');
  }
}
