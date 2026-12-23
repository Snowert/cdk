import { NgDocPage } from '@ng-doc/core';
import ServicesCategory from '../ng-doc.category';
import { OverlayDemoComponent } from './demos';

const OverlayPage: NgDocPage = {
  title: 'Overlay',
  mdFile: './index.md',
  category: ServicesCategory,
  order: 1,
  demos: {
    OverlayDemoComponent,
  },
};

export default OverlayPage;
