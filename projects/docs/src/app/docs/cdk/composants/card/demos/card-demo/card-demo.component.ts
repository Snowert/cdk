import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  WritableSignal,
  computed,
  signal,
} from '@angular/core';
import type { IconName } from '@fortawesome/fontawesome-svg-core';
import {
  BadgeComponent,
  ButtonComponent,
  ButtonToggleComponent,
  CardComponent,
  InputComponent,
  SelectComponent,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

type HeaderMediaMode = 'none' | 'icon' | 'image' | 'slot';

const ICON_NAMES: Readonly<Record<string, IconName>> = {
  star: 'star',
  bell: 'bell',
  check: 'check',
  'circle-info': 'circle-info',
  gear: 'gear',
  user: 'user',
};

const DEMO_AVATAR_DATA_URI: string =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
      '<rect width="64" height="64" fill="#0f766e"/>' +
      '<circle cx="32" cy="24" r="11" fill="#f5f5f4"/>' +
      '<path d="M12 56c2-11 11-18 20-18s18 7 20 18" fill="#f5f5f4"/>' +
      '</svg>',
  );

@Component({
  selector: 'docs-card-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonComponent,
    ButtonToggleComponent,
    CardComponent,
    InputComponent,
    SelectComponent,
    SlideToggleComponent,
  ],
  templateUrl: './card-demo.component.html',
  styleUrl: './card-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardDemoComponent {
  public readonly title: WritableSignal<string> = signal<string>('Déploiement production');
  public readonly subtitle: WritableSignal<string> = signal<string>('Cluster eu-west · v2.4.0');
  public readonly elevated: WritableSignal<boolean> = signal<boolean>(true);
  public readonly mediaMode: WritableSignal<HeaderMediaMode> = signal<HeaderMediaMode>('icon');
  public readonly selectedIcon: WritableSignal<IconName> = signal<IconName>('star');
  public readonly showHeaderSlot: WritableSignal<boolean> = signal<boolean>(true);
  public readonly showFooterSlot: WritableSignal<boolean> = signal<boolean>(true);

  public readonly mediaModeOptions: readonly SelectOption<string>[] = [
    { value: 'none', label: 'Aucun' },
    { value: 'icon', label: 'Icône' },
    { value: 'image', label: 'Image' },
    { value: 'slot', label: 'Slot [cdkCardAvatar]' },
  ];

  public readonly iconOptions: readonly SelectOption<string>[] = Object.keys(ICON_NAMES).map(
    (name: string): SelectOption<string> => ({ value: name, label: name }),
  );

  public readonly activeHeaderIcon: Signal<IconName | undefined> = computed<IconName | undefined>(
    (): IconName | undefined => (this.mediaMode() === 'icon' ? this.selectedIcon() : undefined),
  );

  public readonly activeHeaderImage: Signal<string | undefined> = computed<string | undefined>(
    (): string | undefined => (this.mediaMode() === 'image' ? DEMO_AVATAR_DATA_URI : undefined),
  );

  public onMediaModeChange(next: string): void {
    if (next === 'none' || next === 'icon' || next === 'image' || next === 'slot') {
      this.mediaMode.set(next);
    }
  }

  public onIconChange(next: string): void {
    this.selectedIcon.set(ICON_NAMES[next] ?? 'star');
  }
}
