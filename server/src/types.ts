import type { JsonValue } from '@prisma/orm-postgres/target/codec-types';
import jwt from 'jsonwebtoken';

export interface Role {
  user: 'user';
  manager: 'manager';
  admin: 'admin';
  none: undefined;
}

export interface Item {
  id: number;
  createdAt: Date;
  createdBy: string;
  fields: JsonValue;
  name: string;
  updatedAt: Date;
  updatedBy: string;
  [key: string]: any;
}

export interface ItemHistory {
  id: number;
  item: Item;
  snapshot: JsonValue;
}

export interface User {
  id?: number;
  username: string;
  password?: string;
  role?: Role;
  preferences?: JsonValue;
}

export interface StoredUser {
  username: string;
  passwordHash: string;
  role?: Role;
  preferences?: JsonValue;
}

export interface Session extends jwt.JwtPayload {
  name: string;
  role: string;
}

export interface ErrorResponse {
  message: string;
}
