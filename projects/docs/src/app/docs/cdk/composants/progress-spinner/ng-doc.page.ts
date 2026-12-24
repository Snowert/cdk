import { NgDocPage } from '@ng-doc/core';
import { ProgressSpinnerComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { ProgressSpinnerDemoComponent } from './demos';

const ProgressSpinnerPage: NgDocPage = {
  title: 'Indicateur circulaire',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 12,
  demos: {
    ProgressSpinnerDemoComponent,
  },
  playgrounds: {
    ProgressSpinnerPlayground: {
      target: ProgressSpinnerComponent,
      template: `<ng-doc-selector />`,
      defaults: {
        mode: 'determinate',
        value: 70,
        size: 'md',
        variant: 'primary',
      },
    },
  },
};

export default ProgressSpinnerPage;
