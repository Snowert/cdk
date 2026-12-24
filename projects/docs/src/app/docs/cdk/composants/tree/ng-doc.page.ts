import { NgDocPage } from '@ng-doc/core';
import { TreeComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { TreeDemoComponent } from './demos';

const TreePage: NgDocPage = {
  title: 'Arborescence',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 1,
  demos: {
    TreeDemoComponent,
  },
  playgrounds: {
    TreePlayground: {
      target: TreeComponent,
      template: `<ng-doc-selector [nodes]="data.nodes" />`,
      hiddenInputs: ['nodes', 'selectedKey'],
      data: {
        nodes: [
          {
            key: 'src',
            label: 'src/',
            children: [
              {
                key: 'forms',
                label: 'forms/',
                children: [
                  { key: 'abstract-control', label: 'abstract-control.ts' },
                  { key: 'validators', label: 'validators.ts' },
                ],
              },
              {
                key: 'pipes',
                label: 'pipes/',
                children: [
                  { key: 'angular-pipes', label: 'angular-pipes.ts' },
                  { key: 'safe-html', label: 'safe-html.pipe.ts' },
                ],
              },
            ],
          },
        ],
      },
      defaults: {
        ariaLabel: 'Arborescence du projet',
      },
    },
  },
};

export default TreePage;
