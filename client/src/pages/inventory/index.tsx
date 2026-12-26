import { useState, useEffect, useRef } from 'react';
import { useInventory } from '@/hooks/inventory';
import type { Item, CustomField } from '@/types';
import SearchBar from '@/components/SearchBar';
import Button from '@/components/Button';
import ItemAdd from '@/components/ItemAdd';
import Navigator from '@/components/Navigator';
import { createArray } from '@/utils';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/auth';
import ServerAPI from '@/api';
import Modal from '@/components/Modal';
/**
 *
 */
const InventoryView = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [addingItem, setAddingItem] = useState(false);
  const [importFile, setImportFile] = useState();
  const [importing, setImporting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  const { items, fetchQuantityOfInventory } = useInventory();
  const { user } = useAuth();

  const navigate = useNavigate();

  const inputRef = useRef(null);

  useEffect(() => {
    const init = async () => {
      await fetchQuantityOfInventory('', 50);
    };
    init();
  }, [fetchQuantityOfInventory]);

  const handleImportClick = () => {
    inputRef.current?.click();
    setImporting(true);
  };

  const validateImport = (file) => {
    console.log(file);
    if (file.type !== 'text/csv') {
      return false;
    }
    return true;
  };

  const handleImportFile = async (e) => {
    const file = e.target.files[0];
    setImportFile(file);
    if (validateImport(file)) {
      // send file to backend
      try {
        const res = await ServerAPI.uploadFile(file, setUploadProgress);
        console.log(res);
      } catch (error) {
        console.error('Error uploading file: ', error);
      }
    } else {
      alert('Must be a CSV file');
    }

    setImporting(false);
    setUploadProgress('');
    await fetchQuantityOfInventory('', 50);
  };

  const renderCustomFields = (fields: CustomField[]) => {
    if (fields.length === 0) return null;

    /* BEGIN MODIFICATION: Only display the first 4 custom fields for conciseness */
    const fieldsToDisplay = fields.slice(0, 4);

    return (
      <div className="mt-3 pt-3 border-t border-gray-100">
        <p className="text-xs font-semibold uppercase text-gray-500 mb-2">
          Details:
        </p>
        <div className="grid grid-cols-2 gap-y-2 text-sm">
          {fieldsToDisplay.map((field: CustomField) => (
            <div key={field.key} className="col-span-1">
              <span className="font-medium text-gray-600 block text-xs uppercase tracking-wider">
                {field.key}
              </span>
              <span className="text-gray-800 block text-sm truncate">
                {field.val}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const navigateToItem = async (id: number) => {
    const res = await ServerAPI.getItem(id);
    navigate(`/items/${res.data.id}`);
  };

  const listItems = () => {
    return items.map((item: Item) => {
      // Helper component/structure to render fields concisely
      return (
        <>
          <div
            key={item.id}
            onClick={() => navigateToItem(item.id)}
            className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition duration-300 transform hover:-translate-y-1 cursor-pointer relative flex flex-col h-full"
          >
            {/* Item Name and Metadata */}
            <h3 className="text-2xl font-bold text-indigo-700 mb-1 hover:text-indigo-800 transition-colors">
              {item.name}
            </h3>

            <p className="text-sm text-gray-500 mb-6">
              Created by:{' '}
              <span className="font-medium text-gray-700">
                {item.createdBy}
              </span>
            </p>

            {/* Custom Field Display (The core rework) */}
            <div className="flex-grow">
              {' '}
              {/* BEGIN MODIFICATION: Added flex-grow to push the button down */}
              {renderCustomFields(createArray(item.fields))}
            </div>

            {/* Placeholder for actions */}
            <div className="mt-6 pt-4 border-t flex justify-end">
              {/* BEGIN MODIFICATION: Removed Delete Button and modified View Details button to span full width */}
              <Button
                type="button"
                className="text-sm w-full px-4 py-2 text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                onClick={async () => {
                  navigateToItem(item.id);
                  // setCurrentItem(res.data);
                  // setViewingItem(true);
                }} // Placeholder for detail view click
              >
                View Details
              </Button>
              {/* END MODIFICATION: Removed Delete Button and modified View Details button to span full width */}
            </div>
          </div>
        </>
      );
    });
  };

  const renderImportModal = () => {
    return (
      <Modal
        onClick={() => {
          setUploadProgress('');
          setImporting(!importing);
        }}
        actionBar={
          <>
            <Button
              onClick={() => {
                setUploadProgress('');
                setImporting(!importing);
              }}
            >
              Close
            </Button>
          </>
        }
      >
        Importing file... {uploadProgress}
      </Modal>
    );
  };

  const renderMainView = () => {
    return (
      <>
        {importing ? renderImportModal() : <></>}
        <div className="p-8 max-w-6xl mx-auto">
          <input
            type="file"
            ref={inputRef}
            className="hidden"
            onChange={(e) => {
              handleImportFile(e);
            }}
          />
          {addingItem ? (
            <></>
          ) : (
            <div className="flex items-center justify-between mb-8">
              {/* <h1 className="text-3xl font-bold text-gray-800">
            Inventory Manager
          </h1> */}
              {user.role === 'manager' || user.role === 'admin' ? (
                <div className="flex space-x-4">
                  <Button onClick={() => setAddingItem(true)}>Add Item</Button>
                  <Button onClick={() => handleImportClick()}>Import</Button>
                </div>
              ) : (
                <></>
              )}
            </div>
          )}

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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.length > 0 ? (
                    listItems()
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

  // const renderItemView = () => {
  //   return <ItemView item={currentItem} callback={setViewingItem} />;
  // };

  return (
    <>
      <Navigator />
      {renderMainView()}
    </>
  );
};

export default InventoryView;
