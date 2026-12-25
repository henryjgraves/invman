import type { Session, Item } from '@/types';
import type { Request, Response } from 'express';

export const capitalize = (string: string) => {
  if (!string) return '';
  const stringArray: string[] = string.split('');
  stringArray[0] = stringArray[0].toUpperCase();
  return stringArray.join('');
};

export const decapitalize = (string: string) => {
  if (!string) return '';
  const stringArray: string[] = string.split('');
  stringArray[0] = stringArray[0].toLowerCase();
  return stringArray.join('');
};

export const createArray = (object: Object) => {
  const array: Object[] = [];
  for (const [key, val] of Object.entries(object)) {
    array.push({ key, val });
  }
  return array;
};

export const announceEndpoint = (endpoint: string) => {
  console.log(`${endpoint} has been hit!`);
};

export const errorResponse = (response: Response) => {
  return response.status(500).json({ message: 'failure' });
};

export const logEndpointError = (endpoint: string, error: any) => {
  console.error(`Error at ${endpoint}: `, error);
};

export const parseCSV = async (file: Express.Multer.File): Promise<Item[]> => {
  // parse file into an array of item objects

  // open the file with fs, read it, parse it to Item objects, an example item is shown below

  // file name will be: file.path

  // error checking for a csv file type has been done by this point in execution

  // example Item structure:
  const dummyItems: Item[] = [
    {
      name: 'test',
      createdAt: new Date(),
      createdBy: '',
      updatedAt: new Date(),
      updatedBy: '',
      fields: { owner: 'henry', condition: 'really messed up, bruv' },
    },
  ];

  // the "fields" property is what we're populating with the csv file.

  // the "name" property should come off the csv file as well, if there is no column in the csv file with a value of 'name', set the name property to null in the item object

  return dummyItems;
};
