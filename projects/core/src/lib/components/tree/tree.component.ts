import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InputSignal,
  ModelSignal,
  OutputEmitterRef,
  Signal,
  WritableSignal,
  computed,
  input,
  model,
  output,
  signal,
  viewChildren,
} from '@angular/core';

/**
 * Nœud hiérarchique consommé par {@link TreeComponent}.
 */
export interface TreeNode {
  /** Identifiant unique du nœud. */
  readonly key: string;
  /** Libellé affiché à l'utilisateur. */
  readonly label: string;
  /** Enfants éventuels du nœud. */
  readonly children?: readonly TreeNode[];
  /** Désactive la sélection du nœud. */
  readonly disabled?: boolean;
}

/**
 * Représentation aplatie d'un nœud visible dans l'arborescence.
 */
export interface FlatTreeItem {
  /** Nœud source. */
  readonly node: TreeNode;
  /** Niveau de profondeur (`0` pour la racine). */
  readonly level: number;
  /** Indique si le nœud possède au moins un enfant. */
  readonly hasChildren: boolean;
  /** Indique si le nœud est actuellement déplié. */
  readonly expanded: boolean;
}

function flattenNodes(
  nodes: readonly TreeNode[],
  expandedKeys: ReadonlySet<TreeNode['key']>,
  level: number,
): readonly FlatTreeItem[] {
  const result: readonly FlatTreeItem[] = nodes.flatMap((node: TreeNode): readonly FlatTreeItem[] => {
    const children: readonly TreeNode[] = node.children ?? [];
    const hasChildren: boolean = children.length > 0;
    const expanded: boolean = hasChildren && expandedKeys.has(node.key);
    const current: FlatTreeItem = { node, level, hasChildren, expanded };
    return expanded
      ? [current, ...flattenNodes(children, expandedKeys, level + 1)]
      : [current];
  });
  return result;
}

function collectExpandableKeys(nodes: readonly TreeNode[]): readonly TreeNode['key'][] {
  return nodes.flatMap((node: TreeNode): readonly TreeNode['key'][] => {
    const children: readonly TreeNode[] = node.children ?? [];
    return children.length > 0
      ? [node.key, ...collectExpandableKeys(children)]
      : [];
  });
}

/**
 * Arborescence hiérarchique accessible (`role="tree"` / `role="treeitem"`).
 *
 * @example
 * ```html
 * <cdk-tree [nodes]="folders" [(selectedKey)]="activeNode" ariaLabel="Dossiers" />
 * ```
 */
@Component({
  selector: 'cdk-tree',
  standalone: true,
  templateUrl: './tree.component.html',
  styleUrl: './tree.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeComponent {
  /** Nœuds racines de l'arborescence. */
  public readonly nodes: InputSignal<readonly TreeNode[]> = input<readonly TreeNode[]>([]);

  /** Clé du nœud actuellement sélectionné. */
  public readonly selectedKey: ModelSignal<TreeNode['key'] | null> = model<TreeNode['key'] | null>(
    null,
  );

  /** Libellé accessible associé au rôle `tree`. */
  public readonly ariaLabel: InputSignal<string> = input<string>('Arborescence');

  /** Émis lorsqu'un nœud est sélectionné. */
  public readonly nodeSelected: OutputEmitterRef<TreeNode> = output<TreeNode>();

  private readonly labelButtons: Signal<readonly ElementRef<HTMLButtonElement>[]> =
    viewChildren<ElementRef<HTMLButtonElement>>('treeLabelBtn');

  private readonly expandedKeys: WritableSignal<ReadonlySet<TreeNode['key']>> = signal<
    ReadonlySet<TreeNode['key']>
  >(new Set<TreeNode['key']>());

  private readonly focusedIndex: WritableSignal<number> = signal<number>(0);

  /** Liste aplatie des nœuds visibles selon l'état d'expansion. */
  public readonly visibleItems: Signal<readonly FlatTreeItem[]> = computed<readonly FlatTreeItem[]>(
    (): readonly FlatTreeItem[] => flattenNodes(this.nodes(), this.expandedKeys(), 0),
  );

  /** Index borné de l'élément recevant `tabindex="0"` (roving tabindex). */
  public readonly activeFocusIndex: Signal<number> = computed<number>((): number => {
    const count: number = this.visibleItems().length;
    if (count === 0) {
      return 0;
    }
    return Math.min(Math.max(0, this.focusedIndex()), count - 1);
  });

  /** Déplie ou replie un nœud possédant des enfants. */
  public toggle(key: TreeNode['key']): void {
    this.expandedKeys.update((current: ReadonlySet<TreeNode['key']>): ReadonlySet<TreeNode['key']> => {
      if (current.has(key)) {
        return new Set<TreeNode['key']>(
          [...current].filter((item: TreeNode['key']): boolean => item !== key),
        );
      }
      return new Set<TreeNode['key']>([...current, key]);
    });
  }

  /** Déplie l'ensemble des nœuds de l'arborescence. */
  public expandAll(): void {
    this.expandedKeys.set(new Set<TreeNode['key']>(collectExpandableKeys(this.nodes())));
  }

  /** Replie l'ensemble des nœuds de l'arborescence. */
  public collapseAll(): void {
    this.expandedKeys.set(new Set<TreeNode['key']>());
  }

  /** Sélectionne un nœud actif. */
  public selectNode(item: FlatTreeItem, index?: number): void {
    if (item.node.disabled) {
      return;
    }
    if (index !== undefined) {
      this.focusedIndex.set(index);
    }
    this.selectedKey.set(item.node.key);
    this.nodeSelected.emit(item.node);
  }

  /** Gère la navigation clavier WAI-ARIA (`ArrowDown`, `ArrowUp`, `ArrowRight`, `ArrowLeft`, `Home`, `End`). */
  public onItemKeydown(event: KeyboardEvent, index: number, item: FlatTreeItem): void {
    const items: readonly FlatTreeItem[] = this.visibleItems();
    if (items.length === 0) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusItem(Math.min(items.length - 1, index + 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusItem(Math.max(0, index - 1));
        break;
      case 'Home':
        event.preventDefault();
        this.focusItem(0);
        break;
      case 'End':
        event.preventDefault();
        this.focusItem(items.length - 1);
        break;
      case 'ArrowRight':
        if (item.hasChildren) {
          event.preventDefault();
          if (!item.expanded) {
            this.toggle(item.node.key);
          } else {
            this.focusItem(Math.min(items.length - 1, index + 1));
          }
        }
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (item.hasChildren && item.expanded) {
          this.toggle(item.node.key);
        } else if (item.level > 0) {
          const parentIdx: number = this.findParentIndex(items, index, item.level - 1);
          if (parentIdx >= 0) {
            this.focusItem(parentIdx);
          }
        }
        break;
      default:
        break;
    }
  }

  private focusItem(index: number): void {
    this.focusedIndex.set(index);
    this.labelButtons()[index]?.nativeElement.focus();
  }

  private findParentIndex(
    items: readonly FlatTreeItem[],
    startIndex: number,
    targetLevel: number,
  ): number {
    for (const offset of Array.from({ length: startIndex }, (_unused: unknown, i: number): number => startIndex - 1 - i)) {
      if (items[offset]?.level === targetLevel) {
        return offset;
      }
    }
    return -1;
  }
}
