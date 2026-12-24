import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  WritableSignal,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  BadgeComponent,
  BadgeVariant,
  ButtonComponent,
  ButtonToggleComponent,
  CardComponent,
  DividerComponent,
  InputComponent,
  SelectOption,
} from '../../../../../../../core/src/public-api';
import {
  ALL_RECOMMENDATIONS,
  DECISION_TREE,
  DecisionNode,
  DecisionOption,
  DecisionQuestionNode,
  DecisionRecommendation,
  ElementKind,
  ElementKindFilter,
} from './decision-tree.data';

interface TrailStep {
  readonly index: number;
  readonly questionTitle: string;
  readonly chosenLabel: string;
}

const KIND_LABELS: Readonly<Record<ElementKind, string>> = {
  component: 'Composant',
  directive: 'Directive',
  service: 'Service',
  pipe: 'Pipe',
  form: 'Formulaire',
};

const KIND_VARIANTS: Readonly<Record<ElementKind, BadgeVariant>> = {
  component: 'info',
  directive: 'warning',
  service: 'success',
  pipe: 'info',
  form: 'success',
};

@Component({
  selector: 'docs-decision-tree-demo',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonComponent,
    ButtonToggleComponent,
    CardComponent,
    DividerComponent,
    InputComponent,
    RouterLink,
  ],
  templateUrl: './decision-tree-demo.component.html',
  styleUrl: './decision-tree-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DecisionTreeDemoComponent {
  public readonly path: WritableSignal<readonly string[]> = signal<readonly string[]>(['root']);
  public readonly searchQuery: WritableSignal<string> = signal<string>('');
  public readonly kindFilter: WritableSignal<ElementKindFilter> = signal<ElementKindFilter>('all');

  public readonly kindOptions: readonly SelectOption<string>[] = [
    { value: 'all', label: 'Tous' },
    { value: 'component', label: 'Composants' },
    { value: 'directive', label: 'Directives' },
    { value: 'service', label: 'Services' },
    { value: 'pipe', label: 'Pipes' },
    { value: 'form', label: 'Formulaires' },
  ];

  public readonly currentNode: Signal<DecisionNode> = computed<DecisionNode>((): DecisionNode => {
    const ids: readonly string[] = this.path();
    const lastId: string = ids[ids.length - 1] ?? 'root';
    return DECISION_TREE[lastId] ?? DECISION_TREE['root'];
  });

  public readonly canGoBack: Signal<boolean> = computed<boolean>(
    (): boolean => this.path().length > 1,
  );

  public readonly trail: Signal<readonly TrailStep[]> = computed<readonly TrailStep[]>(
    (): readonly TrailStep[] => {
      const ids: readonly string[] = this.path();
      const steps: readonly TrailStep[] = ids
        .slice(0, -1)
        .map((id: DecisionNode['id'], index: number): TrailStep | null => {
          const node: DecisionNode | undefined = DECISION_TREE[id];
          if (!node || node.type !== 'question') {
            return null;
          }
          const nextId: string = ids[index + 1];
          const chosen: DecisionOption | undefined = node.options.find(
            (opt: DecisionOption): boolean => opt.nextId === nextId,
          );
          return {
            index,
            questionTitle: node.title,
            chosenLabel: chosen?.label ?? nextId,
          };
        })
        .filter((step: TrailStep | null): step is TrailStep => step !== null);
      return steps;
    },
  );

  public readonly isFiltering: Signal<boolean> = computed<boolean>(
    (): boolean => this.searchQuery().trim().length > 0 || this.kindFilter() !== 'all',
  );

  public readonly filteredResults: Signal<readonly DecisionRecommendation[]> = computed<
    readonly DecisionRecommendation[]
  >((): readonly DecisionRecommendation[] => {
    const kind: ElementKindFilter = this.kindFilter();
    const terms: readonly string[] = this.searchQuery()
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((t: string): boolean => t.length > 0);

    return ALL_RECOMMENDATIONS.filter((item: DecisionRecommendation): boolean => {
      if (kind !== 'all' && item.kind !== kind) {
        return false;
      }
      if (terms.length === 0) {
        return true;
      }
      const haystack: string = [
        item.name,
        item.selector,
        item.summary,
        item.whenToUse,
        ...item.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((term: string): boolean => haystack.includes(term));
    });
  });

  public readonly currentQuestion: Signal<DecisionQuestionNode | null> = computed<
    DecisionQuestionNode | null
  >((): DecisionQuestionNode | null => {
    const node: DecisionNode = this.currentNode();
    return node.type === 'question' ? node : null;
  });

  public readonly currentResult: Signal<DecisionRecommendation | null> = computed<
    DecisionRecommendation | null
  >((): DecisionRecommendation | null => {
    const node: DecisionNode = this.currentNode();
    return node.type === 'result' ? node.recommendation : null;
  });

  public choose(nextId: DecisionNode['id']): void {
    if (!DECISION_TREE[nextId]) {
      return;
    }
    this.path.update((ids: readonly string[]): readonly string[] => [...ids, nextId]);
  }

  public goBack(): void {
    this.path.update((ids: readonly string[]): readonly string[] =>
      ids.length > 1 ? ids.slice(0, -1) : ids,
    );
  }

  public jumpTo(stepIndex: number): void {
    this.path.update((ids: readonly string[]): readonly string[] => ids.slice(0, stepIndex + 1));
  }

  public reset(): void {
    this.path.set(['root']);
  }

  public clearFilters(): void {
    this.searchQuery.set('');
    this.kindFilter.set('all');
  }

  public onKindFilterChange(value: string): void {
    if (
      value === 'all' ||
      value === 'component' ||
      value === 'directive' ||
      value === 'service' ||
      value === 'pipe' ||
      value === 'form'
    ) {
      this.kindFilter.set(value);
    }
  }

  public kindLabel(kind: ElementKind): string {
    return KIND_LABELS[kind];
  }

  public kindBadgeVariant(kind: ElementKind): BadgeVariant {
    return KIND_VARIANTS[kind];
  }
}
