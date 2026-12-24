import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import {
  FormFieldComponent,
  IconComponent,
  InputComponent,
  SlideToggleComponent,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-form-field-demo',
  standalone: true,
  imports: [FormFieldComponent, IconComponent, InputComponent, SlideToggleComponent],
  templateUrl: './form-field-demo.component.html',
  styleUrl: './form-field-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldDemoComponent {
  public readonly label: WritableSignal<string> = signal<string>('Domaine public');
  public readonly hint: WritableSignal<string> = signal<string>('Lettres minuscules et tirets uniquement');
  public readonly error: WritableSignal<string> = signal<string>('');
  public readonly required: WritableSignal<boolean> = signal<boolean>(true);
  public readonly invalid: WritableSignal<boolean> = signal<boolean>(false);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
  public readonly showSlots: WritableSignal<boolean> = signal<boolean>(true);

  public onInvalidToggle(next: boolean): void {
    this.invalid.set(next);
    if (next && !this.error()) {
      this.error.set('Ce nom de domaine est déjà utilisé.');
    }
  }
}
