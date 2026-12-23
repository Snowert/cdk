import { InputComponent } from '../../../../../../../core/src/public-api';
import { NgDocPage } from '@ng-doc/core';
import ComposantsCategory from '../ng-doc.category';
import { InputDemoComponent } from './demos';

const InputPage: NgDocPage = {
  title: 'Champ de saisie',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 4,
  demos: {
    InputDemoComponent,
  },
  playgrounds: {
    InputPlayground: {
      target: InputComponent,
      template: `<ng-doc-selector />`,
    },
  },
};

export default InputPage;
