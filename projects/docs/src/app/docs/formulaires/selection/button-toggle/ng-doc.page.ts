import { NgDocPage } from '@ng-doc/core';
import { ButtonToggleComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import SelectionCategory from '../ng-doc.category';
import { ButtonToggleDemoComponent } from './demos';

const ButtonTogglePage: NgDocPage = {
  title: 'Boutons à bascule',
  mdFile: './index.md',
  category: SelectionCategory,
  order: 1,
  demos: {
    ButtonToggleDemoComponent,
  },
  playgrounds: {
    ButtonTogglePlayground: {
      target: ButtonToggleComponent,
      template: `<ng-doc-selector [options]="data.options" />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength', 'options']),
      data: {
        options: [
          { value: 'compact', label: 'Compact' },
          { value: 'comfortable', label: 'Confort' },
          { value: 'spacious', label: 'Aéré' },
        ],
      },
      defaults: {
        label: 'Densité',
        value: 'comfortable',
        disabled: false,
        error: '',
      },
    },
  },
};

export default ButtonTogglePage;
