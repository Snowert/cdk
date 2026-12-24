import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  WritableSignal,
  signal,
  viewChild,
} from '@angular/core';
import {
  BadgeComponent,
  ButtonComponent,
  TreeComponent,
  TreeNode,
} from '../../../../../../../../../core/src/public-api';

@Component({
  selector: 'docs-tree-demo',
  standalone: true,
  imports: [BadgeComponent, ButtonComponent, TreeComponent],
  templateUrl: './tree-demo.component.html',
  styleUrl: './tree-demo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeDemoComponent {
  private readonly treeRef: Signal<TreeComponent | undefined> = viewChild<TreeComponent>(TreeComponent);
  public readonly selected: WritableSignal<string> = signal<string>('Aucun nœud');

  public readonly nodes: readonly TreeNode[] = [
    {
      key: 'core',
      label: 'projects/core/',
      children: [
        {
          key: 'forms',
          label: 'forms/',
          children: [
            { key: 'abstract-control', label: 'abstract-control.ts' },
            { key: 'validators', label: 'validators.ts' },
          ],
        },
        {
          key: 'pipes',
          label: 'pipes/',
          children: [
            { key: 'angular-pipes', label: 'angular-pipes.ts' },
            { key: 'safe-html', label: 'safe-html.pipe.ts' },
          ],
        },
        {
          key: 'services',
          label: 'services/',
          children: [
            { key: 'overlay', label: 'overlay.service.ts' },
            { key: 'snackbar', label: 'snackbar.service.ts' },
          ],
        },
      ],
    },
  ];

  public expandAll(): void {
    this.treeRef()?.expandAll();
  }

  public collapseAll(): void {
    this.treeRef()?.collapseAll();
  }

  public onSelect(node: TreeNode): void {
    this.selected.set(`${node.label} (${node.key})`);
  }
}
