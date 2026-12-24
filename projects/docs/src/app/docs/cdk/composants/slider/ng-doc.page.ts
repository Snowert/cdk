import { NgDocPage } from '@ng-doc/core';
import { SliderComponent } from '../../../../../../../core/src/public-api';
import { formControlHiddenInputs } from '../../shared';
import ComposantsCategory from '../ng-doc.category';
import { SliderDemoComponent } from './demos';

const SliderPage: NgDocPage = {
  title: 'Curseur',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 14,
  demos: {
    SliderDemoComponent,
  },
  playgrounds: {
    SliderPlayground: {
      target: SliderComponent,
      template: `<ng-doc-selector />`,
      hiddenInputs: formControlHiddenInputs(['minLength', 'maxLength']),
      defaults: {
        label: 'Seuil d’alerte CPU',
        value: 75,
        fallbackMin: 0,
        fallbackMax: 100,
        step: 5,
        unit: '%',
        showValue: true,
        disabled: false,
        hint: 'Notification au-delà du seuil',
      },
    },
  },
};

export default SliderPage;
