import { database } from '@/prisma';
import type { StoredUser, Item, User } from '@/types';
import { NoCollectionClasses } from '@prisma/orm-postgres/orm-client';
import { PostgresTransactionContext } from '@prisma/orm-postgres/runtime';
import type { Contract } from '../../prisma/contract.d.ts';
import bcrypt from 'bcryptjs';
import { JsonValue } from '@prisma/orm-postgres/contract-types';
import { createArray } from '@/util';

interface DatabaseTransaction extends PostgresTransactionContext<
  Contract,
  NoCollectionClasses
> {}

class DatabaseAPI {
  constructor() {}

  /**
   * @name initialized
   * @description Checks if the app has been initialized
   * @returns
   */
  initialized = async () => {
    try {
      const user: User | null = await database.orm.public.User.first();
      if (user) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Error while checking init: ', error);
    }
    return false;
  };

  /**
   * @name healthCheck
   * @returns
   */
  healthCheck = async () => {
    console.log('\nInitiating database healthcheck...\n');
    try {
      await database.orm.public.User.first();
      console.log('Valid database connection!');
      return true;
    } catch (error) {
      console.log('Health check failure! Is the database offline?');
    }
    return false;
  };

  /**
   * @name createUser
   * @param user
   * @returns
   */
  createUser = async (user: User): Promise<User | null> => {
    try {
      return await database.transaction(async (dbtx: DatabaseTransaction) => {
        if (!user.username || !user.password) {
          return null;
        }

        const search = await dbtx.orm.public.User.whereUnique({
          username: user.username,
        }).first();

        console.log('existing username? (null is good): ', search);

        if (search) {
          console.log('username already exists:');
          return null;
        }

        // hash the users password string
        const passwordHash = (await bcrypt.hash(user.password, 12)) as string;
        const username = user.username;
        const role = user.role as 'user' | 'admin' | undefined;
        const preferences = { inventoryView: 'list' } as JsonValue;

        const packedUser: User = {
          username,
          passwordHash,
          preferences,
          role,
        };
        console.log('creating user: ', packedUser);
        return await dbtx.orm.public.User.create(packedUser);
      });
    } catch (error) {
      console.error('Error creating user: ', error);
    }
    return null;
  };

  /**
   * @name createInitialUser
   * @param user
   * @returns
   */
  createInitialUser = async (user: User): Promise<User | null> => {
    return await database.transaction(async (dbtx) => {
      // TOCOU race condition
      const initialized = await this.initialized();
      if (initialized) return null;
      return await this.createUser(user);
    });
  };

  /**
   * @name updateUser
   * @param user The updated user to update.
   * @description The user object passed in *is* the user to be updated
   * user *is* the updated user. Re-write database entry by id.
   */
  updateUser = async (user: User): Promise<User | null> => {
    const { role, preferences, username } = user;
    const password = user.password;

    try {
      return await database.transaction(async (dbtx) => {
        const atomicEditTime = new Date();

        let changedPasswordHash = '';
        // only change password if a new password was supplied
        if (password) {
          console.log('changing password to: ', password);
          changedPasswordHash = await bcrypt.hash(password as string, 12);
        }

        console.log('udpating user');
        const currentUserState = await dbtx.orm.public.User.whereUnique({
          username, // no two users can have the same username
        }).first();

        if (!currentUserState) return null;
        const { lastUpdated, version, passwordHash, ...rest } =
          currentUserState;

        const updatedUser = await dbtx.orm.public.User.where({
          username,
          passwordHash,
          version,
        }).updateFirst({
          username,
          passwordHash: changedPasswordHash
            ? changedPasswordHash
            : passwordHash,
          role,
          preferences,
          version: version + 1,
          lastUpdated: atomicEditTime,
        });

        console.log('updated user: ', updatedUser);

        return updatedUser;
      });
    } catch (error) {
      console.error('Error updating user: ', error);
    }

    return null;
  };

  /**
   *
   * @param username
   * @returns
   */
  getUser = async (username: string): Promise<User | null> => {
    try {
      const user = await database.orm.public.User.whereUnique({
        username,
      }).first();
      delete user?.passwordHash;
      return user;
    } catch (error) {
      console.error('Error while retrieving user: ', error);
    }

    return null;
  };

  /**
   * @name getAllUsers
   * @returns
   */
  getAllUsers = async (): Promise<User[]> => {
    const users: User[] = await database.orm.public.User.all();
    return users;
  };

  /**
   *
   * @param user
   * @returns
   */
  deleteUser = async (user: User): Promise<User | null> => {
    try {
      const deletedUser = await database.orm.public.User.where({
        username: user.username,
      }).deleteFirst();
      return deletedUser;
    } catch (error) {
      console.error(error);
    }

    return null;
  };

  /**
   * @name getAllItems
   * @returns
   */
  getAllItems = async () => {
    const items: Item[] = await database.orm.public.Item.all();
    return items;
  };

  /**
   * @name getItemById
   * @param id
   * @returns
   */
  getItemById = async (id: number) => {
    try {
      return await database.orm.public.Item.whereUnique({
        id,
      }).first();
    } catch (error) {
      console.error('Error while getting item by id: ', error);
    }

    return null;
  };

