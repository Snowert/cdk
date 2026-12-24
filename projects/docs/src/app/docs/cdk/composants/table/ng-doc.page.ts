import { NgDocPage } from '@ng-doc/core';
import { TableComponent } from '../../../../../../../core/src/public-api';
import ComposantsCategory from '../ng-doc.category';
import { TableDemoComponent } from './demos';

const TablePage: NgDocPage = {
  title: 'Tableau',
  mdFile: './index.md',
  category: ComposantsCategory,
  order: 25,
  demos: {
    TableDemoComponent,
  },
  playgrounds: {
    TablePlayground: {
      target: TableComponent,
      template: `<ng-doc-selector [columns]="data.columns" [rows]="data.rows" />`,
      hiddenInputs: ['columns', 'rows', 'pageSizeOptions', 'totalLength'],
      data: {
        columns: [
          { key: 'name', label: 'Composant', sortable: true, sticky: true, minWidth: '160px' },
          { key: 'category', label: 'Catégorie', sortable: true, minWidth: '130px' },
          { key: 'version', label: 'Version', align: 'right', sortable: true },
        ],
        rows: [
          { id: 1, name: 'Button', category: 'Action', version: 1 },
          { id: 2, name: 'Input', category: 'Formulaire', version: 2 },
          { id: 3, name: 'Modal', category: 'Overlay', version: 2 },
          { id: 4, name: 'Select', category: 'Formulaire', version: 1 },
          { id: 5, name: 'Table', category: 'Données', version: 2 },
          { id: 6, name: 'Tree', category: 'Données', version: 1 },
          { id: 7, name: 'Stepper', category: 'Navigation', version: 1 },
        ],
      },
      defaults: {
        dense: false,
        paginated: true,
        pageSize: 5,
        stickyHeader: true,
        maxHeight: '320px',
        trackByKey: 'id',
        manualPagination: false,
        emptyText: 'Aucune donnée à afficher',
      },
    },
  },
};

export default TablePage;
