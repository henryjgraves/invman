const endpoints = {
  root: '/',
  status: '/status',
  setup: '/setup',
  initialized: '/initialized',
  config: '/config',
  users: {
    get: '/users/get',
    create: {
      post: '/users/create',
      initial: '/users/create/initial',
    },
    update: '/users/update',
    delete: '/users/delete',
    validate: '/users/validate',
  },
  items: {
    get: '/items',
    add: '/items/add',
    delete: '/items/delete',
    field: {
      add: '/items/field/add',
      delete: '/items/field/delete',
    },
    filter: {
      post: '/items/filter',
      quantity: '/items/filter/quantity',
    },
    id: {
      get: '/items/:id',
      edit: '/items/:id/edit',
    },
  },
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    check: '/auth/check',
  },
  inventory: {
    get: '/inventory',
    import: '/inventory/import',
  },
};

export default endpoints;
