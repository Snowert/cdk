import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import type { IconName } from '@fortawesome/fontawesome-svg-core';
import {
  ButtonToggleComponent,
  IconComponent,
  IconSize,
  InputComponent,
  SelectComponent,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

const ICON_NAMES: Readonly<Record<string, IconName>> = {
  check: 'check',
  bell: 'bell',
  'circle-info': 'circle-info',
  'triangle-exclamation': 'triangle-exclamation',
  spinner: 'spinner',
  star: 'star',
  gear: 'gear',
  'magnifying-glass': 'magnifying-glass',
  plus: 'plus',
  trash: 'trash',
  heart: 'heart',
  user: 'user',
};

@Component({
  selector: 'docs-icon-demo',
  standalone: true,
  imports: [
    ButtonToggleComponent,
    IconComponent,
    InputComponent,
    SelectComponent,
    SlideToggleComponent,
  ],
  templateUrl: './icon-demo.component.html',
  styleUrl: './icon-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconDemoComponent {
  public readonly selectedIcon: WritableSignal<IconName> = signal<IconName>('star');
  public readonly size: WritableSignal<IconSize> = signal<IconSize>('lg');
  public readonly spin: WritableSignal<boolean> = signal<boolean>(false);
  public readonly label: WritableSignal<string> = signal<string>('Favori');

  public readonly iconOptions: readonly SelectOption<string>[] = Object.keys(ICON_NAMES).map(
    (name: string): SelectOption<string> => ({ value: name, label: name }),
  );

  public readonly sizeOptions: readonly SelectOption<string>[] = [
    { value: 'sm', label: 'SM' },
    { value: 'md', label: 'MD' },
    { value: 'lg', label: 'LG' },
    { value: 'xl', label: 'XL' },
  ];

  public iconNameFor(value: string): IconName {
    return ICON_NAMES[value] ?? 'star';
  }

  public onIconChange(value: string): void {
    this.selectedIcon.set(this.iconNameFor(value));
  }

  public onSizeChange(value: string): void {
    if (value === 'sm' || value === 'md' || value === 'lg' || value === 'xl') {
      this.size.set(value);
    }
  }
}
