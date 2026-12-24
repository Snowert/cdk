import { NgDocPage } from '@ng-doc/core';
import { BottomSheetComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { BottomSheetDemoComponent } from './demos';

const BottomSheetPage: NgDocPage = {
  title: 'Panneau inférieur',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 30,
  demos: {
    BottomSheetDemoComponent,
  },
  playgrounds: {
    BottomSheetPlayground: {
      target: BottomSheetComponent,
      template: `<ng-doc-selector><p style="margin:0;">Actions contextuelles affichées en bas d'écran.</p></ng-doc-selector>`,
      defaults: {
        title: 'Actions rapides',
        closeAriaLabel: 'Fermer le panneau',
      },
    },
  },
};

export default BottomSheetPage;
