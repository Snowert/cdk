import { NgDocPage } from '@ng-doc/core';
import { SnackbarComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { SnackbarDemoComponent } from './demos';

const SnackbarPage: NgDocPage = {
  title: 'Notification temporaire',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 17,
  demos: {
    SnackbarDemoComponent,
  },
  playgrounds: {
    SnackbarPlayground: {
      target: SnackbarComponent,
      template: `<ng-doc-selector />`,
      defaults: {
        message: 'Modifications enregistrées.',
        actionLabel: 'Annuler',
        variant: 'success',
      },
    },
  },
};

export default SnackbarPage;
