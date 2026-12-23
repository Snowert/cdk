import { NgDocPage } from '@ng-doc/core';
import PipesCategory from '../ng-doc.category';
import { SafeHtmlDemoComponent } from './demos';

const SafeHtmlPage: NgDocPage = {
  title: 'HTML sécurisé',
  mdFile: './index.md',
  category: PipesCategory,
  order: 1,
  demos: {
    SafeHtmlDemoComponent,
  },
};

export default SafeHtmlPage;
