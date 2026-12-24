import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  ModelSignal,
  Signal,
  computed,
  contentChildren,
  input,
  model,
  viewChildren,
} from '@angular/core';
import { TabComponent } from './tab';

type TabStep = 1 | -1;

/**
 * Groupe d'onglets accessible (`role="tablist"`, `role="tab"`, `role="tabpanel"`).
 *
 * Prend en charge la navigation clavier (`ArrowLeft`, `ArrowRight`, `Home`, `End`)
 * en ignorant automatiquement les onglets désactivés.
 *
 * @example
 * ```html
 * <cdk-tabs [(selectedIndex)]="activeTab" ariaLabel="Sections">
 *   <cdk-tab label="Général">Contenu général</cdk-tab>
 *   <cdk-tab label="Avancé" badge="2">Options avancées</cdk-tab>
 * </cdk-tabs>
 * ```
 */
@Component({
  selector: 'cdk-tabs',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsComponent {
  private readonly tabButtons: Signal<readonly ElementRef<HTMLButtonElement>[]> =
    viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');

  /** Collection des onglets projetés dans le conteneur. */
  public readonly tabs: Signal<readonly TabComponent[]> = contentChildren<TabComponent>(TabComponent);

  /** Index de l'onglet actif synchronisé de façon bidirectionnelle. */
  public readonly selectedIndex: ModelSignal<number> = model<number>(0);

  /** Libellé accessible de la barre d'onglets. */
  public readonly ariaLabel: InputSignal<string> = input<string>('Onglets');

  /** Index effectif borné aux onglets existants. */
  public readonly safeIndex: Signal<number> = computed<number>((): number => {
    const list: readonly TabComponent[] = this.tabs();
    if (list.length === 0) {
      return 0;
    }
    const idx: number = Math.min(list.length - 1, Math.max(0, this.selectedIndex()));
    return idx;
  });

  /** Onglet actuellement actif. */
  public readonly activeTab: Signal<TabComponent | undefined> = computed<TabComponent | undefined>(
    (): TabComponent | undefined => this.tabs()[this.safeIndex()],
  );

  /** Sélectionne un onglet par son index si celui-ci n'est pas désactivé. */
  public selectTab(index: number): void {
    const tab: TabComponent | undefined = this.tabs()[index];
    if (!tab || tab.disabled()) {
      return;
    }
    this.selectedIndex.set(index);
  }

  /** Gère la navigation clavier réglementaire dans le `tablist`. */
  public onKeydown(event: KeyboardEvent, currentIndex: number): void {
    const list: readonly TabComponent[] = this.tabs();
    if (list.length === 0) {
      return;
    }
    const nextIndex: number | null = this.resolveNextKeyIndex(event.key, list, currentIndex);
    if (nextIndex === null) {
      return;
    }
    event.preventDefault();
    this.selectedIndex.set(nextIndex);
    this.tabButtons()[nextIndex]?.nativeElement.focus();
  }

  private resolveNextKeyIndex(
    key: string,
    list: readonly TabComponent[],
    currentIndex: number,
  ): number | null {
    switch (key) {
      case 'ArrowRight':
        return this.findNextEnabled(list, currentIndex, 1);
      case 'ArrowLeft':
        return this.findNextEnabled(list, currentIndex, -1);
      case 'Home':
        return this.findNextEnabled(list, -1, 1);
      case 'End':
        return this.findNextEnabled(list, list.length, -1);
      default:
        return null;
    }
  }

  private findNextEnabled(
    list: readonly TabComponent[],
    start: number,
    step: TabStep,
  ): number {
    for (let offset: number = 1; offset <= list.length; offset++) {
      const candidate: number = (start + step * offset + list.length) % list.length;
      if (!list[candidate].disabled()) {
        return candidate;
      }
    }
    return this.safeIndex();
  }
}
