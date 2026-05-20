import Navigator from "../components/Navigator";
import { useContext, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import InventoryContext from '../context/InventoryContext'
import { useAuth } from '../hooks/useAuth'
import { ADMIN_ROLE } from '../constants/userConstants'
import { FiEdit, FiPlus, FiEye, FiEyeOff, FiMinus, FiSave, FiCopy, FiXCircle, FiArrowLeft, FiBook } from 'react-icons/fi';
import { capitalize, createArray, decapitalize } from '../utility/util'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import Table from '../components/Table'
import DatabaseAPI from "../utility/DatabaseAPI";

const ItemView = () => {
    // api request for item id
    const itemParam = useParams();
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
    const [filter, setFilter] = useState("");
    const [showEmptyFields, setShowEmptyFields] = useState(true)


    const navigate = useNavigate();

    const userRole = user.role;

    // state for each item field, dynamically create state? What if we add fields?
    // give each input an initial value of the current value instead of placeholder
    // don't make these fields controlled inputs?
    // once the form is filled out, submit for db update
    // any fields that didn't get edited will have the default value of current value

    useEffect(() => {
        let query = itemParam.id;
        if (!query) {
            query = itemParam.Asset_Tag;
        }
        fetchItem(query)
    }, [fetchItem, itemParam]);

    const handleToggleEdit = () => {
        setEditing(true);
    }

    const handleChange = (event) => {
        setFilter(event.target.value);
    }

    const handleSaveEdit = () => {

        let form = document.getElementById("EditItemForm");
        let labels = form.querySelectorAll('label');
        let newItem = {}

        // get values from form (formData.append(form[i]))

        let i = 0;
        labels.forEach((label) => {
            let text = decapitalize(label.textContent)
            console.log(text);
            newItem[text] = form[i].value
            i++;
        });

        newItem.id = item.id;
        // console.log(newItem);

        // is this method always going to work?
        // maybe?

        setItem(newItem);
        setEditing(false);

        // make network call
        DatabaseAPI.editItem(newItem, parseInt(newItem.id))

        // console.log(item);
    }

    const handleDeleteField = () => {
        setDeleting(!deleting)
    }

    const handleCopyFieldValue = (textValue) => {
        console.log(textValue)
        navigator.clipboard.writeText(textValue).then(
            () => {
                // success
                console.log("success! text copied!");
            },
            () => {
                console.error("wtf happened?");
            }
        );
    }

    const renderItemDetails = () => {
        // if editing this data, the input to the table data
        // will be text inputs?

        // maybe edit differently?
        // different function?
        console.log(item)
        let filteredKeys = createArray(item).filter((item) => {
            console.log(item);

            if (item.key === 'id') return;
            if (item.key === 'history') return;
            if (!showEmptyFields && item.val === '') return;
            if (item.key.toLowerCase().includes(filter.toLowerCase())) {
                item.key = capitalize(item.key)
                return true;
            }
            if (item.val.toString().toLowerCase().includes(filter.toLowerCase())) {
                return true;
            }
            return false;
        });

        const renderCopyIcon = (textValue) => {
            return (
                <div className="flex pt-6 mr-4">
                    <FiCopy className="pt-6 mr-4" onClick={() => { handleCopyFieldValue(textValue) }} className="text-lg hover:cursor-pointer hover:text-2xl" />
                </div>
            );
        }

        const renderEditIcon = () => {
            return (
                <div className="flex pt-6 mr-4">
                    <FiEdit className="pt-6 mr-4" onClick={() => { handleToggleEdit() }} className="text-lg hover:cursor-pointer hover:text-2xl" />
                </div>
            );
        }

        const config = [
            { label: "Field", render: (item) => item.key },
            { label: "Value", render: (item) => item.val },
            { label: "", render: (item) => renderCopyIcon(item.val) },
            { label: "", render: () => renderEditIcon() }
        ]

        const keyFn = (item) => {
            return item.key
        }

        return <Table config={config} data={filteredKeys} keyFn={keyFn} />
    }

    const renderItemDetailsEditing = () => {
        // dynamically render a form based on the current item
        // refactor this to be an inplace edit within the table
        // that is showing without editing.

        let formFields = createArray(item).map((itemData) => {
            if (!itemData || !itemData.key) return;
            if (itemData.key === undefined) return;
            if (itemData.key === 'id') return;
            return itemData
        });

        return (
            <div className="border w-200 shadow rounded-lg p-1 m-4 flex">
                <form id="EditItemForm" onSubmit={(e) => {
                    e.preventDefault()
                    console.log("form submitted")
                }}>

                    {
                        formFields.map((field) => {
                            if (!field || !field.key) return;
                            if (!showEmptyFields) {
                                if (field.val.toString() === '') {
                                    return;
                                }
                            }
                            return (
                                <div className="p-2">
                                    <label className="flex">{capitalize(field.key.toString())}</label>
                                    <div className="flex">
                                        <input className="flex border p-2 bg-gray-200 w-100 rounded focus:bg-white" defaultValue={field.val.toString()} />
                                        <div className="ml-4 pt-2">
                                            <FiSave onClick={() => { handleSaveEdit() }} className="text-2xl hover:cursor-pointer hover:text-3xl" />
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    }
                </form>
            </div>
        );
    }

    const renderModal = () => {
        let inputClassNames = "border p-2 m-3"
        return (
            <form>
                <div className="flex pb-10">
                    <div className="flex flex-col">
                        <label>Field name</label>
                        <input onChange={handleNewFieldNameChange} value={newFieldName} className={inputClassNames} placeholder="Field Value" />
                    </div>
                    <div className="flex flex-col">
                        <label>Initial Value</label>
                        <input onChange={handleNewFieldValueChange} value={newFieldValue} className={inputClassNames} placeholder="default value" />
                    </div>
                </div>

                {invalidFieldName !== "" ? <p className="text-red-500 text-lg">{invalidFieldName}</p> : <></>}
            </form>
        );
    }

    const renderAdminControls = () => {
        if (userRole !== ADMIN_ROLE) return;
        let deleteButtonClasses = ""
        let deleteButtonText = "Delete a Field"

        if (deleting) {
            deleteButtonClasses = "text-black"
            deleteButtonText = "Done Deleting?"
        }

        return (
            <div>
                <div className="flex pb-5">
                    <div className="ml-5 mr-5 flex">
                        {editing ?
                            <div className="m-2">
                                <Button success className="w-30" onClick={(e) => { handleSaveEdit(e) }}>
                                    Save<FiSave />
                                </Button>
                            </div>
                            :
                            <Button primary className="w-30" onClick={handleToggleEdit}>Edit<FiEdit /></Button>
                        }
                        <Button onClick={handleAddNewField} className="ml-4" secondary>
                            Add new Field<FiPlus />
                        </Button>
                        <Button onClick={handleDeleteField} danger className={`ml-4 ${deleteButtonClasses}`}>
                            {deleteButtonText}{!deleting ? <FiMinus /> : <></>}
                        </Button>

                    </div>
                </div>
            </div>
        );
    }

    const renderControls = () => {
        let hiding = "text-white bg-black border border-green"
        let showing = ""
        return (
            <div className="pb-3">
                <Button className={showEmptyFields ? showing : hiding} onClick={() => setShowEmptyFields(!showEmptyFields)}>
                    {showEmptyFields ? "Hide Empty Fields" : "Show Empty Fields"}
                    {showEmptyFields ? <FiEye /> : <FiEyeOff />}
                </Button>
            </div>
        )
    }

    const toggle = (e) => {
        e.preventDefault();
        setAddToAll(!addToAll);
    }

    const actionBar = (
        <div className="flex">
            <Button className="flex mr-4" secondary onClick={toggle} >
                {
                    addToAll ?
                        <p className="text-green-300">
                            Adding field to all assets!
                        </p>
                        :
                        <p className="text-white">
                            Add field to all assets?
                        </p>
                }
            </Button>
            <Button className="flex w-40" primary onClick={(e, addToAll) => handleAddItemFormSubmit(e, addToAll)}>
                Add New Field
            </Button>

        </div>
    );

    return (
        <>
            {
                addingItemField ?
                    <Modal
                        onClick={() => setAddingItemField(false)}
                        actionBar={actionBar}>
                        {renderModal()}
                    </Modal>
                    :
                    <></>
            }
            <Navigator />

            <Button className="m-4" secondary
                onClick={() => { navigate("/inventory") }}
            >
                <div className="flex"><FiArrowLeft className="mt-1 mr-2 text-lg " />Back</div>

            </Button>

            <div className="p-10  w-full">
                <h1 className="text-2xl font-bold mb-4">
                    {editing ? <p className="text-red-700 text-4xl">EDITING ASSET</p> : <p>Asset Details - {item.name}</p>}
                </h1>
                <div className="flex">
                    {renderAdminControls()}
                    {renderControls()}
                </div>
                <div className="flex">
                    <input onChange={handleChange} value={filter} placeholder="Filter" className="flex-col" className="border p-3 ml-5" />
                    <Button success className="ml-5"> Item History <FiBook /> </Button>
                </div>
                {editing ? renderItemDetailsEditing() : renderItemDetails()}
            </div >
            {
                userRole === ADMIN_ROLE ?
                    <Button danger className="ml-4 mb-100">
                        DELETE ITEM
                        <FiXCircle />
                    </Button>
                    :
                    <></>
            }
        </>
    );
}

export default ItemView;