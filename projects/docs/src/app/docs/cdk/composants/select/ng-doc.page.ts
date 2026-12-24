import { NgDocPage } from '@ng-doc/core';
import { SelectComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../shared';
import ComposantsCategory from '../ng-doc.category';
import { SelectDemoComponent } from './demos';

const SelectPage: NgDocPage = {
  title: 'Liste déroulante',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 23,
  demos: {
    SelectDemoComponent,
  },
  playgrounds: {
    SelectPlayground: {
      target: SelectComponent,
      template: `<ng-doc-selector [options]="data.options" />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength', 'options']),
      data: {
        options: [
          { value: 'eu-west', label: 'Europe (Paris)' },
          { value: 'eu-central', label: 'Europe (Francfort)' },
          { value: 'us-east', label: 'Amérique (Virginie)' },
          { value: 'ap-south', label: 'Asie (Singapour)', disabled: true },
        ],
      },
      defaults: {
        label: 'Région de déploiement',
        placeholder: 'Choisir une région…',
        value: 'eu-west',
        hint: 'Région principale',
        disabled: false,
        required: true,
        error: '',
      },
    },
  },
};

export default SelectPage;
