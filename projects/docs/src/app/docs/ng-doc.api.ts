import { NgDocApi } from '@ng-doc/core';

const Api: NgDocApi = {
  title: 'Référence API',
  order: 5,
  scopes: [
    {
      name: '@cdk/core',
      route: 'core',
      include: 'projects/core/src/**/*.ts',
      exclude: 'projects/core/src/**/*.spec.ts',
    },
  ],
};

export default Api;
