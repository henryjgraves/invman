import { useContext, useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../components/Card";
import Navigator from "../components/Navigator";
import { ADMIN_ROLE } from "../constants/userConstants";
import InventoryContext from "../context/InventoryContext";
import { useAuth } from "../hooks/useAuth";
import { DatabaseAPI as database } from "../utility/DatabaseAPI";
import Button from "../components/Button";
import Table from "../components/Table";
import { wait, createArray, decapitalize } from "../utility/util";
import Modal from "../components/Modal";
import itemTemplateJSON from "../utility/itemTemplate.json";
import { capitalize } from "../utility/util";

const Inventory = () => {
  const { fetchInventory, fetchQuantityOfInventory, items } =
    useContext(InventoryContext);
  const [addingItemView, setAddingItemView] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [importing, setImporting] = useState(false);
  // get default grid style from user preferences
  const { user } = useAuth();
  const [listStyle, setListStyle] = useState("list");

  const initializeListViewStyle = useCallback(() => {
    setListStyle(
      user.preferences.inventoryView ? user.preferences.inventoryView : "list",
    );
  }, []);

  useEffect(() => {
    fetchQuantityOfInventory("", 50);
    initializeListViewStyle();
    // console.log("inventory use effect called")
  }, [fetchInventory, initializeListViewStyle]);

  const handleImportClick = async () => {
    setImporting(!importing);

    // console.log("importing inventory from csv file")
    // spawn os file dialogue
    const success = await database.uploadFileDialogue("inventory/import");
    // console.log(success);
    // console.log("import status:", success);
    if (success) {
      setImporting(!importing);
    }
  };

  const handleChange = async (event) => {
    setSearchTerm(event.target.value);

    // every time there is a change, set a new timer

    // when the timer is up, fetch inventory
    // after every keystroke, filter the inventory list
    await wait(1000);

    if (event.target.value === "") {
      fetchQuantityOfInventory("", 50);
    } else {
      fetchInventory(event.target.value, 50);
    }
  };

  const handleToggleListView = () => {
    if (listStyle === "grid") {
      setListStyle("list");
    } else {
      setListStyle("grid");
    }
  };

  let renderStyleJSX = "grid grid-cols-4 grid-rows-2 gap-4 m-10";

  if (listStyle === "grid") {
    renderStyleJSX = "grid grid-cols-4 grid-rows-2 gap-4 m-10";
  } else if (listStyle === "list") {
    renderStyleJSX = "flex";
  }

  const loadingCheck = () => {
    if (!items) {
      // still waiting on the promise
      return <p>Loading ...</p>;
    } else {
      return <></>;
    }
  };

  const normalizeDatabase = () => {
    database.normalizeDatabase();
  };

  const handleAddItem = async () => {
    setAddingItemView(!addingItemView);
    let form = document.getElementById("AddItemForm");
    let labels = form.querySelectorAll("label");
    let newItem = {};

    let i = 0;
    labels.forEach((label) => {
      let text = decapitalize(label.textContent);
      // console.log(text);
      newItem[text] = form[i].value;
      i++;
    });

    let itemID = await database.getNewId();
    // console.log(itemID.data)
    newItem.id = itemID.data.id;

    database.addNewItem(newItem);

    // flow is good, getting output on server
  };

  const handleShowModal = () => {};

  const renderModalActionBar = () => {
    return (
      <Button onClick={handleAddItem} primary>
        Add Item
      </Button>
    );
  };

  const renderAddItemForm = () => {
    const renderForm = createArray(itemTemplateJSON).map((field) => {
      if (field.key === "id") return;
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
        onClick={() => setAddingItemView(!addingItemView)}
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
    const linkMap = (item) => {
      if (!item) return "";
      return `/items/${item.id}`;
    };

    // TODO: Generate these dynamically
    const config = [
      { label: "Name", render: (item) => item.name },
      { label: "Department", render: (item) => item.department },
      { label: "State", render: (item) => item.state },
      { label: "Serial", render: (item) => item.serialnumber },
      { label: "Type", render: (item) => item.type },
      { label: "Manufacturer", render: (item) => item.manufacturer },
      { label: "Fixed Asset Tag", render: (item) => item.fixedAssetTag },
      { label: "Model", render: (item) => item.model },
      { label: "Location", render: (item) => item.building },
      { label: "MAC Address", render: (item) => item.macAddress },
      { label: "Unlock Code", render: (item) => item.deviceUnlockCode },
      { label: "Purchase Date", render: (item) => item.purchaseDate },
      { label: "Order Number", render: (item) => item.orderNumber },
      { label: "BTN", render: (item) => item.btn },
      { label: "iCloud Credentials", render: (item) => item.credentials },
    ];

    const data = items.map((item) => {
      return {
        link: linkMap(item),
        name: item["name"],
        department: item["department"],
        state: item["state"],
        serialnumber: item["serial"],
        type: item["type"],
        manufacturer: item["manufacturer"],
        fixedAssetTag: item["fixedAssetTag"],
        model: item["model"],
        building: item["location"],
        macAddress: item["macAddress"],
        deviceUnlockCode: item["unlockCode"],
        purchaseDate: item["purchaseDate"],
        orderNumber: item["orderNumber"],
        btn: item["BTN"],
        credentials: item["iCloudCredentials"],
      };
    });

    const keyFn = (item) => {
      return item.id;
    };

    return (
      <div className="pl-20 pr-20">
        <Table config={config} data={data} keyFn={keyFn} />
      </div>
    );
  };

  const renderGrid = () => {
    return items.map((item) => {
      return (
        <Link to={`/items/${item.id}`}>
          <Card
            key={item.id}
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
    if (!items.length) {
      return (
        <div className="container pt-50">
          <div className="w-1/2 mx-auto">
            <p className="text-9xl text-center">No data! :(</p>
          </div>
        </div>
      );
    } else if (listStyle === "grid") {
      return renderGrid();
    } else if (listStyle === "list") {
      return renderTable();
    }
  };

  return (
    <>
      {addingItemView ? renderAddItemForm() : <></>}
      <Navigator />
      {/* Add an "Add Item" button */}
      {user.role === ADMIN_ROLE ? (
        <div className="pb-5 pt-1">
          <button
            command="show-modal"
            onClick={() => setAddingItemView(true)}
            className="active:bg-blue-300 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            {addingItemView ? "Adding Item..." : "Add Item"}
          </button>
          <button
            onClick={handleImportClick}
            className="active:bg-green-300 bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded ml-4"
          >
            {importing ? "Importing..." : "Import Inventory via Excel file"}
          </button>
          <button
            onClick={normalizeDatabase}
            className="active:bg-red-300 bg-purple-500 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded ml-4"
          >
            Normalize Database (dev build)
          </button>
          <button className="mt-2 active:bg-blue-300 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded ml-4">
            Execute Database Backup (dev build)
          </button>
        </div>
      ) : (
        <></>
      )}
      <div className="flex p-2">
        <Button onClick={handleToggleListView} className="m-1">
          {listStyle === "grid" ? "View as List" : "View as Grid"}
        </Button>
      </div>
      <div className="flex m-5 pt-4 ">
        <div className="flex flex-row w-full"></div>

        <input
          onChange={(e) => handleChange(e)}
          value={searchTerm}
          placeholder="Search..."
          className="flex border w-900 p-4"
        />
        <div className="flex flex-row w-full"></div>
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
