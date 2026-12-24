import { NgDocPage } from '@ng-doc/core';
import { SortHeaderComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { SortHeaderDemoComponent } from './demos';

const SortHeaderPage: NgDocPage = {
  title: 'En-tête triable',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 15,
  demos: {
    SortHeaderDemoComponent,
  },
  playgrounds: {
    SortHeaderPlayground: {
      target: SortHeaderComponent,
      template: `<ng-doc-selector>Nom</ng-doc-selector>`,
      defaults: {
        column: 'name',
        active: 'name',
        direction: 'asc',
        disabled: false,
      },
    },
  },
};

export default SortHeaderPage;
