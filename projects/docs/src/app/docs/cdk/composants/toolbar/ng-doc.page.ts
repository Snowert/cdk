import { NgDocPage } from '@ng-doc/core';
import {
  BadgeComponent,
  ButtonComponent,
  ToolbarComponent,
} from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { ToolbarDemoComponent } from './demos';

const ToolbarPage: NgDocPage = {
  title: 'Barre d’outils',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 6,
  imports: [BadgeComponent, ButtonComponent],
  demos: {
    ToolbarDemoComponent,
  },
  playgrounds: {
    ToolbarPlayground: {
      target: ToolbarComponent,
      template: `<ng-doc-selector><strong cdkToolbarStart>Console CDK</strong>{{ content.actions }}</ng-doc-selector>`,
      defaults: {
        variant: 'surface',
        sticky: false,
      },
      content: {
        actions: {
          label: 'Actions',
          template: `<div cdkToolbarEnd style="display:flex;gap:var(--cdk-space-2);align-items:center;"><cdk-badge variant="info">v22</cdk-badge><cdk-button variant="primary">Publier</cdk-button></div>`,
        },
      },
    },
  },
};

export default ToolbarPage;
