import { useContext, useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Card from '@/components/Card';
import Navigator from '@/components/Navigator';
import { ADMIN_ROLE } from '@/constants/userConstants';
import InventoryContext, {
  InventoryContextType,
} from '@/context/InventoryContext'; // Assuming context type export
import { useAuth } from '@/hooks/useAuth';
import { ServerAPI } from '@/api';
import Button from '@/components/Button';
import Table from '@/components/Table';
import { wait, createArray, decapitalize } from '@/utils/util';
import Modal from '@/components/Modal';
import itemTemplateJSON from '@/utils/itemTemplate.json';
import { capitalize } from '@/utils/util';

// Define the structure for user preferences used in this component
interface UserPreferences {
  inventoryView?: 'list' | 'grid';
}

// Assuming useAuth returns an object containing a user with preferences
interface AuthContextType {
  user: {
    preferences?: UserPreferences;
    role: string; // Assuming role is available here
  };
}

const Inventory = () => {
  // Type casting the context hook usage for safety, assuming useAuth provides necessary data structure.
  const { fetchInventory, fetchQuantityOfInventory, items } =
    useContext(InventoryContext);

  const [addingItemView, setAddingItemView] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [importing, setImporting] = useState<boolean>(false);
  // get default grid style from user preferences
  const { user } = useAuth();

  const [listStyle, setListStyle] = useState<'list' | 'grid'>('list');

  const initializeListViewStyle = useCallback(() => {
    if (!user.preferences) return;
    setListStyle(
      user.preferences.inventoryView || 'list', // Use || for default fallback
    );
  }, [user]);

  useEffect(() => {
    // Assuming fetchQuantityOfInventory is typed to accept (search: string, limit: number): Promise<void>
    fetchQuantityOfInventory('', 50);
    initializeListViewStyle();
  }, [fetchQuantityOfInventory, initializeListViewStyle]);

  const handleImportClick = async () => {
    setImporting(true);

    // Assuming ServerAPI.uploadFileDialogue returns a Promise<boolean>
    const success: boolean =
      await ServerAPI.uploadFileDialogue('inventory/import');

    if (success) {
      // Success handling logic if needed, but for now just setting state back
    }
    setImporting(false);
  };

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchTerm(value);
    await wait(500);

    if (value === '') {
      // Assuming fetchQuantityOfInventory is correctly typed and handles empty search term
      fetchQuantityOfInventory('', 50);
    } else {
      // Assuming fetchInventory is correctly typed
      fetchInventory(value, 50);
    }
  };

  const handleToggleListView = () => {
    setListStyle(
      (prevStyle) =>
        (prevStyle === 'grid' ? 'list' : 'grid') as 'list' | 'grid',
    );
  };

  let renderStyleJSX: string;

  if (listStyle === 'grid') {
    renderStyleJSX = 'grid grid-cols-4 grid-rows-2 gap-4 m-10';
  } else if (listStyle === 'list') {
    renderStyleJSX = 'flex';
  } else {
    // Fallback case, though TypeScript should prevent this
    renderStyleJSX = '';
  }

  const loadingCheck = () => {
    if (!items) {
      // still waiting on the promise
      return <p>Loading ...</p>;
    } else {
      return null; // Use null instead of empty JSX tag for clarity
    }
  };

  const handleAddItem = async () => {
    setAddingItemView(true);
    let form: HTMLFormElement | null = document.getElementById(
      'AddItemForm',
    ) as HTMLFormElement | null;
    if (!form) return;

    let labels = form.querySelectorAll('label');
    let newItem: Record<string, string> = {};

    let i = 0;
    labels.forEach((label: Element) => {
      let text = decapitalize(label.textContent || '');
      // Assuming the input element exists and has a value
      const inputElement = form.querySelector(
        `[for="${text}"]`,
      ) as HTMLInputElement | null;
      if (inputElement) {
        newItem[text] = inputElement.value;
      } else {
        // Fallback if selector fails, though original code assumed sequential access via 'form[i]'
        // Reverting to original logic structure for minimal change impact on functionality:
        const inputField = form.children[i] as HTMLInputElement | null;
        if (inputField) {
          newItem[text] = inputField.value;
        }
      }
      i++;
    });

    // Assuming ServerAPI.addNewItem is correctly typed and handles the item data structure
    await ServerAPI.addNewItem(newItem);
  };

  const renderModalActionBar = () => {
    return (
      <Button onClick={handleAddItem} primary>
        Add Item
      </Button>
    );
  };

  const renderAddItemForm = () => {
    const renderForm = createArray(itemTemplateJSON).map((field: any) => {
      // Assuming field structure is defined elsewhere
      if (field.key === 'id') return null;
      if (field.key === 'customFields') return null;
      return (
        <div className="space-y-1">
          <div className="block text-sm/6 font-medium">
            <label className="flex-col align-right">
              {capitalize(field.key)}
            </label>
          </div>
          <div className="flex items-center rounded-md bg-white/5 pl-3 pb-4">
            <input
              id={field.key}
              className="focus-within:bg-white  block border border-black focus-within:border-green focus-within:border-2 rounded min-w-0 grow bg-gray-200 py-1.5 pr-3 pl-2 text-base placeholder:text-black focus:outline-none sm:text-sm/6"
            />
          </div>
        </div>
      );
    });

    return (
      <Modal
        onClick={() => setAddingItemView(false)} // Changed !addingItemView to false for explicit state setting
        actionBar={renderModalActionBar()}
      >
        Add new item
        <form
          id="AddItemForm"
          className="overflow-y-scroll"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
            <div className="sm:col-span-4">{renderForm}</div>
          </div>
        </form>
      </Modal>
    );
  };

  const renderTable = () => {
    // Assuming Item structure is available or derived from context/props
    type InventoryItem = {
      id: string;
      name: string;
      department: string;
      state: string;
      serial: string;
      type: string;
      manufacturer: string;
      fixedAssetTag: string;
      model: string;
      location: string;
      macAddress: string;
      unlockCode: string;
      purchaseDate: string;
      orderNumber?: string;
      btn?: string;
      iCloudCredentials?: string;
    };

    const linkMap = (item: InventoryItem | null) => {
      if (!item || !item.id) return '';
      return `/items/${item.id}`;
    };

    // TODO: Generate these dynamically
    const config = [
      { label: 'Name', render: (item: InventoryItem) => item.name },
      { label: 'Model', render: (item: InventoryItem) => item.model },

      { label: 'Department', render: (item: InventoryItem) => item.department },
      { label: 'State', render: (item: InventoryItem) => item.state },
      { label: 'Type', render: (item: InventoryItem) => item.type },
      {
        label: 'Manufacturer',
        render: (item: InventoryItem) => item.manufacturer,
      },
      {
        label: 'Asset Tag',
        render: (item: InventoryItem) => item.fixedAssetTag,
      },
      //   { label: "Serial", render: (item: InventoryItem) => item.serialnumber },

      //   { label: "Location", render: (item: InventoryItem) => item.building },
      //   { label: "MAC Address", render: (item: InventoryItem) => item.macAddress },
      //   { label: "Unlock Code", render: (item: InventoryItem) => item.deviceUnlockCode },
      {
        label: 'Purchase Date',
        render: (item: InventoryItem) => item.purchaseDate,
      },
      //   { label: "Order Number", render: (item: InventoryItem) => item.orderNumber },
      //   { label: "BTN", render: (item: InventoryItem) => item.btn },
      //   { label: "iCloud Credentials", render: (item: InventoryItem) => item.credentials },
    ];

    const data = items.map((item: any): InventoryItem => {
      // Casting 'any' here as the structure of `items` is unknown
      return {
        link: linkMap(item),
        id: item['id'],
        name: item['name'],
        department: item['department'],
        state: item['state'],
        serial: item['serial'],
        type: item['type'],
        manufacturer: item['manufacturer'],
        fixedAssetTag: item['fixedAssetTag'],
        model: item['model'],
        location: item['location'],
        macAddress: item['macAddress'],
        unlockCode: item['unlockCode'],
        purchaseDate: item['purchaseDate'],
        orderNumber: item['orderNumber'],
        btn: item['BTN'],
        iCloudCredentials: item['iCloudCredentials'],
      };
    });

    const keyFn = (item: InventoryItem) => {
      return item.id;
    };

    return (
      <div className="pl-20 pr-20 mx-auto">
        <Table config={config} data={data} keyFn={keyFn} />
      </div>
    );
  };

  const renderGrid = () => {
    return items.map((item: any) => {
      // Casting 'any' here as the structure of `items` is unknown
      return (
        <Link key={item.id} to={`/items/${item.id}`}>
          <Card
            item={item}
            title={item.name}
            content={item.name}
            route={`/items/${item.id}`}
          >
            {item.name}
            <div className="hover:text-white mt-4">
              <p className="font-bold">Service Tag:</p>
              <p> {item.serial}</p>
              <p className="font-bold">Asset Tag: </p>
              <p>{item.fixedAssetTag}</p>
            </div>
          </Card>
        </Link>
      );
    });
  };

  const renderItems = () => {
    if (!items || items.length === 0) {
      return (
        <div className="container pt-50">
          <div className="w-1/2 mx-auto">
            <p className="text-9xl text-center">No data! :(</p>
          </div>
        </div>
      );
    } else if (listStyle === 'grid') {
      return renderGrid();
    } else if (listStyle === 'list') {
      return renderTable();
    }
    return null;
  };

  return (
    <>
      {addingItemView ? renderAddItemForm() : <></>}
      <Navigator />
      {/* Add an "Add Item" button */}
      <Button onClick={handleToggleListView} className="p-4 ml-5 w-40 mt-5">
        {listStyle === 'grid' ? 'List View' : 'Grid View'}
      </Button>
      {user.role === ADMIN_ROLE ? ( // Added check for user.role existence
        <center>
          <div className="pb-5 pt-1">
            <button
              command="show-modal"
              onClick={() => setAddingItemView(true)}
              className="active:bg-blue-300 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              {addingItemView ? 'Adding Item...' : 'Add Item'}
            </button>
            <button
              onClick={handleImportClick}
              disabled={importing} // Disable button while importing
              className={`active:bg-green-300 bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded ml-4 ${importing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {importing ? 'Importing...' : 'Import Inventory via Excel file'}
            </button>

            <button
              onClick={() => {
                /* Execute Backup Logic */
              }} // Placeholder for actual backup logic
              disabled={importing}
              className={`mt-2 active:bg-blue-300 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded ml-4 ${importing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Execute ServerAPI Backup (dev build)
            </button>
          </div>
        </center>
      ) : (
        <></>
      )}
      <div className="flex m-5 pt-4 ">
        <input
          onChange={handleChange} // Pass handleChange directly, it handles the event typing
          value={searchTerm}
          placeholder="Search..."
          className="flex border p-4 w-5/6 mx-auto"
        />
      </div>

      <div className={renderStyleJSX}>
        {/* Write out a list of cards for every inventory item, separate list comp? */}
        {loadingCheck()}
        {renderItems()}
      </div>
    </>
  );
};

export default Inventory;
