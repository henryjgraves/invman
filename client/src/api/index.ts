import axios from 'axios';
import type { User, Config } from '@/types';

const endpointBase = import.meta.env.VITE_BASE_API_ENDPOINT;

const api = axios.create({
  baseURL: endpointBase,
  withCredentials: true,
});

const JsonHeaders = {
  headers: { 'Content-Type': 'application/json' },
};

class ServerAPI {
  healthcheck = async () => {
    return await api.get('/status');
  };

  status = async () => {
    return await api.get('/status');
  };

  initialized = async () => {
    return await api.get('/initialized', JsonHeaders);
  };

  createInitialUser = async (user: User) => {
    return await api.post(`/users/create/initial`, user, JsonHeaders);
  };

  createUser = async (user: User) => {
    return await api.post(`/users/create`, user, JsonHeaders);
  };

  updateUser = async (user: User) => {
    return await api.post(`/users/update`, user, JsonHeaders);
  };

  deleteUser = async (user: User) => {
    return await api.post('/users/delete', user, JsonHeaders);
  };

  submitConfig = async (config: Config) => {
    return await api.post(`/setup`, config, JsonHeaders);
  };

  validatePassword = async (user: User) => {
    return await api.post('/users/validate', user, JsonHeaders);
  };

  // this needs to be completel re-worked
  uploadFileDialogue = async (endpoint) => {
    return new Promise((res, rej) => {
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '*';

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

  uploadFile = async (file, setUploadProgress) => {
    console.log(file);
    const formData = new FormData();
    formData.append('file', file);
    return await api.post('/items/upload', formData, {
      onUploadProgress: (e) => {
        setUploadProgress(Math.round((e.loaded * 100) / e.total) + '%');
      },
    });
  };

  editItem = async (item) => {
    const request = {
      item,
    };
    return await api.post(`/items/${item.id}/edit`, request, JsonHeaders);
  };

  get = async (endpoint) => {
    return await api.get('/' + endpoint);
  };

  getUser = async (username: string) => {
    return await api.post('/users/get', username, JsonHeaders);
  };

  getItem = async (id) => {
    return await api.get(`/items/${id}`);
  };

  getAllItems = async (searchTerm, quantity = 0) => {
    if (searchTerm) {
      const request = {
        searchTerm,
        quantity,
      };
      if (quantity) {
        return await api.post(`/items/filter/quantity`, request, JsonHeaders);
      }
      return await api.post(`/items/filter`, request, JsonHeaders);
    }
    return await api.get(`/items/`);
  };

  getQuantityOfItems = async (searchTerm, quantity) => {
    // if (searchTerm && quantity) {
    const request = {
      searchTerm,
      quantity,
    };
    return await api.post(`/items/filter/quantity`, request, JsonHeaders);
  };

  getItemHistory = async (id) => {
    return await api.get(`/items/history/${id}`);
  };

  addNewItemField = async (itemField) => {
    return await api.post(`/field/add`, itemField, JsonHeaders);
  };

  deleteItemField = async (itemField, itemID) => {
    const details = {
      itemField,
      itemID,
    };
    return await api.post('/field/delete', details, JsonHeaders);
  };

  deleteItemByID = async (itemID) => {
    const body = {
      itemID,
    };
    return await api.post('/items/delete', body, JsonHeaders);
  };

  addNewItem = async (item) => {
    return await api.post(`/items/add`, item, JsonHeaders);
  };

  updateItem = async (item) => {
    return await api.post(`/items/update`, item, JsonHeaders);
  };

  getConfig = async () => {
    return await api.get(`/config`);
  };

  normalizeDatabase = async () => {
    return await api.get(`/normalize`);
  };

  authCheck = async () => {
    return await api.get('/auth/check');
  };

  login = async (credentials) => {
    return await api
      .post('/auth/login', credentials, JsonHeaders)
      .catch((err) => {
        console.error('Error during login request:', err);
      });
  };

  logout = async () => {
    return await api.post('/auth/logout');
  };
}

export default new ServerAPI();
