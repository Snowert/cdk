import { NgDocConfiguration } from '@ng-doc/builder';

const config: NgDocConfiguration = {
  docsPath: 'projects/docs/src/app/docs',
  tsConfig: 'projects/docs/tsconfig.app.json',
  guide: {
    anchorHeadings: ['h1', 'h2', 'h3'],
  },
  shiki: {
    themes: {
      light: 'github-light',
      dark: 'github-dark',
    },
  },
};

export default config;
