import { NgDocPage } from '@ng-doc/core';
import { TooltipDirective } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { TooltipDemoComponent } from './demos';

const TooltipPage: NgDocPage = {
  title: 'Infobulle',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 20,
  demos: {
    TooltipDemoComponent,
  },
  playgrounds: {
    TooltipPlayground: {
      target: TooltipDirective,
      template: `<ng-doc-selector style="display:inline-flex;padding:var(--cdk-space-2) var(--cdk-space-4);border:var(--cdk-border-width) solid var(--cdk-border-strong);border-radius:var(--cdk-radius-md);cursor:pointer;">Survolez ou focalisez</ng-doc-selector>`,
      defaults: {
        cdkTooltip: 'Infobulle interactive configurable',
        cdkTooltipPosition: 'top',
        cdkTooltipDelay: 150,
        cdkTooltipDisabled: false,
      },
    },
  },
};

export default TooltipPage;
