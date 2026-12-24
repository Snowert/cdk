import { NgDocPage } from '@ng-doc/core';
import { DividerComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { DividerDemoComponent } from './demos';

const DividerPage: NgDocPage = {
  title: 'Séparateur',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 24,
  demos: {
    DividerDemoComponent,
  },
  playgrounds: {
    DividerPlayground: {
      target: DividerComponent,
      template: `<ng-doc-selector />`,
      defaults: {
        orientation: 'horizontal',
        inset: false,
      },
    },
  },
};

export default DividerPage;
