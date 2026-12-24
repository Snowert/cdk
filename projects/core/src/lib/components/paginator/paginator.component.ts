import {
  ChangeDetectionStrategy,
  Component,
  InputSignal,
  ModelSignal,
  OutputEmitterRef,
  Signal,
  computed,
  input,
  model,
  output,
} from '@angular/core';

/**
 * Événement émis lors d'un changement de page ou de taille de page sur `cdk-paginator`.
 */
export interface PageEvent {
  /** Index de page (base 0). */
  readonly pageIndex: number;
  /** Nombre d'éléments affichés par page. */
  readonly pageSize: number;
  /** Nombre total d'éléments. */
  readonly length: number;
}

/**
 * Barre de pagination accessible pour tableaux et listes volumineuses.
 *
 * @example
 * ```html
 * <cdk-paginator
 *   [length]="42"
 *   [(pageIndex)]="page"
 *   [(pageSize)]="size"
 *   (pageChanged)="onPage($event)"
 * />
 * ```
 */
@Component({
  selector: 'cdk-paginator',
  standalone: true,
  templateUrl: './paginator.component.html',
  styleUrl: './paginator.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginatorComponent {
  /** Nombre total d'éléments paginés. */
  public readonly length: InputSignal<number> = input<number>(0);

  /** Taille de page courante synchronisée en bidirectionnel. */
  public readonly pageSize: ModelSignal<number> = model<number>(10);

  /** Index de page courant (base 0) synchronisé en bidirectionnel. */
  public readonly pageIndex: ModelSignal<number> = model<number>(0);

  /** Options proposées dans le sélecteur de taille de page. */
  public readonly pageSizeOptions: InputSignal<readonly number[]> = input<readonly number[]>([
    5, 10, 25, 50, 100,
  ]);

  /** Désactive l'ensemble des contrôles de pagination. */
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  /** Affiche les boutons d'accès direct à la première et dernière page. */
  public readonly showFirstLastButtons: InputSignal<boolean> = input<boolean>(true);

  /** Émis à chaque changement de page ou de taille de page. */
  public readonly pageChanged: OutputEmitterRef<PageEvent> = output<PageEvent>();

  /** Options de taille de page garantissant la présence de `pageSize()`. */
  public readonly resolvedPageSizeOptions: Signal<readonly number[]> = computed<readonly number[]>(
    (): readonly number[] => {
      const current: number = Math.max(1, this.pageSize());
      const merged: ReadonlySet<number> = new Set<number>([
        ...this.pageSizeOptions().filter((value: number): boolean => value > 0),
        current,
      ]);
      return [...merged].sort((a: number, b: number): number => a - b);
    },
  );

  /** Nombre total de pages calculé. */
  public readonly totalPages: Signal<number> = computed<number>((): number => {
    const size: number = Math.max(1, this.pageSize());
    return Math.max(1, Math.ceil(Math.max(0, this.length()) / size));
  });

  /** Index effectif borné entre `0` et `totalPages - 1`. */
  public readonly safeIndex: Signal<number> = computed<number>((): number =>
    Math.min(this.totalPages() - 1, Math.max(0, this.pageIndex())),
  );

  /** Texte récapitulatif `début–fin sur total`. */
  public readonly rangeLabel: Signal<string> = computed<string>((): string => {
    const total: number = Math.max(0, this.length());
    if (total === 0) {
      return '0 sur 0';
    }
    const size: number = Math.max(1, this.pageSize());
    const start: number = this.safeIndex() * size + 1;
    const end: number = Math.min(total, start + size - 1);
    return `${start}–${end} sur ${total}`;
  });

  /** Indique si la navigation vers une page précédente est possible. */
  public readonly hasPrevious: Signal<boolean> = computed<boolean>(
    (): boolean => this.safeIndex() > 0,
  );

  /** Indique si la navigation vers une page suivante est possible. */
  public readonly hasNext: Signal<boolean> = computed<boolean>(
    (): boolean => this.safeIndex() < this.totalPages() - 1,
  );

  /** Navigue vers l'index de page demandé. */
  public goToPage(index: number): void {
    if (this.disabled()) {
      return;
    }
    const next: number = Math.min(this.totalPages() - 1, Math.max(0, index));
    if (next === this.pageIndex()) {
      return;
    }
    this.pageIndex.set(next);
    this.emitChange(next, this.pageSize());
  }

  /** Change la taille de page et revient à la première page. */
  public onPageSizeChange(event: Event): void {
    if (this.disabled()) {
      return;
    }
    const target: HTMLSelectElement = event.target as HTMLSelectElement;
    const nextSize: number = Math.max(1, Number(target.value));
    this.pageSize.set(nextSize);
    this.pageIndex.set(0);
    this.emitChange(0, nextSize);
  }

  private emitChange(pageIndex: number, pageSize: number): void {
    this.pageChanged.emit({
      pageIndex,
      pageSize,
      length: this.length(),
    });
  }
}
