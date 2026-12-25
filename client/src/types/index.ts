import type { ReactNode } from 'react';

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | ReactNode
  | { [key: string]: JsonValue };

export interface User {
  username: string;
  password: string;
  role?: string;
  preferences?: string;
}

export interface Item {
  id: number;
  name: string;
  fields: object;
  createdBy: string;
}

export interface CustomField {
  id?: number;
  key: string;
  val: string;
}

export interface Config {
  bannerText?: string;
  logoPath?: File | string | null;
}

// Define the structure for user preferences used in this component
export interface UserPreferences {
  inventoryView?: 'list' | 'grid';
}

// Assuming useAuth returns an object containing a user with preferences
export interface AuthContextType {
  user: {
    preferences?: UserPreferences;
    role: string; // Assuming role is available here
  };
}
