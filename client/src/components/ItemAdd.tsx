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
    <>
      <form
        id="AddItemForm"
        className=""
        onSubmit={(event) => handleFormSubmission(event)}
      >
        <div className="flex flex-col pb-10">
          <label className="mt-5">Item Name (required)</label>
          <input
            className="mt-1 mb-5 p-2 border mr-50"
            value={itemName}
            name="name"
            onChange={(event) => {
              setItemName(event.target.value);
            }}
          />
          <hr />
          <p>Custom Fields</p>
          <Button onClick={() => addField()}>New Field + </Button>

          {fields.map((field) => (
            <div key={field.id} className="pt-5">
              <p>New Field {field.number}</p>
              <input
                placeholder="Property name"
                className="mt-1 p-2 border mr-50"
                value={field.name}
                onChange={(e) => handleChange(field.id, 'name', e.target.value)}
              />
              <input
                placeholder="Value"
                className="mt-1 p-2 border mr-50"
                value={field.value}
                onChange={(e) =>
                  handleChange(field.id, 'value', e.target.value)
                }
              />
              <div>
                <Button
                  className="mt-1"
                  type="button"
                  onClick={() => removeField(field.id)}
                >
                  Remove Field
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-10">
          <Button
            type="submit"
            onClick={(event) => {
              handleFormSubmission(event);
            }}
          >
            Add Item
          </Button>
          <Button onClick={() => callback(null)}>Cancel</Button>
        </div>
      </form>
    </>
  );
};

export default ItemAdd;
