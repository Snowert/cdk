import { NgDocPage } from '@ng-doc/core';
import { SlideToggleComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import SelectionCategory from '../ng-doc.category';
import { SlideToggleDemoComponent } from './demos';

const SlideTogglePage: NgDocPage = {
  title: 'Interrupteur',
  mdFile: './index.md',
  category: SelectionCategory,
  order: 4,
  demos: {
    SlideToggleDemoComponent,
  },
  playgrounds: {
    SlideTogglePlayground: {
      target: SlideToggleComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength']),
      defaults: {
        label: 'Mode maintenance',
        hint: 'Suspend temporairement les tâches',
        value: true,
        labelPosition: 'after',
        disabled: false,
        invalid: false,
        error: '',
      },
    },
  },
};

export default SlideTogglePage;
