import { NgDocPage } from '@ng-doc/core';
import { DatepickerComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import DateEtHeureCategory from '../ng-doc.category';
import { DatepickerDemoComponent } from './demos';

const DatepickerPage: NgDocPage = {
  title: 'Sélecteur de date',
  mdFile: './index.md',
  category: DateEtHeureCategory,
  order: 3,
  demos: {
    DatepickerDemoComponent,
  },
  playgrounds: {
    DatepickerPlayground: {
      target: DatepickerComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength']),
      defaults: {
        label: 'Date de mise en production',
        mode: 'date',
        placeholder: '',
        value: '2026-12-24',
        minDate: '2026-01-01',
        maxDate: '2027-12-31',
        hint: 'Essayez mode = date ou range',
        clearable: true,
        disabled: false,
      },
    },
  },
};

export default DatepickerPage;
