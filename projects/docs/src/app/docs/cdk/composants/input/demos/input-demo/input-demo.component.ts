import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import { FieldTree, FormField, SchemaPathTree, disabled, form } from '@angular/forms/signals';
import { InputComponent, Validators } from '../../../../../../../../../core/src/public-api';

interface InputDemoModel {
  readonly projectName: string;
  readonly email: string;
  readonly systemCode: string;
}

@Component({
  selector: 'docs-input-demo',
  standalone: true,
  imports: [InputComponent, FormField],
  templateUrl: './input-demo.component.html',
  styleUrl: './input-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputDemoComponent {
  private readonly formModel: WritableSignal<InputDemoModel> = signal<InputDemoModel>({
    projectName: '',
    email: 'adresse-invalide',
    systemCode: 'cdk-core-prod',
  });

  public readonly demoForm: FieldTree<InputDemoModel> = form<InputDemoModel>(
    this.formModel,
    (path: SchemaPathTree<InputDemoModel>): void => {
      Validators.required(path.projectName);
      Validators.minLength(path.projectName, 3);
      Validators.required(path.email);
      Validators.email(path.email);
      disabled(path.systemCode, { when: (): boolean => true });
    },
  );

  public constructor() {
    this.demoForm.email().markAsTouched();
  }
}
