import { NgDocPage } from '@ng-doc/core';
import { OtpInputComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import TexteCategory from '../ng-doc.category';
import { OtpInputDemoComponent } from './demos';

const OtpInputPage: NgDocPage = {
  title: 'Code OTP',
  mdFile: './index.md',
  category: TexteCategory,
  order: 3,
  demos: {
    OtpInputDemoComponent,
  },
  playgrounds: {
    OtpInputPlayground: {
      target: OtpInputComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength']),
      defaults: {
        label: 'Code de vérification',
        length: 6,
        mode: 'numeric',
        masked: false,
        autoFocusNext: true,
        hint: 'Collez directement un code à 6 caractères',
        disabled: false,
        readonly: false,
      },
    },
  },
};

export default OtpInputPage;
