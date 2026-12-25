// modal that pops up to add an item
import { SyntheticEvent, useState } from 'react';
import Button from '@/components/Button';
import ServerAPI from '@/api';
import { useAuth } from '@/hooks/auth';

interface ItemAddProps {
  callback(value: null | object): void;
}

const ItemAdd = ({ callback }: ItemAddProps) => {
  const [itemName, setItemName] = useState('');
  const [fieldCount, setFieldCount] = useState(1);

  const [fields, setFields] = useState([
    { id: crypto.randomUUID(), number: 1, name: '', value: '' },
  ]);

  const { user } = useAuth();

  const addField = () => {
    setFieldCount(fieldCount + 1);
    setFields([
      ...fields,
      { id: crypto.randomUUID(), number: fieldCount, name: '', value: '' },
    ]);
  };

  const removeField = (id) => {
    setFieldCount(fieldCount - 1);
    setFields(fields.filter((f) => f.id !== id));
  };

  const handleChange = (id, key, newValue) => {
    setFields(fields.map((f) => (f.id === id ? { ...f, [key]: newValue } : f)));
  };

  const handleFormSubmission = async (event: any) => {
    event.preventDefault();
    if (itemName === '') return;

    const newItem = {
      name: itemName,
      fields: {},
      createdBy: user.username,
      updatedBy: user.username,
    };

    newItem.fields = Object.fromEntries(
      fields
        .filter((f) => f.name.trim() !== '')
        .map((f) => [f.name.trim(), f.value]),
    );

    console.log('Submitting:', newItem);

    try {
      const res = await ServerAPI.addNewItem(newItem);
      if (res) {
        callback(res);
      }
    } catch (error) {
      console.error('Error while adding a new item: ', error);
    }
  };

  return (
    <div className="p-8 bg-white shadow-2xl rounded-xl max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">
        Add New Inventory Item
      </h2>
      <form
        id="AddItemForm"
        onSubmit={(e) => {
          e.preventDefault();
        }}
      >
        {/* Item Name Section */}
        <div className="mb-8 p-6 bg-indigo-50 rounded-lg border border-indigo-200">
          <label
            htmlFor="itemName"
            className="block text-sm font-medium text-indigo-700 mb-2"
          >
            Item Name (Required)
          </label>
          <input
            id="itemName"
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={itemName}
            name="name"
            onChange={(event) => {
              setItemName(event.target.value);
            }}
            placeholder="e.g., Server Rack Model X"
          />
        </div>

        {/* Custom Fields Section */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-800">
              Custom Fields
            </h3>
            <Button
              type="button"
              onClick={addField}
              className="text-sm px-4 py-2 shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all"
            >
              + Add Field
            </Button>
          </div>

          {fields.map((field) => (
            <div
              key={field.id}
              className="p-4 border border-gray-200 rounded-lg shadow-sm mb-4 bg-gray-50 relative"
            >
              <p className="text-sm font-medium text-gray-600 mb-3">
                Field {field.number}:
              </p>
              <div className="flex flex-col space-y-3">
                <input
                  placeholder="Property name (e.g., Serial Number)"
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                  value={field.name}
                  onChange={(e) =>
                    handleChange(field.id, 'name', e.target.value)
                  }
                />
                <input
                  placeholder="Value (e.g., SN-12345)"
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                  value={field.value}
                  onChange={(e) =>
                    handleChange(field.id, 'value', e.target.value)
                  }
                />
              </div>
              <div className="mt-3 text-right">
                <Button
                  type="button"
                  onClick={() => removeField(field.id)}
                  className="text-sm px-3 py-1 bg-red-500 hover:bg-red-600 text-white border-red-700"
                >
                  Remove Field
                </Button>
              </div>
            </div>
          ))}
          <Button
            type="button"
            onClick={addField}
            className="text-sm px-4 py-2 shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all"
          >
            + Add Field
          </Button>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
          <Button
            type="button"
            onClick={(event) => {
              handleFormSubmission(event);
            }}
            className="text-lg px-8 py-3 shadow-lg hover:shadow-xl transform hover:scale-[1.01] transition-all"
          >
            Add Item
          </Button>
          <Button
            type="button"
            onClick={() => {
              callback(null);
            }}
            className="text-lg px-8 py-3 bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ItemAdd;