  /**
   * @name getItemHistoryById
   * @description Returns the history of an item by the items id value.
   * @param id The id of the item to return the history of
   * @return The item history as an array of Json objects, each object
   *         representing a previous version of the item.
   */
  getItemHistoryById = async (id: number) => {
    // todo: implement getItemHistoryById
    console.log('item id to lookup: ', id);
    try {
      const history = await database.orm.public.ItemHistory.where({
        itemId: id,
      }).all();
      return history;
    } catch (error) {
      console.error('Error while pulling item history from db: ', error);
    }

    return null;
  };

  /**
   * @name filterItems
   * @description [HELPER FUNCTION] Attempts to filter by value first,
   *              if nothing is found, resorts to key names.
   * @param items
   * @param searchTerm
   * @returns A list of items
   */
  filterItems = async (items: Item[], searchTerm: string) => {
    console.log('search term: ', searchTerm);

    if (searchTerm === '') {
      return items;
    }

    searchTerm = searchTerm.toLowerCase();
    searchTerm = searchTerm.trim();

    const foundItemsByName = items.filter((item) => {
      // basic name check
      if (item.name.toString().toLowerCase().includes(searchTerm)) {
        return true;
      }
    });

    if (foundItemsByName.length) {
      return foundItemsByName;
    }

    const foundItemsByField = items.filter((item) => {
      const itemFields = createArray(item.fields as object);
      for (let i = 0; i < itemFields.length; i++) {
        if (itemFields[i].key.toString().toLowerCase().includes(searchTerm)) {
          return true;
        }
        if (itemFields[i].val.toString().toLowerCase().includes(searchTerm)) {
          return true;
        }
      }
    });

    return foundItemsByField;
  };

  /**
   * @name getItemsFiltered
   * @description Gets all items, filtered by a search term.
   * @param searchTerm The search term to filter by
   * @param quantity The max number of items to return.
   * @returns Item[] A list of items.
   */
  getItemsFiltered = async (searchTerm: string) => {
    const items: Item[] = await database.orm.public.Item.all();
    return this.filterItems(items, searchTerm);
  };

  /**
   * @name getQuantityOfItems
   * @description Gets a quantity of items, filtered by a search term.
   * @param searchTerm The search term to filter by
   * @param quantity The max number of items to return.
   * @returns Item[] A list of items.
   */
  getQuantityOfItems = async (searchTerm: string, quantity: number) => {
    const items: Item[] = await database.orm.public.Item.limit(quantity).all();
    return this.filterItems(items, searchTerm);
  };

  /**
   * @name addItem
   * @description Adds an item to the database,
   *              returns the item if successful, null otherwise.
   * @param item
   * @returns Item | null - The item that was added.
   */
  addItem = async (item: Item): Promise<Item | null> => {
    try {
      console.log('item: ', item);
      return await database.orm.public.Item.create(item);
    } catch (error) {
      console.error(error);
    }
    return null;
  };

  uploadItems = async (items: Item[]): Promise<boolean | null> => {
    // if success return true, else false
    try {
      // database.orm.public.Item.create ...
      const result = await database.orm.public.Item.createAll(items);
      console.log(result);
      return true;
    } catch (error) {
      console.error('Error while adding many items into db: ', error);
    }

    return false;
  };

  /**
   * @name deleteItemById
   * @description Deletes an item from the database by id.
   * @param id The id of the item to delete.
   * @returns Item | null - A copy of the deleted item or null.
   */
  deleteItemById = async (id: number): Promise<Item | null> => {
    try {
      // what do we do about this items history? Scrap it?
      // -- yes, warn the use this will happen and there's no coming back.
      // maybe implement a sort of trashcan feature later.
      return await database.orm.public.Item.where({ id }).deleteFirst();
    } catch (error) {
      console.error('Error when deleting an item: ', error);
    }

    return null;
  };

  /**
   * @name updateItem
   * @description Takes an updated item and overwrites the corresponding item
   *              in the database.
   * @param newItem The updated item.
   * @returns Promise<Item | null> - A Promise for the updated item, or null.
   */
  updateItem = async (item: Item, editor: string): Promise<Item | null> => {
    const { id, name, fields } = item;

    try {
      return await database.transaction(async (dbtx) => {
        // get the time of the atomic transaction
        const atomicEditTime = new Date();

        // read the current item state
        const currentItemState = await dbtx.orm.public.Item.whereUnique({
          id,
        }).first();

        if (!currentItemState) return null;
        const { createdAt, updatedAt, version, ...rest } = currentItemState;

        // perform guarded update
        const updatedItem = await dbtx.orm.public.Item.where({
          id,
          version,
        }).updateFirst({
          name,
          fields,
          updatedAt: atomicEditTime,
          updatedBy: editor,
          version: version + 1,
        });

        // create the history
        const itemHistory = await dbtx.orm.public.ItemHistory.create({
          itemId: id,
          snapshot: {
            createdAt: createdAt.toISOString(),
            updatedAt: updatedAt.toISOString(),
            version,
            ...rest,
          },
          editDate: atomicEditTime,
        });

        return updatedItem;
      });
    } catch (error) {
      console.error('Error updating item: ', error);
    }

    return null;
  };
}

export default new DatabaseAPI();
