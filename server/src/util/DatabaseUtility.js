import fs from "fs";
import { databaseFilePath } from "../Constants.js";
import { database } from "../../prisma/db.ts";

const decapitalize = (string) => {
  if (!string) return "";

  string = string.split("");
  string[0] = string[0].toLowerCase();

  return string.join("");
};

const capitalize = (string) => {
  if (!string) return "";

  string = string.split("");
  string[0] = string[0].toUpperCase();

  return string.join("");
};

const createArray = (object) => {
  let array = [];
  for (const [key, val] of Object.entries(object)) {
    array.push({ key, val });
  }

  return array;
};

const readDatabase = () => {
  return new Promise((resolve, reject) => {
    // update items in db with data object
    try {
      fs.readFile(databaseFilePath, "utf8", (error, data) => {
        const database = JSON.parse(data);
        return resolve(database); // return database
      });
    } catch (e) {
      console.error(e);
      reject(e);
    }
  });
};

const writeDatabase = (data) => {
  return new Promise((resolve, reject) => {
    fs.writeFile(
      databaseFilePath,
      JSON.stringify(data, null, 2),
      "utf8",
      (e) => {
        if (e) {
          console.error("error writing file:", e);
          return reject(false);
        }
        console.log("file written successfully");
        return resolve(true);
      },
    );
  });
};

// assumes a string
// this function is designed specifically
// to clean the keys of data exported from
// FreshService and our spreadsheets
const cleanKey = (key) => {
  // if (!key.includes(" ")) return;

  let cleanKey = decapitalize(key);

  cleanKey = cleanKey.split("(").join("");
  cleanKey = cleanKey.split(")").join("");

  // capitalize every word but the first one
  cleanKey = cleanKey.split("");
  for (let i = 0; i < cleanKey.length; i++) {
    if (cleanKey[i] === " " && cleanKey[i + 1] !== null) {
      if (cleanKey[i + 1] === "-") continue;

      cleanKey[i + 1] = capitalize(cleanKey[i + 1]);
    }
  }
  cleanKey = cleanKey.join("");

  cleanKey = cleanKey.split("-").join("");
  cleanKey = cleanKey.split(" ").join("");
  return cleanKey;
};

const normalize = (database) => {
  return new Promise((res, rej) => {
    const { items } = database;

    let itemId = 0;
    for (let item of items) {
      itemId++;

      for (let key in item) {
        // if value is empty quotes, replace with real empty string
        if (item[key] === '""') {
          item[key] = "";
        }

        // run key cleaning algo on the key of the item
        // as a string, then use this key to store the value
        // as a new entry into item.
        // delete the old entry
        // if clean key is sound, this should work?
        let cleanedKey = cleanKey(key.toString());
        item[cleanedKey] = item[key];
        delete item[key];
      }
    }
    res(database);
  });
};

const applyTransformationLayer = (database) => {
  console.log("applying transformation layer to keys");
};

const getAllItems = async () => {
  const items = await database.orm.public.Item.all();
  return items;
};

const getItemByID = async (id) => {
  const item = await database.orm.public.Item.where({ id }).first();
  return item;
};

const getItemsFiltered = async (searchTerm) => {
  const items = await database.orm.public.Item.all();
  const filtered = items.filter((item) => {
    for (let key in item) {
      if (
        item[key]?.toString().toLowerCase().includes(searchTerm.toLowerCase())
      ) {
        return true;
      }
    }
  });
  return filtered;
};

const getQuantityofItems = async (searchTerm, quantity) => {
  const items = await database.orm.public.Item.limit(quantity).all();
  const filtered = items.filter((item) => {
    for (let key in item) {
      if (
        item[key]?.toString().toLowerCase().includes(searchTerm.toLowerCase())
      ) {
        return true;
      }
    }
  });
  return filtered;
};

// Parses "MM/DD/YYYY" (and falls back to Date() for ISO-ish strings).
// MM/DD is assumed since your example reads as a US-format date.
const parseDate = (value) => {
  if (!value) return null;
  const m = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const d = new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2]));
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
};

const addItem = async (item) => {
  try {
    const result = await database.orm.public.Item.create({
      name: item.name,
      department: item.department,
      state: item.state ?? "Available",
      serial: item.serial,
      type: item.type,
      manufacturer: item.manufacturer,
      fixedAssetTag: item.fixedAssetTag,
      model: item.model,
      location: item.location,
      macAddress: item.macAddress,
      unlockCode: item.unlockCode,
      purchaseDate: parseDate(item.purchaseDate),
      orderNumber: item.orderNumber,
      btn: item.btn ?? item.bTN ?? item.BTN,
      iCloudCredentials: item.iCloudCredentials,
      customFields: item.customFields,
      updatedAt: new Date(),
      history: (h) =>
        h.create(
          (item.history ?? []).map((snapshot) => {
            // pull history out of the object instead of setting it to undefined
            const { history, ...rest } = snapshot;
            // JSON round-trip guarantees everything left is a legal JsonValue
            return { snapshot: JSON.parse(JSON.stringify(rest)) };
          }),
        ),
    });
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

const deleteItemByID = async (id) => {
  return await database.orm.public.Item.where({ id }).delete();
};

const updateItem = async (newItem) => {
  return await database.orm.public.Item.where({ id: newItem.id }).update({
    btn: newItem.btn ?? newItem.bTN ?? newItem.BTN,
    ...newItem,
  });
};

export {
  addItem,
  updateItem,
  getQuantityofItems,
  deleteItemByID,
  writeDatabase,
  readDatabase,
  normalize,
  getAllItems,
  getItemByID,
  getItemsFiltered,
};
