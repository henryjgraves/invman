import Navigator from '../components/Navigator';
import { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import InventoryContext from '../context/InventoryContext';
import { useAuth } from '../hooks/useAuth';
import { ADMIN_ROLE } from '../constants/userConstants';
import {
  FiEdit,
  FiPlus,
  FiEye,
  FiEyeOff,
  FiMinus,
  FiSave,
  FiCopy,
  FiXCircle,
  FiArrowLeft,
  FiBook,
  FiDelete,
} from 'react-icons/fi';
import { capitalize, createArray, decapitalize } from '../../../utilities/util';
import type { Item } from '../../../utilities/types';

import Button from '../components/Button';
import Modal from '../components/Modal';
import ServerAPI from '../utility/DatabaseAPI';

const ItemPage = () => {
  const { id } = useParams();

  const {
    fetchItem,
    item,
    addingItemField,
    newFieldName,
    newFieldValue,
    invalidFieldName,
    addToAll,

    setAddingItemField,
    setItem,
    setAddToAll,
    handleAddNewField,
    handleAddItemFormSubmit,
    handleNewFieldNameChange,
    handleNewFieldValueChange,
  } = useContext(InventoryContext);
  const { user } = useAuth();

  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [filter, setFilter] = useState('');
  const [showEmptyFields, setShowEmptyFields] = useState(true);

  const navigate = useNavigate();

  const userRole = user.role;

  // state for each item field, dynamically create state? What if we add fields?
  // give each input an initial value of the current value instead of placeholder
  // don't make these fields controlled inputs?
  // once the form is filled out, submit for db update
  // any fields that didn't get edited will have the default value of current value

  useEffect(() => {
    fetchItem(id);
  }, [fetchItem, id]);

  const handleToggleEdit = () => {
    setEditing(true);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilter(event.target.value);
  };

  const handleSaveEdit = (event: React.SyntheticEvent) => {
    event.preventDefault();
    console.log('form edit submit');

    const formData = new FormData(event.currentTarget as HTMLFormElement);
    console.log(formData);
    const fields: Record<string, string> = {};
    for (const [key, value] of formData.entries()) {
      if (typeof value === 'string') {
        fields[key] = value;
        console.log(fields[key]);
      }
    }

    const newItem: Item = {
      ...item,
      ...fields,
      updatedAt: new Date().toISOString(),
    };

    // get values from form (formData.append(form[i]))

    newItem.id = item.id;

    setItem(newItem);
    setEditing(false);

    // make network call -- error here atm
    ServerAPI.editItem(newItem);
  };

  const handleDeleteField = async (fieldToDelete) => {
    const res = await ServerAPI.deleteItemField(fieldToDelete, item.id);
    const newItem = res.data.item;
    setItem(newItem);
  };

  const handleCopyFieldValue = (textValue) => {
    navigator.clipboard.writeText(textValue).then(
      () => {
        // success
        console.log('success! text copied!');
      },
      () => {
        console.error('ruh roh raggy!');
      },
    );
  };

  const handleDeleteItem = async (itemID) => {
    const result = await ServerAPI.deleteItemByID(itemID);
    console.log(result);
    if (result) {
      navigate('/inventory');
    } else {
      console.error('critical oopsies');
    }
  };

  const renderDeleteJSX = (fieldToDelete) => {
    if (!deleting) return;
    return (
      <div className="pr-5 pt-1 text-red-700 hover:cursor-pointer hover:text-red-500">
        <button
          onClick={() => {
            handleDeleteField(fieldToDelete);
          }}
        >
          <FiXCircle />
        </button>
      </div>
    );
  };

  const renderItemDetails = () => {
    let filteredKeys = createArray(item).filter((item) => {
      if (item.key === 'id') return;
      if (item.key === 'history') return;
      if (item.key === 'customFields') return;
      if (!showEmptyFields && item.val === '') return;
      if (item.key.toLowerCase().includes(filter.toLowerCase())) {
        item.key = capitalize(item.key);
        return true;
      }
      if (item.val.toString().toLowerCase().includes(filter.toLowerCase())) {
        return true;
      }
      return false;
    });

    const renderCopyIcon = (textValue) => {
      return (
        <FiCopy
          className="hover:cursor-pointer hover:text-gray-500"
          onClick={() => {
            handleCopyFieldValue(textValue);
          }}
        />
      );
    };

    const renderEditIcon = () => {
      if (user.role !== 'admin') return;
      return (
        <FiEdit
          className="hover:cursor-pointer hover:text-gray-500"
          onClick={() => {
            handleToggleEdit();
          }}
        />
      );
    };

    let index = 0;

    // filteredKeys.sort((a, b) => {
    //   a.key.localeCompare(b.key);
    // });

    return (
      // <Table config={config} data={filteredKeys} keyFn={keyFn} edit={editing} />
      filteredKeys.map((item) => {
        let generalClasses =
          'p-2 w-4/6 flex hover:cursor-pointer hover:bg-gray-200';
        let bgClass = generalClasses;
        index % 2 == 0
          ? (bgClass = generalClasses)
          : (bgClass = `${generalClasses} bg-gray-100`);
        index++;
        return (
          <div key={index} className={bgClass}>
            {renderDeleteJSX(item.key)}
            <div className="flex-row">{capitalize(item.key)}</div>
            <div className="flex-row flex-1">
              <div className="float-right p-1">{item.val}</div>
            </div>
            <div className="pl-5 mt-1">{renderCopyIcon()}</div>
            <div className="pl-5 mt-1">{renderEditIcon()}</div>
          </div>
        );
      })
    );
  };

  const renderItemDetailsEditing = () => {
    let formFields = createArray(item).map((itemData) => {
      if (!itemData || !itemData.key) return;
      if (itemData.key === undefined) return;
      if (itemData.key === 'id') return;
      if (itemData.key === 'customFields') return;
      if (itemData.key === 'createdAt') return;
      if (itemData.key === 'updatedAt') return;
      return itemData;
    });
    let index = 0;

    // formFields.sort((a, b) => {
    //   a.key.localeCompare(b.key);
    // });

    return (
      <div className="">
        <form
          id="EditItemForm"
          onSubmit={(e) => {
            handleSaveEdit(e);
          }}
        >
          {formFields.map((field) => {
            if (!field || !field.key) return;
            if (field.key == 'history') return;
            if (!showEmptyFields) {
              if (field.val.toString() === '') {
                return;
              }
            }
            let generalClasses =
              'p-2 w-4/6 flex hover:cursor-pointer hover:bg-gray-200';
            let bgClass = generalClasses;
            index % 2 == 0
              ? (bgClass = generalClasses)
              : (bgClass = `${generalClasses} bg-gray-100`);
            index++;
            return (
              <div>
                <div key={index} className={bgClass}>
                  {renderDeleteJSX()}
                  <label className="flex-row">
                    {capitalize(field.key.toString())}
                  </label>
                  <div className="flex-row flex-1">
                    <input
                      name={field.key.toString()}
                      defaultValue={field.val.toString()}
                      className="float-right text-right bg-blue-100 p-1"
                    />
                  </div>
                  <div className="pl-5 mt-1" onClick={handleCopyFieldValue}>
                    <FiCopy />
                  </div>
                  <button type="submit">
                    <div className="pl-5 mt-1">
                      <FiSave />
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
        </form>
      </div>
    );
  };

  const renderModal = () => {
    let inputClassNames = 'border p-2 m-3';
    return (
      <form>
        <div className="flex pb-10">
          <div className="flex flex-col">
            <label>Field name</label>
            <input
              onChange={handleNewFieldNameChange}
              value={newFieldName}
              className={inputClassNames}
              placeholder="Field Value"
            />
          </div>
          <div className="flex flex-col">
            <label>Initial Value</label>
            <input
              onChange={handleNewFieldValueChange}
              value={newFieldValue}
              className={inputClassNames}
              placeholder="default value"
            />
          </div>
        </div>

        {invalidFieldName !== '' ? (
          <p className="text-red-500 text-lg">{invalidFieldName}</p>
        ) : (
          <></>
        )}
      </form>
    );
  };

  const renderAdminControls = () => {
    if (userRole !== ADMIN_ROLE) return;
    let deleteButtonClasses = 'text-white bg-red-500';
    let deleteButtonText = 'Delete Fields';

    if (deleting) {
      deleteButtonClasses = 'text-black bg-green-200 h-10 hover:bg-green-300';
      deleteButtonText = 'Done Deleting';
    }

    const generalButtonClasses = 'ml-4 w-40 mt-5';

    const renderDeleteControl = () => {
      return (
        <>
          {userRole === ADMIN_ROLE ? (
            <Button
              onClick={() => handleDeleteItem(item.id)}
              danger
              className={generalButtonClasses}
            >
              DELETE ITEM
              <FiXCircle />
            </Button>
          ) : (
            <></>
          )}
        </>
      );
    };

    return (
      <div>
        {editing ? (
          <Button
            success
            className={generalButtonClasses}
            onClick={(e) => {
              handleSaveEdit(e);
            }}
          >
            Save
            <FiSave />
          </Button>
        ) : (
          <Button
            onClick={handleToggleEdit}
            className={generalButtonClasses}
            primary
          >
            Edit
            <FiEdit />
          </Button>
        )}
        {/* <Button
          onClick={handleAddNewField}
          className={generalButtonClasses}
          secondary
        >
          Add new Field
          <FiPlus />
        </Button> */}
        {/* <Button
          onClick={() => setDeleting(!deleting)}
          className={`${deleteButtonClasses} ${generalButtonClasses}`}
        >
          {deleteButtonText}
          {!deleting ? <FiMinus /> : <></>}
        </Button> */}
        {renderDeleteControl()}
      </div>
    );
  };

  const renderControls = () => {
    let hiding = 'text-white bg-black border border-green ml-4 w-40';
    let showing = 'ml-4 border border-black w-40 mt-5';
    return (
      <div className="mx-auto">
        <Button
          className={showEmptyFields ? showing : hiding}
          onClick={() => setShowEmptyFields(!showEmptyFields)}
        >
          {showEmptyFields ? 'Hide Empty Fields' : 'Show Empty Fields'}
          {showEmptyFields ? <FiEye /> : <FiEyeOff />}
        </Button>
        <Link key={item.id} to={`/items/history/${item.id}`}>
          <Button success className="ml-4 w-40 mt-5">
            Item History <FiBook />
          </Button>
        </Link>
      </div>
    );
  };

  const toggle = (e) => {
    e.preventDefault();
    setAddToAll(!addToAll);
  };

  const actionBar = (
    <div className="flex">
      <Button className="flex mr-4" secondary onClick={toggle}>
        {addToAll ? (
          <p className="text-green-300">Adding field to all assets!</p>
        ) : (
          <p className="text-white">Add field to all assets?</p>
        )}
      </Button>
      <Button
        className="flex w-40"
        primary
        onClick={(e, addToAll) => handleAddItemFormSubmit(e, addToAll)}
      >
        Add New Field
      </Button>
    </div>
  );

  const renderItems = () => {
    if (editing) {
      return renderItemDetailsEditing();
    } else {
      return renderItemDetails();
    }
  };

  return (
    <>
      {addingItemField ? (
        <Modal onClick={() => setAddingItemField(false)} actionBar={actionBar}>
          {renderModal()}
        </Modal>
      ) : (
        <></>
      )}
      <Navigator />

      <Button
        className="m-4"
        secondary
        onClick={() => {
          navigate('/inventory');
        }}
      >
        <div className="flex">
          <FiArrowLeft className="mt-1 mr-2 text-lg " />
          Back
        </div>
      </Button>

      <center>
        <div className="flex">
          <div className="flex-col pt-20">
            {renderControls()}
            {renderAdminControls()}
          </div>
          <div className="flex-col p-10 w-full">
            <h1 className="text-2xl font-bold mb-4">
              {editing ? (
                <p className="text-red-700">EDITING {item.name}</p>
              ) : (
                <p>{item.name} - Asset Details</p>
              )}
            </h1>

            <div className="">
              <input
                onChange={handleChange}
                value={filter}
                placeholder="Filter"
                className="flex-col border p-3 ml-5 mb-5"
              />
            </div>
            {renderItems()}
          </div>
        </div>
      </center>
    </>
  );
};

export default ItemPage;
