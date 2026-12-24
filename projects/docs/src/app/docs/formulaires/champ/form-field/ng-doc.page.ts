import { NgDocPage } from '@ng-doc/core';
import { FormFieldComponent } from '../../../../../../../core/src/public-api';
import ChampCategory from '../ng-doc.category';
import { FormFieldDemoComponent } from './demos';

const FormFieldPage: NgDocPage = {
  title: 'Champ de formulaire',
  mdFile: './index.md',
  category: ChampCategory,
  order: 1,
  demos: {
    FormFieldDemoComponent,
  },
  playgrounds: {
    FormFieldPlayground: {
      target: FormFieldComponent,
      template: `<ng-doc-selector><input type="text" placeholder="ex. core-ui" style="width:100%;border:none;background:transparent;color:var(--cdk-text-main);outline:none;font:inherit;" /></ng-doc-selector>`,
      hiddenInputs: ['htmlFor', 'hintKey', 'errorKey'],
      defaults: {
        label: 'Nom du workspace',
        hint: 'Entre 3 et 40 caractères',
        error: '',
        required: true,
        invalid: false,
        disabled: false,
      },
    },
  },
};

export default FormFieldPage;
