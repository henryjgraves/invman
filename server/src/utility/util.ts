import type { Session, Item, User } from '@/types';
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

export const parseCSV = async (
  file: Express.Multer.File,
  username: string,
): Promise<Item[]> => {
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
        name: '',
        createdAt: new Date(),
        createdBy: username,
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
          item.name = value;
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
