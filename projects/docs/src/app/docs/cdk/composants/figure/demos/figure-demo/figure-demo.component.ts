import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  WritableSignal,
  computed,
  signal,
} from '@angular/core';
import {
  ButtonToggleComponent,
  FigureCaptionAlign,
  FigureCaptionComponent,
  FigureCaptionPosition,
  FigureComponent,
  InputComponent,
  SelectOption,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

type FigureContentMode = 'illustration' | 'code' | 'quote';

const DEMO_FIGURE_DATA_URI: string =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360">' +
      '<defs>' +
      '<linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#1d4ed8"/>' +
      '<stop offset="55%" stop-color="#0f766e"/>' +
      '<stop offset="100%" stop-color="#115e59"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect width="800" height="360" fill="url(#sky)"/>' +
      '<circle cx="650" cy="96" r="54" fill="rgba(255,255,255,0.2)"/>' +
      '<path d="M0 264 L190 154 L360 232 L540 120 L800 246 L800 360 L0 360 Z" fill="rgba(255,255,255,0.18)"/>' +
      '<path d="M0 298 L220 206 L410 272 L610 184 L800 282 L800 360 L0 360 Z" fill="rgba(15,23,42,0.34)"/>' +
      '<text x="40" y="64" fill="#ffffff" font-family="system-ui,sans-serif" font-size="26" font-weight="600">Socle Angular CDK</text>' +
      '<text x="40" y="96" fill="rgba(255,255,255,0.86)" font-family="system-ui,sans-serif" font-size="16">Thèmes technique &amp; organique × clair / sombre</text>' +
      '</svg>',
  );

@Component({
  selector: 'docs-figure-demo',
  standalone: true,
  imports: [
    ButtonToggleComponent,
    FigureCaptionComponent,
    FigureComponent,
    InputComponent,
    SlideToggleComponent,
  ],
  templateUrl: './figure-demo.component.html',
  styleUrl: './figure-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FigureDemoComponent {
  public readonly contentMode: WritableSignal<FigureContentMode> =
    signal<FigureContentMode>('illustration');
  public readonly captionPosition: WritableSignal<FigureCaptionPosition> =
    signal<FigureCaptionPosition>('bottom');
  public readonly captionAlign: WritableSignal<FigureCaptionAlign> =
    signal<FigureCaptionAlign>('start');
  public readonly bordered: WritableSignal<boolean> = signal<boolean>(true);
  public readonly elevated: WritableSignal<boolean> = signal<boolean>(true);
  public readonly useCaptionComponent: WritableSignal<boolean> = signal<boolean>(true);
  public readonly caption: WritableSignal<string> = signal<string>(
    'Figure 1 — Illustration vectorielle embarquée avec adaptation automatique au thème actif.',
  );
  public readonly cite: WritableSignal<string> = signal<string>('Documentation @cdk/core');

  public readonly contentModeOptions: readonly SelectOption<string>[] = [
    { value: 'illustration', label: 'Illustration' },
    { value: 'code', label: 'Code' },
    { value: 'quote', label: 'Citation' },
  ];

  public readonly positionOptions: readonly SelectOption<string>[] = [
    { value: 'bottom', label: 'En bas (bottom)' },
    { value: 'top', label: 'En haut (top)' },
  ];

  public readonly alignOptions: readonly SelectOption<string>[] = [
    { value: 'start', label: 'Début' },
    { value: 'center', label: 'Centré' },
    { value: 'end', label: 'Fin' },
  ];

  public readonly activeSrc: Signal<string> = computed<string>((): string => {
    return this.contentMode() === 'illustration' ? DEMO_FIGURE_DATA_URI : '';
  });

  public readonly activeSimpleCaption: Signal<string> = computed<string>((): string => {
    return this.useCaptionComponent() ? '' : this.caption();
  });

  public readonly codeSample: string =
    `<cdk-figure src="/assets/schema.svg" alt="Flux CDK">\n` +
    `  <cdk-figure-caption align="center" cite="MDN Web Docs">\n` +
    `    Conteneur sémantique autonome.\n` +
    `  </cdk-figure-caption>\n` +
    `</cdk-figure>`;

  public onContentModeChange(next: string): void {
    if (next === 'illustration' || next === 'code' || next === 'quote') {
      this.contentMode.set(next);
    }
  }

  public onPositionChange(next: string): void {
    if (next === 'top' || next === 'bottom') {
      this.captionPosition.set(next);
    }
  }

  public onAlignChange(next: string): void {
    if (next === 'start' || next === 'center' || next === 'end') {
      this.captionAlign.set(next);
    }
  }
}
