import { NgDocPage } from '@ng-doc/core';
import { PaginatorComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { PaginatorDemoComponent } from './demos';

const PaginatorPage: NgDocPage = {
  title: 'Pagination',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 19,
  demos: {
    PaginatorDemoComponent,
  },
  playgrounds: {
    PaginatorPlayground: {
      target: PaginatorComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: ['pageSizeOptions'],
      defaults: {
        length: 120,
        pageIndex: 0,
        pageSize: 10,
        disabled: false,
        showFirstLastButtons: true,
      },
    },
  },
};

export default PaginatorPage;
