import { NgDocPage } from '@ng-doc/core';
import { ChipInputComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import TexteCategory from '../ng-doc.category';
import { ChipInputDemoComponent } from './demos';

const ChipInputPage: NgDocPage = {
  title: 'Saisie de tags',
  mdFile: './index.md',
  category: TexteCategory,
  order: 4,
  demos: {
    ChipInputDemoComponent,
  },
  playgrounds: {
    ChipInputPlayground: {
      target: ChipInputComponent,
      template: `<ng-doc-selector [suggestions]="data.suggestions" />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength', 'suggestions', 'separators', 'value']),
      data: {
        suggestions: ['Marée', 'Météo', 'Énergie', 'Cœur', 'Sécurité'],
      },
      defaults: {
        label: 'Mots-clés',
        placeholder: 'Ajouter un tag…',
        allowDuplicates: false,
        maxTags: 6,
        addOnBlur: true,
        disabled: false,
        readonly: false,
      },
    },
  },
};

export default ChipInputPage;
