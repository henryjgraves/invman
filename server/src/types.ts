import type { JsonValue } from '@prisma/orm-postgres/target/codec-types';

export interface Item {
  id: number;
  name: string;
  [key: string]: any;
  fields?: Record<string, string>;
}

export interface ItemHistory {
  id: number;
  item: Item;
  snapshot: JsonValue;
}

export interface User {
  username: string;
  password: string;
  role?: string | undefined;
}
