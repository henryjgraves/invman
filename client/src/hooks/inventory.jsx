import InventoryContext from '@/context/InventoryContext.jsx';
import { useContext } from 'react';

const useInventory = () => {
  return useContext(InventoryContext);
};

export { useInventory };
