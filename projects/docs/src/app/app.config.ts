import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import {
  NG_DOC_DEFAULT_PAGE_PROCESSORS,
  NG_DOC_DEFAULT_PAGE_SKELETON,
  NgDocDefaultSearchEngine,
  provideMainPageProcessor,
  provideNgDocApp,
  providePageProcessor,
  providePageSkeleton,
  provideSearchEngine,
} from '@ng-doc/app';
import { provideMermaid } from '@ng-doc/app/providers/mermaid';
import { provideNgDocTexts } from '@ng-doc/app/providers/texts';
import { NG_DOC_TEXTS_FR } from '@ng-doc/app/texts/fr';
import { NG_DOC_ROUTING, provideNgDocContext } from '@ng-doc/generated';
import { provideThemeConfig } from '../../../core/src/public-api';
import { colorCodeProcessor } from './processors';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      [
        ...NG_DOC_ROUTING,
        { path: '', pathMatch: 'full', redirectTo: 'accueil' },
        { path: '**', redirectTo: 'accueil' },
      ],
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled',
      }),
    ),
    provideHttpClient(withInterceptorsFromDi()),
    provideNgDocContext(),
    provideNgDocApp(),
    provideMermaid(),
    provideNgDocTexts(NG_DOC_TEXTS_FR),
    provideSearchEngine(NgDocDefaultSearchEngine),
    providePageSkeleton(NG_DOC_DEFAULT_PAGE_SKELETON),
    provideMainPageProcessor(NG_DOC_DEFAULT_PAGE_PROCESSORS),
    providePageProcessor(colorCodeProcessor),
    provideThemeConfig({
      attributes: {
        themeAttr: 'data-cdk-theme',
        modeAttr: 'data-cdk-mode',
      },
    }),
  ],
};
