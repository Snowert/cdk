/*
 * Surface d'API publique de @cdk/core
 */

// Composants
export { BadgeComponent } from './lib/components/badge';
export type { BadgeVariant } from './lib/components/badge';

export { ButtonComponent } from './lib/components/button';
export type { ButtonType, ButtonVariant } from './lib/components/button';

export { CardComponent } from './lib/components/card';

export { InputComponent } from './lib/components/input';
export type { InputType } from './lib/components/input';

export { ModalComponent } from './lib/components/modal';

// Formulaires
export { AbstractControl, Validators } from './lib/forms';

// Services
export { OverlayService } from './lib/services';
export type { OverlayConfig, OverlayDialogRef } from './lib/services';

// Pipes
export { SafeHtmlPipe } from './lib/pipes';

// Utilitaires
export { generateUuidV4 } from './lib/utils';
export type { Uuid } from './lib/utils';
