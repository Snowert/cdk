import { NgDocPage } from '@ng-doc/core';
import { CheckboxComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import SelectionCategory from '../ng-doc.category';
import { CheckboxDemoComponent } from './demos';

const CheckboxPage: NgDocPage = {
  title: 'Case à cocher',
  mdFile: './index.md',
  category: SelectionCategory,
  order: 3,
  demos: {
    CheckboxDemoComponent,
  },
  playgrounds: {
    CheckboxPlayground: {
      target: CheckboxComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength']),
      defaults: {
        label: 'Accepter les conditions',
        hint: 'Obligatoire avant validation',
        value: true,
        indeterminate: false,
        labelPosition: 'after',
        disabled: false,
        required: true,
        invalid: false,
        error: '',
      },
    },
  },
};

export default CheckboxPage;
