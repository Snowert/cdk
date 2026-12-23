import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import { CardComponent, InputComponent, SafeHtmlPipe } from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-safe-html-demo',
  standalone: true,
  imports: [CardComponent, InputComponent, SafeHtmlPipe],
  templateUrl: './safe-html-demo.component.html',
  styleUrl: './safe-html-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SafeHtmlDemoComponent {
  public readonly rawHtml: WritableSignal<string> = signal<string>(
    '<strong>Texte formaté</strong> <img src=x onerror="alert(1)" /> — <em>sécurisé</em>',
  );
}
