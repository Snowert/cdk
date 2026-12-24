import { NgDocPage } from '@ng-doc/core';
import { TimepickerComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import DateEtHeureCategory from '../ng-doc.category';
import { TimepickerDemoComponent } from './demos';

const TimepickerPage: NgDocPage = {
  title: 'Sélecteur d’heure',
  mdFile: './index.md',
  category: DateEtHeureCategory,
  order: 4,
  demos: {
    TimepickerDemoComponent,
  },
  playgrounds: {
    TimepickerPlayground: {
      target: TimepickerComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength']),
      defaults: {
        label: 'Heure de déploiement',
        placeholder: 'HH:mm',
        value: '14:30',
        stepMinutes: 15,
        hint: 'Créneaux par pas de 15 minutes',
        clearable: true,
        disabled: false,
      },
    },
  },
};

export default TimepickerPage;
