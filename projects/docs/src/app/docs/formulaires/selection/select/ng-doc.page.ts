import { NgDocPage } from '@ng-doc/core';
import { SelectComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import SelectionCategory from '../ng-doc.category';
import { SelectDemoComponent } from './demos';

const SelectPage: NgDocPage = {
  title: 'Liste déroulante',
  mdFile: './index.md',
  category: SelectionCategory,
  order: 5,
  demos: {
    SelectDemoComponent,
  },
  playgrounds: {
    SelectPlayground: {
      target: SelectComponent,
      template: `<ng-doc-selector [options]="data.options" />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength', 'options', 'values']),
      data: {
        options: [
          { value: 'eu-west', label: 'Europe (Paris)' },
          { value: 'eu-central', label: 'Europe (Francfort)' },
          { value: 'us-east', label: 'Amérique (Virginie)' },
          { value: 'maree', label: 'Station Marée haute' },
          { value: 'ap-south', label: 'Asie (Singapour)', disabled: true },
        ],
      },
      defaults: {
        label: 'Région de déploiement',
        placeholder: 'Choisir une région…',
        value: 'eu-west',
        multiple: false,
        searchable: true,
        showSelectAll: true,
        maxVisibleChips: 3,
        hint: 'Activez multiple pour la sélection en puces',
        disabled: false,
        required: true,
        error: '',
      },
    },
  },
};

export default SelectPage;
