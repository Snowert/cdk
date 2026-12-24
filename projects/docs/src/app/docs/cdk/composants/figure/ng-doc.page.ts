import { NgDocPage } from '@ng-doc/core';
import { FigureCaptionComponent, FigureComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { FigureDemoComponent } from './demos';

const DEMO_ILLUSTRATION_DATA_URI: string =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320">' +
      '<defs>' +
      '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#0f766e"/>' +
      '<stop offset="100%" stop-color="#1e40af"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect width="640" height="320" fill="url(#bg)"/>' +
      '<circle cx="510" cy="96" r="56" fill="rgba(255,255,255,0.18)"/>' +
      '<path d="M0 248 L160 156 L300 220 L440 128 L640 232 L640 320 L0 320 Z" fill="rgba(255,255,255,0.22)"/>' +
      '<path d="M0 274 L180 198 L350 250 L500 176 L640 260 L640 320 L0 320 Z" fill="rgba(15,23,42,0.34)"/>' +
      '<text x="32" y="56" fill="#ffffff" font-family="system-ui,sans-serif" font-size="22" font-weight="600">CDK Figure</text>' +
      '<text x="32" y="84" fill="rgba(255,255,255,0.85)" font-family="system-ui,sans-serif" font-size="14">Conteneur sémantique &lt;figure&gt; + &lt;figcaption&gt;</text>' +
      '</svg>',
  );

const FigurePage: NgDocPage = {
  title: 'Figure',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 16,
  imports: [FigureCaptionComponent],
  demos: {
    FigureDemoComponent,
  },
  playgrounds: {
    FigurePlayground: {
      target: FigureComponent,
      template: `<ng-doc-selector></ng-doc-selector>`,
      defaults: {
        src: DEMO_ILLUSTRATION_DATA_URI,
        alt: 'Illustration géométrique représentant le composant Figure',
        loading: 'lazy',
        caption: 'Figure 1 — Illustration vectorielle embarquée dans un conteneur sémantique.',
        captionPosition: 'bottom',
        captionAlign: 'start',
        bordered: true,
        elevated: true,
        aspectRatio: '2 / 1',
        ariaLabel: '',
      },
    },
  },
};

export default FigurePage;
