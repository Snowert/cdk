import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  SlideToggleComponent,
  TextareaComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-textarea-demo',
  standalone: true,
  imports: [SlideToggleComponent, TextareaComponent],
  templateUrl: './textarea-demo.component.html',
  styleUrl: './textarea-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaDemoComponent {
  public readonly notes: WritableSignal<string> = signal<string>(
    'Rapport de grande marée : coefficient 108 observé sur la côte.',
  );
  public readonly autoResize: WritableSignal<boolean> = signal<boolean>(true);
  public readonly showCounter: WritableSignal<boolean> = signal<boolean>(true);
  public readonly readonly: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
}
