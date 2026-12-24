import { NgDocPage } from '@ng-doc/core';
import { RadioComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import SelectionCategory from '../ng-doc.category';
import { RadioDemoComponent } from './demos';

const RadioPage: NgDocPage = {
  title: 'Boutons radio',
  mdFile: './index.md',
  category: SelectionCategory,
  order: 2,
  demos: {
    RadioDemoComponent,
  },
  playgrounds: {
    RadioPlayground: {
      target: RadioComponent,
      template: `<ng-doc-selector [options]="data.options" />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength', 'options']),
      data: {
        options: [
          { value: 'dev', label: 'Développement' },
          { value: 'staging', label: 'Préproduction' },
          { value: 'prod', label: 'Production', disabled: true },
        ],
      },
      defaults: {
        label: 'Environnement cible',
        hint: 'Sélection unique',
        value: 'staging',
        orientation: 'vertical',
        disabled: false,
        required: true,
        error: '',
      },
    },
  },
};

export default RadioPage;
