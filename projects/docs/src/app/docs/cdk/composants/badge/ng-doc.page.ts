import { NgDocPage } from '@ng-doc/core';
import { BadgeComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { BadgeVariantsDemoComponent } from './demos';

const BadgePage: NgDocPage = {
  title: 'Badge',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 3,
  demos: {
    BadgeVariantsDemoComponent,
  },
  playgrounds: {
    BadgePlayground: {
      target: BadgeComponent,
      template: `<ng-doc-selector>Opérationnel</ng-doc-selector>`,
      defaults: {
        variant: 'info',
        dot: false,
      },
    },
  },
};

export default BadgePage;
