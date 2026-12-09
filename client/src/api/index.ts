import axios from 'axios';
import type { User, Config } from '@/types';

const endpointBase = 'http://localhost:3004';

const api = axios.create({
  baseURL: endpointBase,
  withCredentials: true,
});

class ServerAPI {
  static createUser = async (user: User) => {
    return await api.post(`/users/create/initial`, user, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  };

  static submitConfig = async (config: Config) => {
    return true;
  };

  // this needs to be completel re-worked
  static uploadFileDialogue = async (endpoint) => {
    return new Promise((res, rej) => {
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '*';
      console.log('file opening!');

      fileInput.onchange = async (e) => {
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        await api
          .post(endpointBase + endpoint, formData, {})
          .then((response) => {
            res(response.data);
          })
          .catch((error) => {
            rej(error);
          });
      };
      fileInput.click();
    });
  };

  static editItem = async (item) => {
    const request = {
      item,
    };
    return await api.post(`/items/${item.id}/edit`, request, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  };

  static get = async (endpoint) => {
    return await api.get('/' + endpoint);
  };

  static getItem = async (id) => {
    return await api.get(`/items/${id}`);
  };

  static getAllItems = async (searchTerm, quantity = 0) => {
    if (searchTerm) {
      const request = {
        searchTerm,
        quantity,
      };
      if (quantity) {
        return await api.post(`/items/filter/quantity`, request, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
      }
      return await api.post(`/items/filter`, request, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }
    return await api.get(`/items/`);
  };

  static getQuantityOfItems = async (searchTerm, quantity) => {
    // if (searchTerm && quantity) {
    const request = {
      searchTerm,
      quantity,
    };
    return await api.post(`/items/filter/quantity`, request, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  };

  static addNewItemField = async (itemField) => {
    return await api.post(`/field/add`, itemField, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  };

  static deleteItemField = async (itemField, itemID) => {
    const details = {
      itemField,
      itemID,
    };
    return await api.post('/field/delete', details, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  };

  static deleteItemByID = async (itemID) => {
    const body = {
      itemID,
    };
    return await api.post('/items/delete', body, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  };

  static addNewItem = async (item) => {
    // console.log(item);
    return await api.post(`/items/add`, item, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  };

  static getConfig = async () => {
    return await api.get(`/config`);
  };

  static getNewId = async () => {
    return await api.get(`/newid`);
  };

  static normalizeDatabase = async () => {
    return await api.get(`/normalize`);
  };

  static authCheck = async () => {
    return await api.get('/auth/check');
  };

  static login = async (credentials) => {
    return await api
      .post('/auth/login', credentials, {
        headers: {
          'Content-Type': 'application/json',
        },
      })
      .catch((err) => {
        console.error('Error during login request:', err);
      });
  };

  static logout = async () => {
    return await api.post('/auth/logout');
  };
}

export default ServerAPI;
export { ServerAPI };
