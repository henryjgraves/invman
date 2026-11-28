import fs from 'fs';
import { parseXLSX } from './Parser.ts';
import type { Request, Response } from 'express';
import type { Sheet } from 'xlsx';

const handleImport = async (req: Request, res: Response) => {
  console.log('server: inventory import endpoint hit');

  if (!req.body.file) {
    console.error('No file uploaded');
    return res.status(400).json({ message: 'No file uploaded' });
  } else {
    console.log('File uploaded successfully:', req.body.file.path);
  }

  const uploadedFile = req.body.file.path;

  let importedData = (await parseXLSX(uploadedFile)) as Sheet[];

  // debug, remove later
  console.log(importedData);

  // TODO: parse through sheets and add to database

  // delete the file after parsing
  fs.unlink(uploadedFile, (err) => {
    if (err) {
      console.error('Error deleting uploaded file:', err);
    } else {
      console.log('Uploaded file deleted successfully');
    }
  });

  const success = '';
  return success;
};

export { handleImport };
