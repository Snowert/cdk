import { NgDocPage } from '@ng-doc/core';
import { ChipComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { ChipsDemoComponent } from './demos';

const ChipsPage: NgDocPage = {
  title: 'Puces',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 32,
  demos: {
    ChipsDemoComponent,
  },
  playgrounds: {
    ChipPlayground: {
      target: ChipComponent,
      template: `<ng-doc-selector>Angular 22</ng-doc-selector>`,
      defaults: {
        variant: 'default',
        selectable: true,
        selected: false,
        removable: true,
        disabled: false,
      },
    },
  },
};

export default ChipsPage;
