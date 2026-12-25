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
    upload: '/items/upload',
    delete: '/items/delete',
    update: '/items/update',
    history: '/items/history/:id',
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
