import { NgDocPage } from '@ng-doc/core';
import { DashIfNullPipe } from '../../../../../../../core/src/public-api';
import PipesCategory from '../ng-doc.category';

const DashIfNullPage: NgDocPage = {
  title: 'Tiret si nul',
  mdFile: './index.md',
  category: PipesCategory,
  order: 2,
  playgrounds: {
    DashIfNullPlayground: {
      target: DashIfNullPipe,
      template: `<span>{{ data.value | dashIfNull }}</span>`,
      data: {
        value: null,
      },
      defaults: {
        fallback: '—',
      },
    },
  },
};

export default DashIfNullPage;
