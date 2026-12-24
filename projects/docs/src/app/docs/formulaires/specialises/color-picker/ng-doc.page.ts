import { NgDocPage } from '@ng-doc/core';
import { ColorPickerComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../../cdk/shared';
import SpecialisesCategory from '../ng-doc.category';
import { ColorPickerDemoComponent } from './demos';

const ColorPickerPage: NgDocPage = {
  title: 'Sélecteur de couleur',
  mdFile: './index.md',
  category: SpecialisesCategory,
  order: 2,
  demos: {
    ColorPickerDemoComponent,
  },
  playgrounds: {
    ColorPickerPlayground: {
      target: ColorPickerComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['min', 'max', 'minLength', 'maxLength', 'presets']),
      defaults: {
        label: 'Couleur principale',
        value: '#0f766e',
        allowCustom: true,
        disabled: false,
        readonly: false,
      },
    },
  },
};

export default ColorPickerPage;
