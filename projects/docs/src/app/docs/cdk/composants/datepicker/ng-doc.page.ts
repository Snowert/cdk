import { NgDocPage } from '@ng-doc/core';
import { DatepickerComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../shared';
import ComposantsCategory from '../ng-doc.category';
import { DatepickerDemoComponent } from './demos';

const DatepickerPage: NgDocPage = {
  title: 'Sélecteur de date',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 33,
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
        placeholder: 'AAAA-MM-JJ',
        value: '2026-12-24',
        minDate: '2026-01-01',
        maxDate: '2027-12-31',
        hint: 'Bornée entre 2026 et 2027',
        clearable: true,
        disabled: false,
      },
    },
  },
};

export default DatepickerPage;
