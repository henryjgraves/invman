import type { Session, Item } from '@/types';
import type { Request, Response } from 'express';
import * as fs from 'fs/promises';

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
      fields: { owner: 'henry', condition: 'good', location: 'finance' }, // each of these properties on this fields object *is* a column in the csv file.
    },
  ];
  // the "fields" property is what we're populating with the csv file.
  // each column in the csv file will be a field
  // each row will be the item values for each field.
  // if an item row has an empty value for a given field, simply give that field the value of an empty string
  // the first row of the csv file should define all custom fields
  // the "name" property should come off the csv file as well (name is not included in the custom fields property, it is a direct property of the item object), if there is no column in the csv file with a value of 'name', set the name property to null in the item object

  // due to the nature of the flexibility of item customization in this app, there is no "malformed" input to watch out for. simply blindly trus the input of the csv file, first row being field names, a "name" column being a special value that gets assigned to the "name" property of the object, the rest of the columns assigned to new field values in the object.

  try {
    const csvText = await fs.readFile(file.path, 'utf-8');
    const lines = csvText.trim().split('\n');

    if (lines.length === 0) {
      return [];
    }

    // 1. Get headers from the first row
    // Simple split by comma, assuming no complex quoting issues for this implementation
    const headers = lines[0].split(',').map((h) => h.trim());
    const dataLines = lines.slice(1);

    const items: Item[] = [];

    for (const line of dataLines) {
      if (!line.trim()) continue;

      const values = line.split(',').map((v) => v.trim());
      const item: Item = {
        name: null,
        createdAt: new Date(),
        createdBy: '',
        updatedAt: new Date(),
        updatedBy: '',
        fields: {} as Record<string, string>,
      };

      // 2. Process values row by row
      for (let i = 0; i < headers.length; i++) {
        const header = headers[i];
        const value = values[i] || '';

        if (header.toLowerCase() === 'name') {
          // Special handling for the 'name' property
          item.name = value || null;
        } else {
          // Custom field handling
          item.fields[header] = value;
        }
      }

      items.push(item);
    }

    return items;
  } catch (error) {
    console.error('Error parsing CSV file:', error);
    // Depending on requirements, we might throw or return an empty array
    throw new Error('Failed to parse CSV file.');
  }
};
