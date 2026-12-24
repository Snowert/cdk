import { NgDocPage } from '@ng-doc/core';
import { ProgressBarComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { ProgressBarDemoComponent } from './demos';

const ProgressBarPage: NgDocPage = {
  title: 'Barre de progression',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 4,
  demos: {
    ProgressBarDemoComponent,
  },
  playgrounds: {
    ProgressBarPlayground: {
      target: ProgressBarComponent,
      template: `<ng-doc-selector />`,
      defaults: {
        mode: 'determinate',
        value: 65,
        bufferValue: 85,
        variant: 'primary',
      },
    },
  },
};

export default ProgressBarPage;
