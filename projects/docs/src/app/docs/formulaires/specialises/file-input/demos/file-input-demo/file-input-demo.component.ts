import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  BadgeComponent,
  FileInputComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-file-input-demo',
  standalone: true,
  imports: [BadgeComponent, FileInputComponent, SlideToggleComponent],
  templateUrl: './file-input-demo.component.html',
  styleUrl: './file-input-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileInputDemoComponent {
  public readonly files: WritableSignal<readonly File[]> = signal<readonly File[]>([]);
  public readonly multiple: WritableSignal<boolean> = signal<boolean>(true);
  public readonly readonly: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
}
