// server.js
// main express server for API endpoints
// and database interaction
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import type { Request } from 'express';
import cors from 'cors';
import fs from 'fs';
import multer from 'multer';
import cookieParser from 'cookie-parser';

import { db } from '@/api';

import { login, check, logout, getSession, validateSession } from './src/Auth';
import type { Session } from './src/Auth.ts';
import { decapitalize } from './src/utility/util';
import { handleImport } from './src/HandleImport';
import configFile from './config.json';

const port = 3004;
const server = express();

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
  console.log('Initiating health check...');
  const connection = await db.healthcheck();

  if (connection) {
    console.log('Health check good, database connected.');
    return true;
  }
  console.log('Health check failure!');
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

server.get('/users', async (_req, _res) => {
  console.log('users endpoint hit');
  return;
});

server.get('/items', async (req, res) => {
  const session = getSession(req) as Session;
  if (!validateSession(session)) return res.json({ message: 'invalid' });
  const items = await db.getAllItems();
  return res.json({ items });
});

server.get('/items/:id', async (req, res) => {
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });
  console.log('/items/id endpoint hit');
  const itemID = parseInt(req.url.split('/')[2]);
  const item = await db.getItemByID(itemID);
  return res.json(item);
});

server.post('/items/:id/edit', async (req, res) => {
  // access control check, make sure user is authenticated as admin
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });

  console.log('items/id/edit endpoint hit!');
  const updatedItem = await db.updateItem(req.body.item);
  if (updatedItem) {
    return res.json(true);
  }
  return res.json(false);
});

server.post('/items/add', async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  const result = await db.addItem(req.body);
  if (result !== null) {
    res.json({ message: 'success' });
  }
});

server.post('/items/delete', async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  const result = await db.deleteItemByID(req.body.itemID);
  return res.json(result);
});

server.post('/items/filter', async (req, res) => {
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });
  // rate limiting required and/or better logic
  const { searchTerm } = req.body;
  const items = await db.getItemsFiltered(searchTerm);
  if (items) return res.json(items);
  return res.json(null);
});

server.post('/items/filter/quantity', async (req, res) => {
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });

  console.log('item search(filter) with quantity!');
  // console.log(req.body
  const items = await db.getQuantityOfItems(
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

server.get('/setup', (req, res) => {
  console.log('setup endpoint hit');
  // recieve the logo file/link and banner text
  const { file, bannerText } = req.body;
  // update config file
  configFile.bannerText = bannerText;
  configFile.logoPath = './uploads/images/' + file.name;
});

server.post('/users/create/initial', async (req, res) => {
  // disable this endpoint via config
  if (configFile.init === 'false') return;
  // create initial admin user

  const result = await db.createUser(req.body);

  if (result) {
    // change config values
    configFile.init = 'false';
    fs.writeFile('config.json', JSON.stringify(configFile), () => {
      console.log('config file updated');
    });
    return res.json({ message: 'initial user created' });
  } else {
    return res.json({ message: 'failure' });
  }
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
  // deleted old code, need to update for postgres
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
  let item = await db.getItemByID(req.body.itemID);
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
  await healthcheck();
  console.log(`Server is running on http://localhost:${port}`);
});
