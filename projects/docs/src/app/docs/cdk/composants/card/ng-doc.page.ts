import { CardComponent } from '../../../../../../../core/src/public-api';
import { NgDocPage } from '@ng-doc/core';
import ComposantsCategory from '../ng-doc.category';
import { CardDemoComponent } from './demos';

const CardPage: NgDocPage = {
  title: 'Carte',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 3,
  demos: {
    CardDemoComponent,
  },
  playgrounds: {
    CardPlayground: {
      target: CardComponent,
      template: `<ng-doc-selector><p style="margin:0;">Contenu projeté dans la carte.</p></ng-doc-selector>`,
    },
  },
};

export default CardPage;
