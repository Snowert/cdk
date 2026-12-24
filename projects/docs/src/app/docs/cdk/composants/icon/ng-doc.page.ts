import { NgDocPage } from '@ng-doc/core';
import { IconComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { IconDemoComponent } from './demos';

const IconPage: NgDocPage = {
  title: 'Icône',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 18,
  demos: {
    IconDemoComponent,
  },
  playgrounds: {
    IconPlayground: {
      target: IconComponent,
      template: `<ng-doc-selector />`,
      controls: {
        icon: {
          type: 'string',
          options: [
            'check',
            'bell',
            'circle-info',
            'triangle-exclamation',
            'spinner',
            'star',
            'gear',
            'magnifying-glass',
            'plus',
            'trash',
            'heart',
            'user',
          ],
          description: "Nom d'icône enregistrée dans FaIconLibrary",
        },
      },
      defaults: {
        icon: 'check',
        size: 'lg',
        spin: false,
        label: 'Validé',
      },
    },
  },
};

export default IconPage;
