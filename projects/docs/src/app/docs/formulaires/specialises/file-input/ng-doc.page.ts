import { NgDocPage } from '@ng-doc/core';
import { FileInputComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import SpecialisesCategory from '../ng-doc.category';
import { FileInputDemoComponent } from './demos';

const FileInputPage: NgDocPage = {
  title: 'Import de fichiers',
  mdFile: './index.md',
  category: SpecialisesCategory,
  order: 1,
  demos: {
    FileInputDemoComponent,
  },
  playgrounds: {
    FileInputPlayground: {
      target: FileInputComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength', 'value']),
      defaults: {
        label: 'Pièces jointes',
        accept: '.pdf,.png,.jpg',
        multiple: true,
        maxFiles: 5,
        maxFileSize: 5242880,
        hint: 'PDF ou images jusqu’à 5 Mo',
        disabled: false,
        readonly: false,
      },
    },
  },
};

export default FileInputPage;
