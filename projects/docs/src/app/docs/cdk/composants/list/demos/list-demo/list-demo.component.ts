import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  ListComponent,
  ListItemComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

interface DemoListEntry {
  readonly key: string;
  readonly label: string;
  readonly description: string;
  readonly isLast?: boolean;
}

@Component({
  selector: 'docs-list-demo',
  standalone: true,
  imports: [BadgeComponent, ListComponent, ListItemComponent, SlideToggleComponent],
  templateUrl: './list-demo.component.html',
  styleUrl: './list-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListDemoComponent {
  public readonly dense: WritableSignal<boolean> = signal<boolean>(false);
  public readonly divided: WritableSignal<boolean> = signal<boolean>(true);
  public readonly disableLast: WritableSignal<boolean> = signal<boolean>(true);
  public readonly selectedKey: WritableSignal<string> = signal<string>('overview');

  public readonly entries: readonly DemoListEntry[] = [
    { key: 'overview', label: 'Vue d’ensemble', description: 'Indicateurs clés et santé globale' },
    { key: 'security', label: 'Sécurité', description: 'Clés API, certificats et audits' },
    { key: 'billing', label: 'Facturation', description: 'Quotas mensuels et factures' },
    { key: 'archive', label: 'Archive', description: 'Ressources en lecture seule', isLast: true },
  ];

  public select(key: string): void {
    this.selectedKey.set(key);
  }
}
