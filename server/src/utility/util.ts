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
