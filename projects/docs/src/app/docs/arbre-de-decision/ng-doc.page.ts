import { NgDocPage } from '@ng-doc/core';
import { DecisionTreeDemoComponent } from './demos';

const DecisionTreePage: NgDocPage = {
  title: 'Arbre de décision',
  mdFile: './index.md',
  order: 4,
  demos: {
    DecisionTreeDemoComponent,
  },
};

export default DecisionTreePage;
