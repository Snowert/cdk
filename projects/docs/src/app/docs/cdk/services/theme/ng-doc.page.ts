import { NgDocPage } from '@ng-doc/core';
import ServicesCategory from '../ng-doc.category';
import { ThemeServiceDemoComponent } from './demos';

const ThemeServicePage: NgDocPage = {
  title: 'Thème',
  mdFile: './index.md',
  category: ServicesCategory,
  order: 2,
  demos: {
    ThemeServiceDemoComponent,
  },
};

export default ThemeServicePage;
