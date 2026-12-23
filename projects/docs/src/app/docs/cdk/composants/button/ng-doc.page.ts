import { ButtonComponent } from '../../../../../../../core/src/public-api';
import { NgDocPage } from '@ng-doc/core';
import ComposantsCategory from '../ng-doc.category';
import { ButtonVariantsDemoComponent } from './demos';

const ButtonPage: NgDocPage = {
  title: 'Bouton',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 1,
  demos: {
    ButtonVariantsDemoComponent,
  },
  playgrounds: {
    ButtonPlayground: {
      target: ButtonComponent,
      template: `<ng-doc-selector>Action principale</ng-doc-selector>`,
    },
  },
};

export default ButtonPage;
