import { createContext, useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DatabaseAPI from '../api';
import { wait } from '../utils/util';
import { useAuth } from '@/hooks/useAuth';
import { useConfig } from '@/hooks/useConfig';

const InventoryContext = createContext();

const Provider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [item, setItem] = useState({});

  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');
  const [invalidFieldName, setInvalidFieldName] = useState('');

  const [addingItem, setAddingItem] = useState(false);
  const [addingItemField, setAddingItemField] = useState(false);

  const [addToAll, setAddToAll] = useState(false);

  const { isAuthenticated } = useAuth();
  const { init } = useConfig();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated && init) navigate('/login');
  }, [navigate, isAuthenticated]);

  const fetchItem = useCallback(async (id) => {
    setItem((await DatabaseAPI.getItem(id)).data);
  }, []);

  const fetchInventory = useCallback(async (searchFilter = null) => {
    const res = await DatabaseAPI.getAllItems(searchFilter);
    setItems(res.data);
  }, []);

  const fetchQuantityOfInventory = useCallback(
    async (searchFilter = null, quantity = 1) => {
      const res = await DatabaseAPI.getQuantityOfItems(searchFilter, quantity);
      setItems(res.data);
    },
    [],
  );

  const handleAddNewItem = async () => {
    setAddingItem(true);
  };

  const handleAddNewField = async () => {
    setAddingItemField(true);
  };

  const handleNewFieldNameChange = (event) => {
    setNewFieldName(event.target.value);
  };

  const handleNewFieldValueChange = (event) => {
    setNewFieldValue(event.target.value);
  };

  const handleAddItemFormSubmit = async (event) => {
    event.preventDefault();

    console.log('Add this field to all items in db?:', addToAll);

    if (!newFieldName) {
      return;
    }

    let field = newFieldName;
    let value = newFieldValue;

    let itemField = {
      field,
      value,
      item: item,
      addToAll,
    };

    let exists = false;
    for (let key in item) {
      if (key.toLowerCase() === newFieldName.toLowerCase()) {
        console.log('field exists already');
        exists = true;
      }
    }

    if (exists) {
      setInvalidFieldName('The field name ' + newFieldName + ' already exists');
      setNewFieldName('');
      await wait(4000);
      setInvalidFieldName('');
    } else {
      const response = await DatabaseAPI.addNewItemField(itemField);
      setItem(response.data.item);
      setNewFieldName('');
      setNewFieldValue('');
      setAddingItemField(false);
    }
  };

  const inventoryContextValue = {
    fetchItem,
    fetchInventory,
    fetchQuantityOfInventory,
    setItems,
    setItem,
    setAddingItem,
    setNewFieldName,
    setNewFieldValue,
    handleAddNewField,
    handleNewFieldNameChange,
    handleNewFieldValueChange,
    handleAddItemFormSubmit,
    setInvalidFieldName,
    setAddToAll,
    handleAddNewItem,
    setAddingItemField,

    items,
    item,
    addingItem,
    addingItemField,
    newFieldName,
    newFieldValue,
    invalidFieldName,
    addToAll,
  };

  return (
    <InventoryContext.Provider value={inventoryContextValue}>
      {children}
    </InventoryContext.Provider>
  );
};

export default InventoryContext;
export { Provider as InventoryProvider };
