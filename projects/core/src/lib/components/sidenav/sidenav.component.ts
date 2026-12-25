import { A11yModule } from '@angular/cdk/a11y';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  ModelSignal,
  Signal,
  computed,
  contentChild,
  input,
  model,
} from '@angular/core';
import { SidenavContentDirective } from './sidenav-content.directive';

/**
 * Modes d'affichage du panneau latéral `cdk-sidenav`.
 */
export type SidenavMode = 'side' | 'over';

/**
 * Position latérale du panneau `cdk-sidenav`.
 */
export type SidenavPosition = 'start' | 'end';

/**
 * Conteneur à panneau latéral repliable (`side` ou `over`).
 *
 * @example
 * ```html
 * <cdk-sidenav [(opened)]="navOpen" mode="over" ariaLabel="Navigation">
 *   <nav cdkSidenavDrawer>Liens</nav>
 *   <main>Contenu principal</main>
 * </cdk-sidenav>
 * ```
 */
@Component({
  selector: 'cdk-sidenav',
  standalone: true,
  imports: [A11yModule, NgTemplateOutlet],
  templateUrl: './sidenav.component.html',
  styleUrl: './sidenav.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(keydown.escape)': 'onEscape()',
  },
})
export class SidenavComponent {
  /** État d'ouverture du panneau latéral. */
  public readonly opened: ModelSignal<boolean> = model<boolean>(true);

  /** Template paresseux optionnel fourni via `<ng-template cdkSidenavContent>`. */
  public readonly lazyDrawer: Signal<SidenavContentDirective | undefined> =
    contentChild<SidenavContentDirective>(SidenavContentDirective);

  /** Mode d'intégration (`side` pousse le contenu, `over` se superpose avec backdrop). */
  public readonly mode: InputSignal<SidenavMode> = input<SidenavMode>('side');

  /** Position du panneau (`start` à gauche, `end` à droite). */
  public readonly position: InputSignal<SidenavPosition> = input<SidenavPosition>('start');

  /** Libellé accessible du panneau latéral. */
  public readonly ariaLabel: InputSignal<string> = input<string>('Panneau latéral');

  /** Classes CSS du conteneur selon l'état actif. */
  public readonly containerClasses: Signal<string> = computed<string>((): string => {
    const classes: readonly string[] = [
      'cdk-sidenav',
      `cdk-sidenav--${this.mode()}`,
      `cdk-sidenav--${this.position()}`,
      ...(this.opened() ? ['cdk-sidenav--opened'] : []),
    ];
    return classes.join(' ');
  });

  /** Referme le panneau en mode `over` lors du clic sur le backdrop ou de `Escape`. */
  public closeOverlay(): void {
    if (this.mode() === 'over' && this.opened()) {
      this.opened.set(false);
    }
  }

  /** Ferme le panneau en mode `over` lors de l'appui sur `Escape`. */
  public onEscape(): void {
    this.closeOverlay();
  }
}
