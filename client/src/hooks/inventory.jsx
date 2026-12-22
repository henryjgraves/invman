import InventoryContext from '@/context/InventoryContext';
import { useContext } from 'react';

const useInventory = () => {
  return useContext(InventoryContext);
};

export { useInventory };
