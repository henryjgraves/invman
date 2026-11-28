import type { JsonValue } from '@prisma/orm-postgres/target/codec-types';
import { database } from '../../prisma/db.ts';

export interface Item {
  id: number;
  name: string;
  [key: string]: any;
}

interface ItemHistory {
  id: number;
  item: Item;
  snapshot: JsonValue;
}

const getAllItems = async () => {
  const items: Item[] = await database.orm.public.Item.all();
  return items;
};

const getItemByID = async (id: number) => {
  const item: Item | null = await database.orm.public.Item.where({
    id,
  }).first();
  return item;
};

const getItemsFiltered = async (searchTerm: string) => {
  const items: Item[] = await database.orm.public.Item.all();
  const filtered: Item[] = items.filter((item: Item) => {
    for (let key in item) {
      const comparison = item[key].toString().toLowerCase();
      if (comparison.includes(searchTerm.toLowerCase())) {
        return true;
      }
    }
  });
  return filtered;
};

const getQuantityOfItems = async (searchTerm: string, quantity: number) => {
  const items: Item[] = await database.orm.public.Item.limit(quantity).all();
  const filtered = items.filter((item: Item) => {
    for (let key in item) {
      const comparison: string = item[key].toString().toLowerCase();
      if (comparison.includes(searchTerm.toLowerCase())) {
        return true;
      }
    }
  });
  return filtered;
};

const addItem = async (item: Item) => {
  try {
    const result = await database.orm.public.Item.create({
      name: item.name,
      department: item.department,
      state: item.state ?? 'Available',
      serial: item.serial,
      type: item.type,
      manufacturer: item.manufacturer,
      fixedAssetTag: item.fixedAssetTag,
      model: item.model,
      location: item.location,
      macAddress: item.macAddress,
      unlockCode: item.unlockCode,
      purchaseDate: item.purchaseDate,
      orderNumber: item.orderNumber,
      btn: item.btn ?? item.bTN ?? item.BTN,
      iCloudCredentials: item.iCloudCredentials,
      customFields: item.customFields,
      updatedAt: new Date().toString(),
      history: (h) =>
        h.create(
          (item.history ?? []).map((history: ItemHistory) => {
            // pull history out of the object instead of setting it to undefined
            const { snapshot, ...rest } = history;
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

const deleteItemByID = async (id: number) => {
  return await database.orm.public.Item.where({ id }).delete();
};

const updateItem = async (newItem: Item) => {
  return await database.orm.public.Item.where({ id: newItem.id }).update({
    btn: newItem.btn ?? newItem.bTN ?? newItem.BTN,
    ...newItem,
  });
};

export {
  addItem,
  updateItem,
  getQuantityOfItems,
  deleteItemByID,
  getAllItems,
  getItemByID,
  getItemsFiltered,
};
