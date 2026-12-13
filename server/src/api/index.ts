import { database } from '@/prisma';
import type { CreatedUser, Item, User } from '@/types';
import { NoCollectionClasses } from '@prisma/orm-postgres/orm-client';
import { PostgresTransactionContext } from '@prisma/orm-postgres/runtime';
import type { Contract } from '../../prisma/contract.d.ts';
import bcrypt from 'bcryptjs';
import { JsonValue } from '@prisma/orm-postgres/contract-types';

interface DatabaseTransaction extends PostgresTransactionContext<
  Contract,
  NoCollectionClasses
> {}

class DatabaseAPI {
  constructor() {}

  initialized = async () => {
    try {
      const user: User | null = await database.orm.public.User.first();
      if (user) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error(error);
    }
    return false;
  };

  healthCheck = async () => {
    console.log('\nInitiating database healthcheck...\n');
    try {
      await database.orm.public.User.all();
      console.log('Valid database connection!');
      return true;
    } catch (error) {
      console.log('Health check failure! Is the database offline?');
    }
    return false;
  };

  createUser = async (user: User, transaction?: DatabaseTransaction) => {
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
      const role = user.role as 'user' | 'admin' | undefined;
      const preferences = { inventoryView: 'list' } as JsonValue;

      const packedUser: CreatedUser = {
        username: username,
        passwordHash: passwordHash,
        preferences: preferences,
        role: role,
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

  getAllUsers = async () => {
    const users: User[] = await database.orm.public.User.all();
    return users;
  };

  getAllItems = async () => {
    const items: Item[] = await database.orm.public.Item.all();
    return items;
  };

  getItemByID = async (id: number) => {
    const item: Item | null = await database.orm.public.Item.where({
      id,
    }).first();
    return item;
  };

  getItemsFiltered = async (searchTerm: string) => {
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

  getQuantityOfItems = async (searchTerm: string, quantity: number) => {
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

  addItem = async (item: Item) => {
    // try {
    //   const result = await database.orm.public.Item.create(null);
    //   return result;
    // } catch (error) {
    //   console.error(error);
    //   return null;
    // }
  };

  deleteItemByID = async (id: number) => {
    return await database.orm.public.Item.where({ id }).delete();
  };

  updateItem = async (newItem: Item) => {
    return await database.orm.public.Item.where({ id: newItem.id }).update({
      ...newItem,
    });
  };
}

export default new DatabaseAPI();
