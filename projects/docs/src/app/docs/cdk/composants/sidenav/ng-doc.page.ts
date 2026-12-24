import { NgDocPage } from '@ng-doc/core';
import { ButtonComponent, SidenavComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { SidenavDemoComponent } from './demos';

const SidenavPage: NgDocPage = {
  title: 'Panneau latéral',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 22,
  imports: [ButtonComponent],
  demos: {
    SidenavDemoComponent,
  },
  playgrounds: {
    SidenavPlayground: {
      target: SidenavComponent,
      template: `<ng-doc-selector style="display:block;min-height:140px;border:var(--cdk-border-width) solid var(--cdk-border-default);border-radius:var(--cdk-radius-md);overflow:hidden;">
  <div cdkSidenavDrawer style="padding:var(--cdk-space-3);display:flex;flex-direction:column;gap:var(--cdk-space-2);">
    <strong>Navigation</strong>
    <span>Aperçu</span>
    <span>Utilisateurs</span>
    <span>Paramètres</span>
  </div>
  <div style="padding:var(--cdk-space-4);">Contenu principal de la page.</div>
</ng-doc-selector>`,
      defaults: {
        opened: true,
        mode: 'side',
        position: 'start',
      },
    },
  },
};

export default SidenavPage;
