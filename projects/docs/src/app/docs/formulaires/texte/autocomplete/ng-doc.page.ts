import { NgDocPage } from '@ng-doc/core';
import { AutocompleteComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import TexteCategory from '../ng-doc.category';
import { AutocompleteDemoComponent } from './demos';

const AutocompletePage: NgDocPage = {
  title: 'Autocomplétion',
  mdFile: './index.md',
  category: TexteCategory,
  order: 1,
  demos: {
    AutocompleteDemoComponent,
  },
  playgrounds: {
    AutocompletePlayground: {
      target: AutocompleteComponent,
      template: `<ng-doc-selector [options]="data.options" />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength', 'options']),
      data: {
        options: [
          { value: 'FR', label: 'France' },
          { value: 'BE', label: 'Belgique' },
          { value: 'CH', label: 'Suisse' },
          { value: 'DE', label: 'Allemagne' },
          { value: 'ES', label: 'Espagne' },
        ],
      },
      defaults: {
        label: 'Pays de facturation',
        placeholder: 'Tapez pour filtrer…',
        emptyText: 'Aucun pays trouvé',
        clearable: true,
        disabled: false,
        hint: 'Filtrage clavier instantané',
      },
    },
  },
};

export default AutocompletePage;
