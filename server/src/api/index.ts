import { database } from '@/prisma';
import type { Item, User } from '@/types';
import { NoCollectionClasses } from '@prisma/orm-postgres/orm-client';
import { PostgresTransactionContext } from '@prisma/orm-postgres/runtime';
import type { Contract } from '../../prisma/contract.d.ts';
import bcrypt from 'bcryptjs';

interface ConnectionTest {
  id?: number;
}

export const healthcheck = async () => {
  console.log('\nInitiating database healthcheck...\n');
  try {
    const test = (await database.orm.public.User.select(
      'id',
    ).first()) as ConnectionTest;
    if (Object.hasOwn(test, 'id')) {
      if (typeof test.id === 'number') {
        console.log('Valid database connection!');
        return true;
      }
    }
  } catch (error) {
    console.log('Health check failure! Is the database offline?');
  }
  return false;
};

const setupCheck = async () => {
  try {
    const user = await database.orm.public.User.select('id').first();
    if (user) {
      return true;
    }
  } catch (error) {
    console.error('Error while querying users');
  }

  return false;
};

interface DatabaseTransaction extends PostgresTransactionContext<
  Contract,
  NoCollectionClasses
> {}

export const createUser = async (
  user: User,
  transaction?: DatabaseTransaction,
) => {
  const run = async (dbtx: DatabaseTransaction) => {
    if (!user.username || !user.password) {
      return false;
    }

    const search = await dbtx.orm.public.User.whereUnique({
      username: user.username,
    }).first();

    console.log(search);

    if (search) {
      console.log('username already exists:');
      return false;
    }

    // hash the users password string
    const passwordHash = (await bcrypt.hash(user.password, 12)) as string;
    const username = user.username;
    const role = user.role;
    const preferences = { inventoryView: 'list' };

    const packedUser = {
      username,
      passwordHash,
      role,
      preferences,
    };

    const result = await dbtx.orm.public.User.create(packedUser);
    console.log(result);
    if (result) {
      return true;
    } else {
      return false;
    }
  };

  return transaction ? run(transaction) : database.transaction(run);
};

export const getAllItems = async () => {
  const items: Item[] = await database.orm.public.Item.all();
  return items;
};

export const getItemByID = async (id: number) => {
  const item: Item | null = await database.orm.public.Item.where({
    id,
  }).first();
  return item;
};

export const getItemsFiltered = async (searchTerm: string) => {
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

export const getQuantityOfItems = async (
  searchTerm: string,
  quantity: number,
) => {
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

export const addItem = async (item: Item) => {
  // try {
  //   const result = await database.orm.public.Item.create(null);
  //   return result;
  // } catch (error) {
  //   console.error(error);
  //   return null;
  // }
};

export const deleteItemByID = async (id: number) => {
  return await database.orm.public.Item.where({ id }).delete();
};

export const updateItem = async (newItem: Item) => {
  return await database.orm.public.Item.where({ id: newItem.id }).update({
    ...newItem,
  });
};

const db = {
  healthcheck,
  addItem,
  updateItem,
  getQuantityOfItems,
  deleteItemByID,
  getAllItems,
  getItemByID,
  getItemsFiltered,
  createUser,
  setupCheck,
};

export default db;
