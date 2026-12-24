import { NgDocPage } from '@ng-doc/core';
import { DatetimePickerComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import DateEtHeureCategory from '../ng-doc.category';
import { DatetimePickerDemoComponent } from './demos';

const DatetimePickerPage: NgDocPage = {
  title: 'Sélecteur date et heure',
  mdFile: './index.md',
  category: DateEtHeureCategory,
  order: 2,
  demos: {
    DatetimePickerDemoComponent,
  },
  playgrounds: {
    DatetimePickerPlayground: {
      target: DatetimePickerComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength']),
      defaults: {
        label: 'Mise en production',
        value: '2026-12-24T14:30',
        stepMinutes: 30,
        showSeconds: false,
        clearable: true,
        hint: 'Double saisie date + heure avec panneau overlay',
        disabled: false,
        readonly: false,
      },
    },
  },
};

export default DatetimePickerPage;
