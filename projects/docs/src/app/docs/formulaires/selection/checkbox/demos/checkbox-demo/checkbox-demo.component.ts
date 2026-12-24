import { ChangeDetectionStrategy, Component, WritableSignal, signal } from '@angular/core';
import { FieldTree, FormField, form } from '@angular/forms/signals';
import {
  BadgeComponent,
  BooleanLabelPosition,
  ButtonToggleComponent,
  CheckboxComponent,
  SelectOption,
  SlideToggleComponent,
  Validators,
} from '../../../../../../../../../core/src/public-api';

interface ConsentModel {
  readonly acceptTerms: boolean;
}

@Component({
  selector: 'docs-checkbox-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonToggleComponent,
    CheckboxComponent,
    FormField,
    SlideToggleComponent,
  ],
  templateUrl: './checkbox-demo.component.html',
  styleUrl: './checkbox-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxDemoComponent {
  public readonly partial: WritableSignal<boolean> = signal<boolean>(true);
  public readonly disabled: WritableSignal<boolean> = signal<boolean>(false);
  public readonly labelPosition: WritableSignal<BooleanLabelPosition> =
    signal<BooleanLabelPosition>('after');

  public readonly positionOptions: readonly SelectOption<string>[] = [
    { value: 'after', label: 'Après' },
    { value: 'before', label: 'Avant' },
  ];

  public readonly model: WritableSignal<ConsentModel> = signal<ConsentModel>({
    acceptTerms: false,
  });

  public readonly consentForm: FieldTree<ConsentModel> = form(this.model, (schema): void => {
    Validators.required(schema.acceptTerms);
  });

  public onPositionChange(next: string): void {
    this.labelPosition.set(next === 'before' ? 'before' : 'after');
  }
}
