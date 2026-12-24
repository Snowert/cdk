import { NgDocPage } from '@ng-doc/core';
import { ButtonComponent, ModalComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { ModalDemoComponent } from './demos';

const ModalPage: NgDocPage = {
  title: 'Modale',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 16,
  imports: [ButtonComponent],
  demos: {
    ModalDemoComponent,
  },
  playgrounds: {
    ModalPlayground: {
      target: ModalComponent,
      template: `<ng-doc-selector>
  <p style="margin:0;">Contenu principal de la fenêtre de dialogue.</p>
  <div cdkModalFooter style="display:flex;gap:var(--cdk-space-2);justify-content:flex-end;">
    <cdk-button variant="secondary">Annuler</cdk-button>
    <cdk-button variant="primary">Confirmer</cdk-button>
  </div>
</ng-doc-selector>`,
      defaults: {
        title: 'Confirmer le déploiement',
        description: 'Cette action publie la version en production.',
        size: 'md',
        showCloseButton: true,
        autoFocus: false,
      },
    },
  },
};

export default ModalPage;
