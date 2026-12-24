import { NgDocPage } from '@ng-doc/core';
import PipesCategory from '../ng-doc.category';
import { AngularPipesDemoComponent } from './demos';

const AngularPipesPage: NgDocPage = {
  title: 'Pipes Angular',
  mdFile: './index.md',
  category: PipesCategory,
  order: 2,
  demos: {
    AngularPipesDemoComponent,
  },
};

export default AngularPipesPage;
