import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInventory } from '@/hooks/inventory';
import type { Item, CustomField } from '@/types';
import { createArray } from '@/utils/index';
import Button from '@/components/Button';
import ServerAPI from '@/api';
import { useAuth } from '@/hooks/auth';
import Loading from '@/components/Loading';
import Modal from '@/components/Modal';

/**
 * Component responsible for displaying all comprehensive details of a single inventory item.
 */
const ItemView = () => {
  const [item, setItem] = useState({
    id: 0,
    name: '',
    fields: {
      key: '',
      val: '',
    },
    createdBy: '',
    createdAt: Date.now(),
    updatedBy: '',
    updatedAt: Date.now(),
  });

  const [editFields, setEditFields] = useState([
    { id: crypto.randomUUID(), number: 1, name: '', value: '' },
  ]);
  const [fieldCount, setFieldCount] = useState(1);

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      // fetch item in question
      const i = await ServerAPI.getItem(id);
      setEditFields(i.data.fields);
      setItem(i.data);
      console.log(i.data.fields);
    };
    init();
  }, [ServerAPI, id]);

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto mt-10 p-12 bg-white rounded-xl shadow-lg text-center">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Item Details View
        </h2>
        <p className="text-gray-500">
          Please select an item from the inventory list on the main page to view
          its full details here.
        </p>
        <Button className="w-full mt-10" onClick={() => navigate('/inventory')}>
          Return
        </Button>
      </div>
    );
  }

  if (Object.keys(item).length === 0) {
    return <Loading />;
  }

  const addField = () => {
    setFieldCount(fieldCount + 1);
    setEditFields([
      ...editFields,
      { id: crypto.randomUUID(), number: fieldCount, name: '', value: '' },
    ]);
  };

  const removeField = (id) => {
    setFieldCount(fieldCount - 1);
    setEditFields(editFields.filter((f) => f.id !== id));
  };

  const handleChange = (id, key, newValue) => {
    setEditFields(
      editFields.map((f) => (f.id === id ? { ...f, [key]: newValue } : f)),
    );
  };

  const mapFieldsToInputs = (fields: CustomField[]) => {
    const inputClass = 'p-2 border ml-2';
    const map = fields.map((field) => {
      return (
        <>
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">
              Editing Details
            </h3>

            <input className={inputClass} placeholder={field.key} />
            <input className={inputClass} placeholder={field.val} />
          </div>
        </>
      );
    });
    return map;
  };

  // Helper function to render custom fields
  const renderCustomFields = (fields: CustomField[]) => {
    if (!fields) return <></>;
    if (fields.length === 0) return <></>;

    const inputClass = 'p-2 border ml-2';

    return (
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">
          {editing ? 'Editing Details' : 'Details'}
        </h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
          {fields.map((field: CustomField) => (
            <div key={field.key} className="col-span-1">
              {editing ? (
                <input
                  className="p-1 border rounded font-bold text-gray-600 block text-xs uppercase tracking-wider"
                  placeholder={field.key}
                  value={field.key}
                  onChange={(e) => {
                    handleChange(field.id, 'name', e.target.value);
                  }}
                />
              ) : (
                <span className="p-1 font-bold text-gray-400 block text-xs uppercase tracking-wider">
                  {field.key}
                </span>
              )}

              {editing ? (
                <input
                  className="p-1 border rounded font-bold text-gray-600 block text-xs uppercase tracking-wider"
                  placeholder={field.val}
                  value={field.val}
                  onChange={(e) => {
                    handleChange(field.id, 'value', e.target.value);
                  }}
                />
              ) : (
                <span className="p pl-3 font-bold  block text-xs uppercase tracking-wider">
                  {field.val}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      {confirmDelete ? (
        <Modal
          onClick={() => setConfirmDelete(!confirmDelete)}
          actionBar={
            <>
              <Button
                onClick={() => setConfirmDelete(!confirmDelete)}
                className="pr-20 p-2 m-2 font-bold"
                danger
              >
                Yeah dude, nuke it.
              </Button>
              <Button
                onClick={() => setConfirmDelete(!confirmDelete)}
                className="pr-20 p-2 m-2"
                primary
              >
                NOOOO!
              </Button>
            </>
          }
        >
          <h1 className="font-bold text-2xl pb-10">Deleting {item?.name}</h1>
          Are you sure?
        </Modal>
      ) : (
        <></>
      )}
      <div className="mt-20 max-w-4xl mx-auto p-8 bg-white rounded-xl shadow-2xl border border-gray-100">
        <header className="mb-8 pb-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            {editing ? (
              <input
                className="text-3xl italic font-bold border p-2 border-lg rounded"
                placeholder={item?.name}
              />
            ) : (
              <h1 className="text-3xl font-bold  p-2  rounded">{item?.name}</h1>
            )}
            <Button
              type="button"
              className="hover:bg-gray-200"
              onClick={() => {
                navigate('/inventory');
              }}
            >
              &larr; Back
            </Button>
          </div>
        </header>

        {/* Core Metadata */}
        <section className="mb-8 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-base">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase">
                Created By
              </p>
              <p className="text-gray-800 font-semibold">{item?.createdBy}</p>
              <p className="text-gray-500 uppercase text-sm font-medium">
                on {new Date(item?.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase">
                Last Updated
              </p>
              <p className="text-gray-800 font-semibold">
                {new Date(item?.updatedAt || Date.now()).toLocaleDateString()}
              </p>
            </div>
          </div>
        </section>

        {/* Full Details Section */}
        <div className="mb-10">
          {editFields ? <></> : renderCustomFields(createArray(item?.fields))}
        </div>

        {/* Action Footer */}
        <div className="mt-10 pt-6 border-t flex justify-between items-center">
          <div className="flex space-x-4">
            {user.role === 'admin' || user.role === 'manager' ? (
              <>
                <Button
                  type="button"
                  className="text-base px-6 py-2 bg-blue-400 rounded-lg hover:bg-blue-500 text-white shadow-md"
                  onClick={() => setEditing(!editing)}
                >
                  {editing ? 'Done' : 'Edit Item'}
                </Button>
              </>
            ) : (
              <></>
            )}
            <Button
              type="button"
              className="text-base px-6 py-2 bg-blue-400 rounded-lg hover:bg-blue-500 text-white shadow-md"
              onClick={() => {}}
            >
              History
            </Button>
          </div>

          {user.role === 'admin' || user.role === 'manager' ? (
            <Button
              type="button"
              className="text-base px-6 py-2 bg-red-600 hover:bg-red-700 text-white shadow-md"
              onClick={() => {
                // Placeholder: Logic to confirm and execute item deletion
                setConfirmDelete(!confirmDelete);
              }}
            >
              Delete Item
            </Button>
          ) : (
            <></>
          )}
        </div>
      </div>
    </>
  );
};

export default ItemView;
