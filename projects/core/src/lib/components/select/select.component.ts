import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  InputSignal,
  ModelSignal,
  Signal,
  TemplateRef,
  ViewContainerRef,
  WritableSignal,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { filter, merge, take } from 'rxjs';
import { AbstractSelectionControl, SelectOption } from '../../forms';
import { FormFieldComponent } from '../form-field';

/**
 * Liste déroulante accessible (`role="listbox"`) héritant de {@link AbstractSelectionControl}.
 *
 * S'appuie sur `@angular/cdk/overlay` pour le positionnement adaptatif, le repli au bord
 * du viewport, la fermeture par `Escape` ou clic extérieur, et sur {@link FormFieldComponent}.
 *
 * @example
 * ```html
 * <cdk-select
 *   label="Région"
 *   placeholder="Choisir une région"
 *   [options]="regions"
 *   [formField]="form.region"
 * />
 * ```
 */
@Component({
  selector: 'cdk-select',
  standalone: true,
  imports: [FormFieldComponent],
  templateUrl: './select.component.html',
  styleUrl: './select.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectComponent extends AbstractSelectionControl<string> {
  private readonly overlay: Overlay = inject(Overlay);
  private readonly vcr: ViewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly triggerElement: Signal<ElementRef<HTMLButtonElement> | undefined> =
    viewChild<ElementRef<HTMLButtonElement>>('triggerEl');
  private readonly panelTemplate: Signal<TemplateRef<unknown> | undefined> =
    viewChild<TemplateRef<unknown>>('panelTpl');
  private readonly overlayRef: WritableSignal<OverlayRef | null> = signal<OverlayRef | null>(null);

  /** Valeur sélectionnée synchronisée avec `[formField]` ou `[(value)]`. */
  public override readonly value: ModelSignal<string> = model<string>('');

  /** Texte indicatif affiché lorsqu'aucune option n'est sélectionnée. */
  public readonly placeholder: InputSignal<string> = input<string>('Sélectionner…');

  /** Indique si la liste déroulante est actuellement ouverte. */
  public readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);

  /** Index de l'option surlignée lors de la navigation clavier. */
  public readonly highlightedIndex: WritableSignal<number> = signal<number>(-1);

  public constructor() {
    super();
    this.destroyRef.onDestroy((): void => {
      this.closePanel();
    });
  }

  /** Ouvre ou referme le panneau déroulant. */
  public togglePanel(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    if (this.isOpen()) {
      this.closePanel();
    } else {
      this.openPanel();
    }
  }

  /** Ouvre le panneau positionné sous le déclencheur via `@angular/cdk/overlay`. */
  public openPanel(): void {
    const trigger: ElementRef<HTMLButtonElement> | undefined = this.triggerElement();
    const template: TemplateRef<unknown> | undefined = this.panelTemplate();
    if (!trigger || !template || this.overlayRef() || this.disabled() || this.readonly()) {
      return;
    }
    const width: number = trigger.nativeElement.closest('.cdk-form-field__control')?.getBoundingClientRect().width
      ?? trigger.nativeElement.getBoundingClientRect().width;
    const overlayRef: OverlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      width: `${Math.round(width)}px`,
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(trigger.nativeElement.closest('.cdk-form-field__control') ?? trigger.nativeElement)
        .withPositions([
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
          { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
        ]),
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });
    overlayRef.attach(new TemplatePortal(template, this.vcr));
    this.overlayRef.set(overlayRef);
    this.isOpen.set(true);
    const currentIdx: number = this.options().findIndex(
      (opt: SelectOption<string>): boolean => opt.value === this.value(),
    );
    this.highlightedIndex.set(currentIdx);

    merge(
      overlayRef.backdropClick(),
      overlayRef.keydownEvents().pipe(filter((event: KeyboardEvent): boolean => event.key === 'Escape')),
    )
      .pipe(take(1))
      .subscribe((): void => {
        this.closePanel();
        this.markAsTouched();
        this.focus();
      });
  }

  /** Referme immédiatement le panneau déroulant. */
  public closePanel(): void {
    const ref: OverlayRef | null = this.overlayRef();
    if (ref) {
      ref.dispose();
      this.overlayRef.set(null);
    }
    this.isOpen.set(false);
  }

  /** Sélectionne une option et referme la liste. */
  public choose(option: SelectOption<string>): void {
    if (option.disabled) {
      return;
    }
    this.selectOption(option);
    this.closePanel();
    this.focus();
  }

  /** Gère les raccourcis clavier (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`). */
  public onTriggerKeydown(event: KeyboardEvent): void {
    const opts: readonly SelectOption<string>[] = this.options();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.openPanel();
      } else if (opts.length > 0) {
        this.highlightedIndex.update((idx: number): number => (idx + 1) % opts.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.openPanel();
      } else if (opts.length > 0) {
        this.highlightedIndex.update((idx: number): number => (idx <= 0 ? opts.length - 1 : idx - 1));
      }
    } else if (event.key === 'Enter' && this.isOpen()) {
      const target: SelectOption<string> | undefined = opts[this.highlightedIndex()];
      if (target && !target.disabled) {
        event.preventDefault();
        this.choose(target);
      }
    }
  }

  /** Place le focus clavier sur le déclencheur. */
  public override focus(options?: FocusOptions): void {
    this.triggerElement()?.nativeElement.focus(options);
  }

  /** Réinitialise la sélection à une chaîne vide. */
  public override reset(): void {
    this.value.set('');
  }
}
