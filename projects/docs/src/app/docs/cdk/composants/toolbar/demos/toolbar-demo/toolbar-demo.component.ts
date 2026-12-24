import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ButtonComponent,
  ButtonToggleComponent,
  InputComponent,
  SelectOption,
  SlideToggleComponent,
  ToolbarComponent,
  ToolbarVariant,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-toolbar-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonComponent,
    ButtonToggleComponent,
    InputComponent,
    SlideToggleComponent,
    ToolbarComponent,
  ],
  templateUrl: './toolbar-demo.component.html',
  styleUrl: './toolbar-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToolbarDemoComponent {
  public readonly variant: WritableSignal<ToolbarVariant> = signal<ToolbarVariant>('surface');
  public readonly sticky: WritableSignal<boolean> = signal<boolean>(false);
  public readonly title: WritableSignal<string> = signal<string>('Workspace principal');

  public readonly variantOptions: readonly SelectOption<string>[] = [
    { value: 'surface', label: 'surface' },
    { value: 'subtle', label: 'subtle' },
    { value: 'primary', label: 'primary' },
  ];

  public onVariantChange(next: string): void {
    if (next === 'surface' || next === 'subtle' || next === 'primary') {
      this.variant.set(next);
    }
  }
}
