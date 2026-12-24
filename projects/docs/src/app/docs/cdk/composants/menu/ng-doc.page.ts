import { NgDocPage } from '@ng-doc/core';
import { MenuComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { MenuDemoComponent } from './demos';

const MenuPage: NgDocPage = {
  title: 'Menu contextuel',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 15,
  demos: {
    MenuDemoComponent,
  },
  playgrounds: {
    MenuPlayground: {
      target: MenuComponent,
      template: `<ng-doc-selector [items]="data.items" />`,
      hiddenInputs: ['items'],
      data: {
        items: [
          { key: 'edit', label: 'Modifier' },
          { key: 'duplicate', label: 'Dupliquer' },
          { key: 'archive', label: 'Archiver', disabled: true },
          { key: 'delete', label: 'Supprimer', danger: true, dividerBefore: true },
        ],
      },
      defaults: {
        ariaLabel: 'Actions du document',
      },
    },
  },
};

export default MenuPage;
