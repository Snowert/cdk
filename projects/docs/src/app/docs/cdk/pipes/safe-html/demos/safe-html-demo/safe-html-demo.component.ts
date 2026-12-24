import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  ButtonComponent,
  CardComponent,
  InputComponent,
  SafeHtmlPipe,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

type SafeHtmlPreset = 'safe' | 'script' | 'onerror';

@Component({
  selector: 'docs-safe-html-demo',
  standalone: true,
  imports: [ButtonComponent, CardComponent, InputComponent, SafeHtmlPipe, SlideToggleComponent],
  templateUrl: './safe-html-demo.component.html',
  styleUrl: './safe-html-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SafeHtmlDemoComponent {
  public readonly rawHtml: WritableSignal<string> = signal<string>(
    '<strong>Texte formaté</strong> <img src=x onerror="alert(1)" /> — <em>sécurisé</em>',
  );
  public readonly trustHtml: WritableSignal<boolean> = signal<boolean>(false);

  public applyPreset(kind: SafeHtmlPreset): void {
    this.trustHtml.set(false);
    switch (kind) {
      case 'safe':
        this.rawHtml.set('<strong>Texte riche</strong> avec <em>mise en forme</em>.');
        break;
      case 'script':
        this.rawHtml.set('Contenu visible <script>alert("xss")</script> <strong>filtré</strong>.');
        break;
      case 'onerror':
      default:
        this.rawHtml.set('Image neutralisée : <img src=x onerror="alert(1)" alt="test" />');
        break;
    }
  }
}
