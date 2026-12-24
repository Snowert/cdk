import { NgDocPage } from '@ng-doc/core';
import { ExpansionPanelComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { ExpansionPanelDemoComponent } from './demos';

const ExpansionPanelPage: NgDocPage = {
  title: 'Panneau dépliable',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 20,
  demos: {
    ExpansionPanelDemoComponent,
  },
  playgrounds: {
    ExpansionPanelPlayground: {
      target: ExpansionPanelComponent,
      template: `<ng-doc-selector><p style="margin:0;">Contenu détaillé du panneau dépliable.</p></ng-doc-selector>`,
      defaults: {
        title: 'Configuration avancée',
        description: 'Paramètres réseau et cache',
        expanded: true,
        disabled: false,
      },
    },
  },
};

export default ExpansionPanelPage;
