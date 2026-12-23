import { NgDocPage } from '@ng-doc/core';
import ThemingCategory from '../ng-doc.category';
import { PlaygroundDemoComponent } from './demos';

const BacASablePage: NgDocPage = {
  title: 'Exemples',
  mdFile: './index.md',
  category: ThemingCategory,
  order: 2,
  demos: {
    PlaygroundDemoComponent,
  },
};

export default BacASablePage;
