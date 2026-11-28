import fs from 'fs';
import xlsx from 'xlsx';
import type { Sheet } from 'xlsx';

interface TempItem {
  [key: string]: {};
}

const parseCSV = (file: string) => {
  return new Promise((resolve, reject) => {
    let importedItems = [];
    // need to generate unique IDs for each new item being added
    fs.readFile(file, 'utf8', (err, data) => {
      if (err) {
        console.error('Error reading uploaded file:', err);
        return reject(new Error(err.toString()));
      }
      console.log('--');

      const lines = data.split('\n');
      // columns are item attribute fields
      // what if a cell has a "," in its value?
      const columns = lines[0].split(',');

      // for each line, create an object with the column names as keys
      for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim() === '') continue; // skip empty lines
        const item: TempItem = {};
        const values = lines[i].split(',');
        for (let j = 0; j < columns.length; j++) {
          item[columns[j]] = values[j];
        }
        importedItems.push(item);
      }

      return resolve(importedItems);
    });
  });
};

const parseXLSX = (file: string) => {
  return new Promise((resolve, _reject) => {
    const excelData = xlsx.readFile(file);
    let sheets = Object.keys(excelData.Sheets).map((name) => ({
      name,
      data: xlsx.utils.sheet_to_json(excelData.Sheets[name]),
    }));

    let importedData: Sheet[] = [];
    sheets.forEach((sheet: Sheet) => {
      importedData.push(sheet.data);
    });

    resolve(importedData);
  });
};

export { parseCSV, parseXLSX };
