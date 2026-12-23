import { BadgeComponent } from '../../../../../../../core/src/public-api';
import { NgDocPage } from '@ng-doc/core';
import ComposantsCategory from '../ng-doc.category';
import { BadgeVariantsDemoComponent } from './demos';

const BadgePage: NgDocPage = {
  title: 'Badge',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 2,
  demos: {
    BadgeVariantsDemoComponent,
  },
  playgrounds: {
    BadgePlayground: {
      target: BadgeComponent,
      template: `<ng-doc-selector>Opérationnel</ng-doc-selector>`,
    },
  },
};

export default BadgePage;
