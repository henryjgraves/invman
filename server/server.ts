// server.js
// main express server for API endpoints
// and database interaction
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import fs from 'fs';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';

import {
  getAllItems,
  getItemByID,
  getItemsFiltered,
  addItem,
  deleteItemByID,
  getQuantityOfItems,
  updateItem,
} from './src/api/DatabaseAPI.ts';

import {
  login,
  check,
  logout,
  getSession,
  validateSession,
} from './src/Auth.ts';
import type { Session } from './src/Auth.ts';
import { decapitalize } from './src/utility/util.ts';
import { handleImport } from './src/HandleImport.ts';
import configFile from './config.json';

const port = 3004;
const server = express();
import { database } from './prisma/db.ts';

server.use(
  cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
  cookieParser(),
);

server.use(express.json());
server.use(express.urlencoded({ extended: true }));

// Set up multer for handling file uploads
const storage = multer.diskStorage({
  destination: (_request, _file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (_request, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({
  storage,
  fileFilter: (_request, _file, cb) => {
    return cb(null, true);
  },
});

const validateAdmin = (request: Request) => {
  const session = getSession(request) as Session;
  if (!session) return false;
  if (session.role === 'user') return false;
  return true;
};

const healthcheck = async () => {
  const connection = await database.connect();

  if (connection) {
    console.log('healthcheck good');
    return true;
  }
  console.log('healthcheck failures');
  return false;
};

server.get('/status', async (req, res) => {
  if (await healthcheck()) {
    res.send(true);
  } else {
    res.send(false);
  }
});

// login auth post == form submission
server.post('/auth/login', (req, res) => {
  return login(req, res);
});

server.get('/auth/check', (req, res) => {
  return check(req, res);
});

server.post('/auth/logout', (req, res) => {
  return logout(req, res);
});

server.get('/users', async (req, res) => {
  console.log('users endpoint hit');
  return;
});

server.get('/items', async (req, res) => {
  const session = getSession(req) as Session;
  if (!validateSession(session)) return res.json({ message: 'invalid' });
  const items = await getAllItems();
  return res.json({ items });
});

server.get('/items/:id', async (req, res) => {
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });
  console.log('/items/id endpoint hit');
  const itemID = parseInt(req.url.split('/')[2]);
  const item = await getItemByID(itemID);
  return res.json(item);
});

server.post('/items/:id/edit', async (req, res) => {
  // access control check, make sure user is authenticated as admin
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });

  console.log('items/id/edit endpoint hit!');
  const updatedItem = await updateItem(req.body.item);
  if (updatedItem) {
    return res.json(true);
  }
  return res.json(false);
});

server.post('/items/add', async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  const result = await addItem(req.body);
  if (result !== null) {
    res.json({ message: 'success' });
  }
});

server.post('/items/delete', async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  const result = await deleteItemByID(req.body.itemID);
  return res.json(result);
});

server.post('/items/filter', async (req, res) => {
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });
  // rate limiting required and/or better logic
  const { searchTerm } = req.body;
  const items = await getItemsFiltered(searchTerm);
  if (items) return res.json(items);
  return res.json(null);
});

server.post('/items/filter/quantity', async (req, res) => {
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });

  console.log('item search(filter) with quantity!');
  // console.log(req.body
  const items = await getQuantityOfItems(
    req.body.searchTerm,
    req.body.quantity,
  );
  return res.json(items);
});

server.get('/', (req, res) => {
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });

  console.log('/ root endpoint hit');
});

server.get('/config', (_request, response) => {
  console.log('/config endpoint hit');
  response.json(configFile);
});

// logic for creating a user
server.post('/users/create', (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  const { username, password } = req.body;
  console.log('Received user creation request for username:', username);
});

// logic for creating a user
server.post('/users/create', (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });

  const { username, password } = req.body;
  console.log('Received user creation request for username:', username);
  // prisma code here to interface with postgresql
});

server.post('/inventory/import', upload.single('file'), (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  res.json(handleImport(req, res));
});

server.post('/field/add', (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });

  console.log('item field add endpoint hit');
  const { field, value, item, addToAll } = req.body;
  console.log(item);
  fs.readFile(dataPath, 'utf8', (err, data) => {
    let database = JSON.parse(data);

    if (addToAll) {
      for (let object of database.items) {
        object[field.toString()] = value;
      }
    } else {
      for (let object of database.items) {
        if (object.id === item.id) {
          object[field.toString()] = value;
        }
      }
    }
    // let oldItem = item;
    item[field] = value; // update the one in memory

    // item = updateItem(oldItem, item);

    fs.writeFile(dataPath, JSON.stringify(database, null, 2), 'utf8', () => {
      console.log('field added successfully');
      res.json({ item }); // send it back
    });
  });
  // an edit has ocurred, add old item data to history of current item
});

/**
 * TODO: Adapt to Postgres
 * /field/delete is currently deprecated
 */
server.post('/field/delete', async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  console.log('item field delete endpoint hit');
  const field = req.body.itemField.toLowerCase();
  let item = await getItemByID(req.body.itemID);
  for (let key in item) {
    let compareField = '';
    for (let c = 0; c < key.length; c++) {
      compareField += decapitalize(key[c]);
    }
    if (compareField === field) {
      console.log('deleting', key);
      delete item[key];
    }
  }

  // item has been changed, write it to the db
  // const db = await readDatabase(dataPath);
  // let items = db.items;

  // for (let pick in items) {
  //   if (items[pick].id === item.id) {
  //     items[pick] = item;
  //   }
  // }
  // db.items = items;
  // const result = await writeDatabase(db);
  // if (result) {
  //   res.json({ item });
  // }
  res.json({ message: 'invalid' });
});

server.listen(port, async () => {
  console.log(await healthcheck());
  console.log(`Server is running on http://localhost:${port}`);
});
