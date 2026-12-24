import { NgDocPage } from '@ng-doc/core';
import { ButtonComponent, CardComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { CardDemoComponent } from './demos';

const CardPage: NgDocPage = {
  title: 'Carte',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 10,
  imports: [ButtonComponent],
  demos: {
    CardDemoComponent,
  },
  playgrounds: {
    CardPlayground: {
      target: CardComponent,
      template: `<ng-doc-selector><p style="margin:0;">Contenu projeté dans la carte.</p>{{ content.footer }}</ng-doc-selector>`,
      controls: {
        headerIcon: {
          type: 'string',
          options: ['', 'star', 'bell', 'check', 'circle-info', 'gear', 'user'],
          description: "Nom d'icône enregistrée dans FaIconLibrary",
        },
      },
      defaults: {
        title: 'Synthèse du projet',
        subtitle: 'Mis à jour à l’instant',
        elevated: true,
        headerIcon: 'star',
        headerImage: '',
        headerImageAlt: '',
      },
      content: {
        footer: {
          label: 'Pied de carte',
          template: `<div cdkCardFooter style="display:flex;gap:var(--cdk-space-2);justify-content:flex-end;"><cdk-button variant="secondary">Annuler</cdk-button><cdk-button variant="primary">Valider</cdk-button></div>`,
        },
      },
    },
  },
};

export default CardPage;
