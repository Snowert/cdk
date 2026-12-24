import { NgDocPage } from '@ng-doc/core';
import { SafeHtmlPipe } from '../../../../../../../core/src/public-api';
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
  playgrounds: {
    SafeHtmlPlayground: {
      target: SafeHtmlPipe,
      template: `<div [innerHTML]="data.html | cdkSafeHtml"></div>`,
      data: {
        html: '<strong>Texte</strong> <img src="x" onerror="alert(1)" /> — <em>sécurisé</em>',
      },
      defaults: {
        trustHtml: false,
      },
    },
  },
};

export default SafeHtmlPage;
