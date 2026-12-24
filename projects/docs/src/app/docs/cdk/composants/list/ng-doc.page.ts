import { NgDocPage } from '@ng-doc/core';
import { ListComponent, ListItemComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { ListDemoComponent } from './demos';

const ListPage: NgDocPage = {
  title: 'Liste',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 14,
  imports: [ListItemComponent],
  demos: {
    ListDemoComponent,
  },
  playgrounds: {
    ListPlayground: {
      target: ListComponent,
      template: `<ng-doc-selector>
  <cdk-list-item [interactive]="true" [selected]="true">Aperçu général</cdk-list-item>
  <cdk-list-item [interactive]="true">Paramètres réseau</cdk-list-item>
  <cdk-list-item [interactive]="true" [disabled]="true">Archivage (indisponible)</cdk-list-item>
</ng-doc-selector>`,
      defaults: {
        dense: false,
        divided: true,
      },
    },
  },
};

export default ListPage;
