import type { Session } from '@/types';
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
