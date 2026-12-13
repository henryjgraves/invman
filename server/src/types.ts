import type { JsonValue } from '@prisma/orm-postgres/target/codec-types';
import jwt from 'jsonwebtoken';

export interface Role {
  role: number;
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
  username: string;
  password?: string;
  passwordHash?: string;
  role?: 'user' | 'admin' | undefined;
  preferences?: JsonValue;
}

export interface CreatedUser {
  username: string;
  passwordHash: string;
  role?: 'user' | 'admin' | undefined;
  preferences?: JsonValue;
}

export interface Session extends jwt.JwtPayload {
  name: string;
  role: string;
}

export interface ErrorResponse {
  message: string;
}
