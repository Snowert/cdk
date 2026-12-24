import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import { FieldTree, FormField, form } from '@angular/forms/signals';
import {
  BadgeComponent,
  ButtonComponent,
  InputComponent,
  SlideToggleComponent,
  Validators,
} from '../../../../../../../../../core/src/public-api';

interface InputDemoModel {
  readonly projectName: string;
  readonly email: string;
  readonly password: string;
  readonly phone: string;
  readonly website: string;
}

@Component({
  selector: 'docs-input-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonComponent, FormField, InputComponent, SlideToggleComponent],
  templateUrl: './input-demo.component.html',
  styleUrl: './input-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputDemoComponent {
  public readonly clearable: WritableSignal<boolean> = signal<boolean>(true);
  public readonly model: WritableSignal<InputDemoModel> = signal<InputDemoModel>({
    projectName: '',
    email: '',
    password: '',
    phone: '',
    website: '',
  });

  public readonly profileForm: FieldTree<InputDemoModel> = form(
    this.model,
    (schema): void => {
      Validators.required(schema.projectName);
      Validators.minLength(schema.projectName, 3);
      Validators.required(schema.email);
      Validators.email(schema.email);
    },
  );

  public markAllTouched(): void {
    this.profileForm.projectName().markAsTouched();
    this.profileForm.email().markAsTouched();
  }

  public reset(): void {
    this.model.set({ projectName: '', email: '', password: '', phone: '', website: '' });
  }
}
