import { NgDocPage } from '@ng-doc/core';
import { DurationInputComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import DateEtHeureCategory from '../ng-doc.category';
import { DurationInputDemoComponent } from './demos';

const DurationInputPage: NgDocPage = {
  title: 'Durée',
  mdFile: './index.md',
  category: DateEtHeureCategory,
  order: 1,
  demos: {
    DurationInputDemoComponent,
  },
  playgrounds: {
    DurationInputPlayground: {
      target: DurationInputComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['minLength', 'maxLength']),
      defaults: {
        label: 'Durée estimée',
        value: 5430,
        maxUnit: 'h',
        minUnit: 's',
        showIsoHint: true,
        hint: 'Choisissez maxUnit et minUnit pour n’afficher que les segments utiles',
        disabled: false,
        readonly: false,
      },
    },
  },
};

export default DurationInputPage;
