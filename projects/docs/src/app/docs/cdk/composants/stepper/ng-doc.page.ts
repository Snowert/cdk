import { NgDocPage } from '@ng-doc/core';
import { StepComponent, StepperComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { StepperDemoComponent } from './demos';

const StepperPage: NgDocPage = {
  title: 'Assistant par étapes',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 2,
  imports: [StepComponent],
  demos: {
    StepperDemoComponent,
  },
  playgrounds: {
    StepperPlayground: {
      target: StepperComponent,
      template: `<ng-doc-selector>
  <cdk-step label="Identité" description="Informations générales" [completed]="true">
    <p style="margin:0;">Contenu de l'étape 1.</p>
  </cdk-step>
  <cdk-step label="Configuration" description="Options du projet">
    <p style="margin:0;">Contenu de l'étape 2.</p>
  </cdk-step>
  <cdk-step label="Validation" [optional]="true">
    <p style="margin:0;">Contenu de l'étape 3.</p>
  </cdk-step>
</ng-doc-selector>`,
      defaults: {
        linear: false,
        orientation: 'horizontal',
        selectedIndex: 0,
      },
    },
  },
};

export default StepperPage;
