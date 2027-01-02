import { CertificateCardComponent } from '@cdk/core';
import { NgDocPage } from '@ng-doc/core';
import ComposantsCategory from '../ng-doc.category';

const CertificateCardPage: NgDocPage = {
  title: 'CertificateCard',
  mdFile: './index.md',
  category: ComposantsCategory,
  playgrounds: {
    CertificateCardPlayground: {
      target: CertificateCardComponent,
      template: `<ng-doc-selector />`,
    },
  },
};

export default CertificateCardPage;
