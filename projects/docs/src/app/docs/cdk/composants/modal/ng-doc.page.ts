import { NgDocPage } from '@ng-doc/core';
import ComposantsCategory from '../ng-doc.category';
import { ModalDemoComponent } from './demos';

const ModalPage: NgDocPage = {
  title: 'Modale',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 5,
  demos: {
    ModalDemoComponent,
  },
};

export default ModalPage;
