import { NgDocPage } from '@ng-doc/core';
import { GridListComponent, GridTileComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { GridListDemoComponent } from './demos';

const GridListPage: NgDocPage = {
  title: 'Grille',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 17,
  imports: [GridTileComponent],
  demos: {
    GridListDemoComponent,
  },
  playgrounds: {
    GridListPlayground: {
      target: GridListComponent,
      template: `<ng-doc-selector>
  <cdk-grid-tile [colspan]="2">Tuile principale (colspan 2)</cdk-grid-tile>
  <cdk-grid-tile>Tuile B</cdk-grid-tile>
  <cdk-grid-tile>Tuile C</cdk-grid-tile>
  <cdk-grid-tile>Tuile D</cdk-grid-tile>
  <cdk-grid-tile>Tuile E</cdk-grid-tile>
</ng-doc-selector>`,
      defaults: {
        cols: 3,
        minTileWidth: '',
        gap: 'md',
        rowHeight: '96px',
      },
    },
  },
};

export default GridListPage;
