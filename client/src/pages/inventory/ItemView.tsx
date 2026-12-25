import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/auth';
import type { CustomField } from '@/types';
import { createArray } from '@/utils/index';
import Button from '@/components/Button';
import ServerAPI from '@/api';
import Loading from '@/components/Loading';
import Modal from '@/components/Modal';
import Navigator from '@/components/Navigator'

type EditField = {
  id: string;
  number: number;
  name: string;
  value: string;
};

/**
 * Component responsible for displaying and editing all details of a single
 * inventory item.
 */
const ItemView = () => {
  const [item, setItem] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [editFields, setEditFields] = useState<EditField[]>([]);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Load the item whenever the route id changes.
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      setLoading(true);
      try {
        const res = await ServerAPI.getItem(id);
        if (cancelled) return;
        hydrate(res.data);
        console.log(res.data);
      } catch (error) {
        console.error('Error while loading item: ', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    init();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Push API data into local state, normalising the field shape once.
  const hydrate = (data: any) => {
    setItem(data);
    setEditName(data?.name ?? '');
    setEditFields(
      createArray(data?.fields).map((f: CustomField, idx: number) => ({
        id: crypto.randomUUID(),
        number: idx + 1,
        name: f?.key ?? '',
        value: f?.val ?? '',
      })),
    );
  };

  const addField = () => {
    setEditFields((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        number: prev.length + 1,
        name: '',
        value: '',
      },
    ]);
  };

  const removeField = (fieldId: string) => {
    setEditFields((prev) =>
      prev
        .filter((f) => f.id !== fieldId)
        .map((f, idx) => ({ ...f, number: idx + 1 })),
    );
  };

  const handleChange = (
    fieldId: string,
    key: 'name' | 'value',
    newValue: string,
  ) => {
    setEditFields((prev) =>
      prev.map((f) => (f.id === fieldId ? { ...f, [key]: newValue } : f)),
    );
  };

  // Toggle editing. Entering edit mode re-seeds from the last saved item so
  // discarded changes don't linger.
  const toggleEdit = () => {
    if (editing) {
      // Cancel: restore from the saved item.
      hydrate(item);
    }
    setEditing((v) => !v);
  };

  const saveEdit = async () => {
    setSaving(true);
    try {
      // Map the edit rows back to the API's { key, val } shape.
      const fields = editFields.reduce((acc: Record<string, string>, f) => {
        const key = f.name.trim();
        if (key) acc[key] = f.value;
        return acc;
      }, {});

      console.log(item.id);
      const res = await ServerAPI.updateItem({
        id: item.id,
        name: editName,
        fields,
      });

      // Re-seed local state from the server response so both stay in sync.
      // hydrate(res?.data ?? { ...item, name: editName, fields });
      setEditing(false);
    } catch (error) {
      console.error('Error while saving item: ', error);
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async () => {
    try {
      await ServerAPI.deleteItemByID(item?.id);
    } catch (error) {
      console.error('Error while deleting item: ', error);
    }
    setConfirmDelete(false);
    navigate('/inventory');
  };

  if (loading) {
    return <Loading />;
  }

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

  const canEdit = user?.role === 'admin' || user?.role === 'manager';

  const renderCustomFields = () => {
    return (
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">
          {editing ? 'Editing Details' : 'Details'}
        </h3>

        {editFields.length === 0 && !editing ? (
          <p className="text-gray-500 text-sm">No details to show.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
            {editFields.map((field) => (
              <div key={field.id} className="col-span-1">
                {editing ? (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <input
                        className="p-1 border rounded font-bold text-gray-600 flex-1 text-xs uppercase tracking-wider"
                        placeholder="Field name"
                        value={field.name}
                        onChange={(e) =>
                          handleChange(field.id, 'name', e.target.value)
                        }
                      />
                      <button
                        type="button"
                        className="text-xs text-red-600 hover:text-red-700 px-2"
                        onClick={() => removeField(field.id)}
                        aria-label={`Remove ${field.name || 'field'}`}
                      >
                        ✕
                      </button>
                    </div>
                    <input
                      className="p-1 border rounded text-gray-700 block text-xs"
                      placeholder="Value"
                      value={field.value}
                      onChange={(e) =>
                        handleChange(field.id, 'value', e.target.value)
                      }
                    />
                  </div>
                ) : (
                  <>
                    <span className="p-1 font-bold text-gray-400 block text-xs uppercase tracking-wider">
                      {field.name}
                    </span>
                    <span className="p pl-3 font-bold block text-xs uppercase tracking-wider">
                      {field.value}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {editing && (
          <button
            type="button"
            className="mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
            onClick={addField}
          >
            + Add field
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <Navigator />
      {confirmDelete && (
        <Modal
          onClick={() => setConfirmDelete(false)}
          actionBar={
            <>
              <Button
                onClick={deleteItem}
                className="pr-20 p-2 m-2 font-bold"
                danger
              >
                Yeah dude, nuke it.
              </Button>
              <Button
                onClick={() => setConfirmDelete(false)}
                className="pr-20 p-2 m-2"
                primary
              >
                NOOOO!
              </Button>
            </>
          }
        >
          <h1 className="font-bold text-2xl pb-10">Deleting {editName}</h1>
          Are you sure?
        </Modal>
      )}

      <div className="mt-10 max-w-4xl mx-auto p-8 bg-white rounded-xl shadow-2xl border border-gray-100">
        <header className="mb-8 pb-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            {editing ? (
              <input
                className="text-3xl italic font-bold border p-2 rounded-lg"
                placeholder="Item name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            ) : (
              <h1 className="text-3xl font-bold p-2 rounded">{editName}</h1>
            )}

            <Button
              type="button"
              className="hover:bg-gray-200"
              onClick={() => navigate('/inventory')}
            >
              &larr; Back
            </Button>
          </div>
          ITEM ID: {item?.id}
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
        <div className="mb-10">{renderCustomFields()}</div>

        {/* Action Footer */}
        <div className="mt-10 pt-6 border-t flex justify-between items-center">
          <div className="flex space-x-4">
            {canEdit &&
              (editing ? (
                <>
                  <Button
                    type="button"
                    className="text-base px-6 py-2 bg-blue-400 rounded-lg hover:bg-blue-500 text-white shadow-md"
                    onClick={saveEdit}
                    disabled={saving}
                  >
                    {saving ? 'Saving…' : 'Save'}
                  </Button>
                  <Button
                    type="button"
                    className="text-base px-6 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 text-gray-700 shadow-md"
                    onClick={toggleEdit}
                    disabled={saving}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  className="text-base px-6 py-2 bg-blue-400 rounded-lg hover:bg-blue-500 text-white shadow-md"
                  onClick={toggleEdit}
                >
                  Edit Item
                </Button>
              ))}

            <Button
              type="button"
              className="text-base px-6 py-2 bg-blue-400 rounded-lg hover:bg-blue-500 text-white shadow-md"
              onClick={() => {
                navigate(`/items/${item.id}/history`);
              }}
            >
              History
            </Button>
          </div>

          {canEdit && (
            <Button
              type="button"
              className="text-base px-6 py-2 bg-red-600 hover:bg-red-700 text-white shadow-md"
              onClick={() => setConfirmDelete(true)}
              disabled={editing}
            >
              Delete Item
            </Button>
          )}
        </div>
      </div>
    </>
  );
};

export default ItemView;
