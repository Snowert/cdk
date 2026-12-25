import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  DestroyRef,
  Directive,
  ElementRef,
  InputSignal,
  TemplateRef,
  ViewContainerRef,
  WritableSignal,
  inject,
  input,
  signal,
} from '@angular/core';
import { filter, merge, take } from 'rxjs';

/**
 * Directive déclenchant l'ouverture d'un `<ng-template>` contenant un `<cdk-menu>` via `@angular/cdk/overlay`.
 *
 * @example
 * ```html
 * <cdk-button [cdkMenuTriggerFor]="menuTpl">Actions</cdk-button>
 * <ng-template #menuTpl>
 *   <cdk-menu [items]="items" (itemSelected)="onSelect($event)" />
 * </ng-template>
 * ```
 */
@Directive({
  selector: '[cdkMenuTriggerFor]',
  standalone: true,
  host: {
    'aria-haspopup': 'menu',
    '[attr.aria-expanded]': 'isOpen()',
    '(click)': 'toggle()',
  },
})
export class MenuTriggerDirective {
  private readonly elementRef: ElementRef<HTMLElement> = inject(ElementRef<HTMLElement>);
  private readonly overlay: Overlay = inject(Overlay);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly overlayRef: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(null);

  /** Modèle Angular contenant généralement `<cdk-menu>`. */
  public readonly cdkMenuTriggerFor: InputSignal<TemplateRef<unknown>> =
    input.required<TemplateRef<unknown>>();

  /** Indique si le menu overlay est actuellement ouvert. */
  public readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

  public constructor() {
    this.destroyRef.onDestroy((): void => {
      this.close();
    });
  }

  /** Bascule l'ouverture et la fermeture du menu. */
  public toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /** Ouvre le menu ancré à l'élément déclencheur. */
  public open(): void {
    if (this.overlayRef()) {
      return;
    }
    const overlayRef: OverlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(this.elementRef)
        .withPositions([
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
          { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 4 },
          { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
        ]),
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });
    overlayRef.attach(new TemplatePortal(this.cdkMenuTriggerFor(), this.vcr));
    this.overlayRef.set(overlayRef);
    this.isOpen.set(true);

    queueMicrotask((): void => {
      const firstItem: HTMLElement | null = overlayRef.overlayElement.querySelector<HTMLElement>(
        '[role="menuitem"]:not(:disabled)',
      );
      firstItem?.focus();
    });

    merge(
      overlayRef.backdropClick(),
      overlayRef.keydownEvents().pipe(filter((event: KeyboardEvent): boolean => event.key === 'Escape')),
    )
      .pipe(take(1))
      .subscribe((event: MouseEvent | KeyboardEvent): void => {
        const shouldRestoreFocus: boolean = event instanceof KeyboardEvent;
        this.close();
        if (shouldRestoreFocus) {
          const hostEl: HTMLElement = this.elementRef.nativeElement;
          const focusTarget: HTMLElement | null =
            hostEl.matches('button, a, [tabindex]')
              ? hostEl
              : hostEl.querySelector<HTMLElement>('button, a, [tabindex]:not([tabindex="-1"])');
          focusTarget?.focus();
        }
      });
  }

  /** Referme immédiatement le menu overlay. */
  public close(): void {
    const ref: OverlayRef | null = this.overlayRef();
    if (ref) {
      ref.dispose();
      this.overlayRef.set(null);
    }
    this.isOpen.set(false);
  }
}
