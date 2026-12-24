import { NgDocPage } from '@ng-doc/core';
import { TextareaComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import TexteCategory from '../ng-doc.category';
import { TextareaDemoComponent } from './demos';

const TextareaPage: NgDocPage = {
  title: 'Zone de texte',
  mdFile: './index.md',
  category: TexteCategory,
  order: 5,
  demos: {
    TextareaDemoComponent,
  },
  playgrounds: {
    TextareaPlayground: {
      target: TextareaComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max']),
      defaults: {
        label: 'Description',
        placeholder: 'Saisissez un commentaire détaillé…',
        hint: 'Prend en charge autoResize et le compteur de caractères',
        rows: 4,
        maxRows: 10,
        autoResize: true,
        showCounter: true,
        resize: 'vertical',
        disabled: false,
        readonly: false,
        required: false,
      },
    },
  },
};

export default TextareaPage;
