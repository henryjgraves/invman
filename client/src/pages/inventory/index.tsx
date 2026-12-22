import { useState, useEffect } from 'react';
import { useInventory } from '@/hooks/inventory';
import type { Item } from '@/types';
import SearchBar from '@/components/SearchBar';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import ItemAdd from '@/components/ItemAdd';
/**
 *
 */
const InventoryView = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [addingItem, setAddingItem] = useState(false);
  const { items, fetchQuantityOfInventory } = useInventory();

  useEffect(() => {
    fetchQuantityOfInventory('', 50);
  }, [fetchQuantityOfInventory]);

  return (
    <>
      <div className="flex">
        <Button onClick={() => setAddingItem(true)} className="mt-10 ml-10">
          Add Item
        </Button>
        <Button className="mt-10 ml-10">Import</Button>
      </div>
      <div className="flex">
        <div className="w-full ml-10">
          {addingItem ? (
            <ItemAdd control={setAddingItem} />
          ) : (
            <SearchBar control={{ searchTerm, setSearchTerm }} />
          )}
        </div>
      </div>

      <div>Main Inventory View</div>

      {items.map((item: Item) => {
        console.log(item);
        return (
          <div>
            <div>{item.name}</div>
          </div>
        );
      })}
    </>
  );
};

export default InventoryView;
