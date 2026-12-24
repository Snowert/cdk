import { NgDocPage } from '@ng-doc/core';
import { InputComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../shared';
import ComposantsCategory from '../ng-doc.category';
import { InputDemoComponent } from './demos';

const InputPage: NgDocPage = {
  title: 'Champ de saisie',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 13,
  demos: {
    InputDemoComponent,
  },
  playgrounds: {
    InputPlayground: {
      target: InputComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max']),
      defaults: {
        label: 'Adresse e-mail',
        placeholder: 'prenom@exemple.fr',
        hint: 'Utilisée pour les alertes',
        type: 'email',
        clearable: true,
        required: true,
        disabled: false,
        readonly: false,
        invalid: false,
        error: '',
      },
    },
  },
};

export default InputPage;
