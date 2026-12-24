import { NgDocPage } from '@ng-doc/core';
import { TabComponent, TabsComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { TabsDemoComponent } from './demos';

const TabsPage: NgDocPage = {
  title: 'Onglets',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 18,
  imports: [TabComponent],
  demos: {
    TabsDemoComponent,
  },
  playgrounds: {
    TabsPlayground: {
      target: TabsComponent,
      template: `<ng-doc-selector>
  <cdk-tab label="Aperçu"><p style="margin:0;">Contenu de l'onglet Aperçu.</p></cdk-tab>
  <cdk-tab label="Alertes" badge="3"><p style="margin:0;">Trois alertes actives.</p></cdk-tab>
  <cdk-tab label="Historique"><p style="margin:0;">Journal des dernières actions.</p></cdk-tab>
</ng-doc-selector>`,
      defaults: {
        selectedIndex: 0,
      },
    },
  },
};

export default TabsPage;
