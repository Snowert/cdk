import { NgDocPage } from '@ng-doc/core';
import { NumberInputComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import NumeriqueCategory from '../ng-doc.category';
import { NumberInputDemoComponent } from './demos';

const NumberInputPage: NgDocPage = {
  title: 'Champ numérique',
  mdFile: './index.md',
  category: NumeriqueCategory,
  order: 1,
  demos: {
    NumberInputDemoComponent,
  },
  playgrounds: {
    NumberInputPlayground: {
      target: NumberInputComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['minLength', 'maxLength']),
      defaults: {
        label: 'Quantité',
        value: 5,
        step: 1,
        fallbackMin: 0,
        fallbackMax: 100,
        unit: 'unités',
        showSteppers: true,
        allowDecimals: false,
        disabled: false,
        readonly: false,
      },
    },
  },
};

export default NumberInputPage;
