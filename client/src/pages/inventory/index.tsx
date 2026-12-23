import { useState, useEffect } from 'react';
import { useInventory } from '@/hooks/inventory';
import type { Item, CustomField } from '@/types';
import SearchBar from '@/components/SearchBar';
import Button from '@/components/Button';
import ItemAdd from '@/components/ItemAdd';
import Navigator from '@/components/Navigator';
import { createArray } from '@/utils';
/**
 *
 */
const InventoryView = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [addingItem, setAddingItem] = useState(false);
  const { items, setItems, fetchQuantityOfInventory } = useInventory();

  useEffect(() => {
    const init = async () => {
      await fetchQuantityOfInventory('', 50);
    };
    init();
  }, [fetchQuantityOfInventory]);

  return (
    <>
      <Navigator />
      <div className="p-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          {/* <h1 className="text-3xl font-bold text-gray-800">
            Inventory Manager
          </h1> */}
          <div className="flex space-x-4">
            <Button onClick={() => setAddingItem(true)}>Add Item</Button>
            <Button>Import</Button>
          </div>
        </div>

        {/* Search/Form Area */}
        <div className="mb-0">
          {addingItem ? (
            <div className="max-w-xl mx-auto p-6 bg-white rounded-lg shadow-lg">
              <ItemAdd
                callback={async (addedItem: object) => {
                  if (addedItem !== null) {
                    await fetchQuantityOfInventory('', 50);
                  }
                  setAddingItem(false);
                }}
              />
            </div>
          ) : (
            <></>
          )}
        </div>

        {/* Item Listing View */}
        <div className="">
          {/* Only show item list if we are NOT adding an item */}
          {!addingItem && (
            <>
              <h2 className="text-2xl font-semibold mb-5 border-b pb-2">
                Inventory Assets
              </h2>
              <div className="pb-4">
                <SearchBar
                  className="flex border border-b-4 border-gray-500 rounded-lg p-4 w-5/6 mx-auto"
                  control={{ searchTerm, setSearchTerm }}
                />
              </div>
              {/* <hr className={'text-5xl'} /> */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.length > 0 ? (
                  items.map((item: Item) => {
                    return (
                      <div
                        key={item.id}
                        className="bg-white p-6 rounded-lg shadow-md border border-gray-100 hover:shadow-lg transition duration-200"
                      >
                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          created by: {item.createdBy}
                        </p>
                        {createArray(item.fields).map((field: CustomField) => {
                          return (
                            <>
                              <div>{field.key}</div>
                              <div>{field.val}</div>
                            </>
                          );
                        })}
                        <p className="text-sm text-gray-500">ID: {item.id}</p>
                        {/* Add more details here based on item structure */}
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-500 col-span-full">
                    No assets found in the inventory.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default InventoryView;
