import { NgDocPage } from '@ng-doc/core';
import { RippleDirective } from '../../../../../../../core/src/public-api';
import DirectivesCategory from '../ng-doc.category';
import { RippleDemoComponent } from './demos';

const RipplePage: NgDocPage = {
  title: 'Effet d’onde',
  mdFile: './index.md',
  category: DirectivesCategory,
  order: 1,
  demos: {
    RippleDemoComponent,
  },
  playgrounds: {
    RipplePlayground: {
      target: RippleDirective,
      template: `<ng-doc-selector style="display:inline-flex;padding:var(--cdk-space-4) var(--cdk-space-6);border:var(--cdk-border-width) solid var(--cdk-border-strong);border-radius:var(--cdk-radius-md);cursor:pointer;user-select:none;">Cliquez pour déclencher l’onde</ng-doc-selector>`,
      defaults: {
        cdkRippleCentered: false,
        cdkRippleDisabled: false,
      },
    },
  },
};

export default RipplePage;
