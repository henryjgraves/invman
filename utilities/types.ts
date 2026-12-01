export interface Item {
  id: number;
  name: string;
  [key: string]: any;
  fields?: Record<string, string>;
}
