import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ChipInputComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-chip-input-demo',
  standalone: true,
  imports: [BadgeComponent, ChipInputComponent, SlideToggleComponent],
  templateUrl: './chip-input-demo.component.html',
  styleUrl: './chip-input-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipInputDemoComponent {
  public readonly tags: WritableSignal<readonly string[]> = signal<readonly string[]>(['Marée']);
  public readonly readonly: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  public readonly suggestions: readonly string[] = [
    'Marée haute',
    'Météo côtière',
    'Énergie marine',
    'Cœur de réseau',
    'Sécurité',
    'Été 2026',
  ];
}
