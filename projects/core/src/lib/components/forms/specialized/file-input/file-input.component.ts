import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  ModelSignal,
  Signal,
  WritableSignal,
  computed,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { AbstractControl } from '../../../../forms';

function formatByteSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} o`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} Ko`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

/**
 * Champ d'import de fichiers avec zone glisser-déposer accessible (`cdk-file-input`).
 *
 * Hérite de {@link AbstractControl} avec un modèle `readonly File[]`, vérifie
 * `maxFileSize` (en octets) et `maxFiles`, et permet la suppression individuelle.
 *
 * @example
 * ```html
 * <cdk-file-input
 *   label="Pièces jointes"
 *   accept=".pdf,.png,.jpg"
 *   [multiple]="true"
 *   [maxFiles]="5"
 *   [formField]="form.attachments"
 * />
 * ```
 */
@Component({
  selector: 'cdk-file-input',
  standalone: true,
  templateUrl: './file-input.component.html',
  styleUrl: './file-input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileInputComponent extends AbstractControl<readonly File[]> {
  private readonly fileElement: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('fileEl');

  /** Liste des fichiers sélectionnés. */
  public override readonly value: ModelSignal<readonly File[]> = model<readonly File[]>([]);

  /** Autorise la sélection de plusieurs fichiers. */
  public readonly multiple: InputSignal<boolean> = input<boolean>(false);

  /** Types MIME ou extensions acceptées (ex. `.pdf,image/*`). */
  public readonly accept: InputSignal<string> = input<string>('');

  /** Taille maximale autorisée par fichier en octets (`0` = illimité). */
  public readonly maxFileSize: InputSignal<number> = input<number>(0);

  /** Nombre maximal de fichiers autorisés (`0` = illimité). */
  public readonly maxFiles: InputSignal<number> = input<number>(0);

  /** Message principal affiché dans la zone de dépôt. */
  public readonly dropLabel: InputSignal<string> = input<string>(
    'Glissez vos fichiers ici ou cliquez pour parcourir',
  );

  /** Libellé du bouton de sélection. */
  public readonly buttonLabel: InputSignal<string> = input<string>('Parcourir');

  /** Indique si un glisser-déposer survole la zone. */
  public readonly isDragging: WritableSignal<boolean> = signal<boolean>(false);

  /** Erreur interne issue des contrôles `maxFileSize` / `maxFiles`. */
  public readonly internalError: WritableSignal<string> = signal<string>('');

  /** Erreur finale affichée (manuelle, interne ou issue de Signal Forms). */
  public readonly displayedError: Signal<string> = computed<string>(
    (): string => this.internalError() || this.resolvedError(),
  );

  /** Indique si une erreur est active sur le champ. */
  public readonly showError: Signal<boolean> = computed<boolean>(
    (): boolean => this.displayedError().length > 0,
  );

  /** Ouvre le sélecteur de fichiers natif. */
  public openDialog(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.fileElement()?.nativeElement.click();
  }

  /** Gère la sélection depuis le `<input type="file">`. */
  public onFileChange(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    const files: readonly File[] = target.files ? Array.from(target.files) : [];
    this.ingestFiles(files);
    target.value = '';
  }

  /** Gère le survol lors d'un glisser-déposer. */
  public onDragOver(event: DragEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    event.preventDefault();
    this.isDragging.set(true);
  }

  /** Réinitialise l'état visuel de survol. */
  public onDragLeave(): void {
    this.isDragging.set(false);
  }

  /** Gère le dépôt des fichiers dans la zone. */
  public onDrop(event: DragEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    event.preventDefault();
    this.isDragging.set(false);
    const files: readonly File[] = event.dataTransfer?.files
      ? Array.from(event.dataTransfer.files)
      : [];
    this.ingestFiles(files);
  }

  /** Retire un fichier par son index. */
  public removeFile(index: number): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.value.set(this.value().filter((_file: File, idx: number): boolean => idx !== index));
    this.internalError.set('');
    this.markAsTouched();
  }

  /** Formate la taille d'un fichier pour l'affichage. */
  public formatSize(bytes: number): string {
    return formatByteSize(bytes);
  }

  /** Place le focus clavier sur l'élément natif. */
  public override focus(options?: FocusOptions): void {
    this.fileElement()?.nativeElement.focus(options);
  }

  /** Réinitialise la liste de fichiers et les erreurs internes. */
  public override reset(): void {
    this.value.set([]);
    this.internalError.set('');
  }

  private ingestFiles(incoming: readonly File[]): void {
    if (incoming.length === 0) {
      return;
    }
    const maxBytes: number = this.maxFileSize();
    const oversized: File | undefined =
      maxBytes > 0 ? incoming.find((file: File): boolean => file.size > maxBytes) : undefined;
    if (oversized) {
      this.internalError.set(
        `Le fichier « ${oversized.name} » dépasse la limite de ${formatByteSize(maxBytes)}.`,
      );
      this.markAsTouched();
      return;
    }

    const merged: readonly File[] = this.multiple()
      ? [...this.value(), ...incoming]
      : [incoming[0]];
    const maxCount: number = this.maxFiles();
    if (this.multiple() && maxCount > 0 && merged.length > maxCount) {
      this.internalError.set(`Vous pouvez sélectionner au maximum ${maxCount} fichier(s).`);
      this.markAsTouched();
      return;
    }

    this.internalError.set('');
    this.value.set(merged);
    this.markAsTouched();
  }
}
