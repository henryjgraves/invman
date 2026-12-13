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

import db from '@/api';

import { login, check, logout, getSession, validateSession } from '@/auth';
import type { Session } from '@/auth';
import { decapitalize } from '@/util';
import { handleImport } from './src/HandleImport';
import configFile from './config.json';
import endpoints from '@/endpoints';
import { User } from '@/types';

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

const announceEndpoint = (endpoint: string) => {
  console.log(`${endpoint} has been hit!`);
};

const validateAdmin = (request: Request) => {
  const session = getSession(request) as Session;
  if (!session) return false;
  if (session.role === 'user') return false;
  return true;
};

server.get(endpoints.status, async (_req, res) => {
  announceEndpoint(endpoints.status);
  const healthy = await db.healthCheck();
  if (healthy) {
    return res.status(200).json({ healthy });
  }
  return res.status(500).json({ healthy });
});

server.get(endpoints.initialized, async (_req, res) => {
  announceEndpoint(endpoints.initialized);
  const initialized = await db.initialized();
  if (initialized) {
    return res.status(200).json({ initialized });
  }
  return res.status(200).json({ initialized });
});

// login auth post == form submission
server.post(endpoints.auth.login, (req, res) => {
  return login(req, res);
});

server.get(endpoints.auth.check, (req, res) => {
  return check(req, res);
});

server.post(endpoints.auth.logout, (req, res) => {
  return logout(req, res);
});

server.get(endpoints.users.get, async (_req, res) => {
  announceEndpoint(endpoints.users.get);
  const users: User[] = await db.getAllUsers();
  return res.status(200).json(users);
});

/**
 * /users/create/initial
 * Responsible for handling the creation of
 * the first admin user for the app.
 * Gets locked by editing a config file after user creation.
 * ^^ the above is no longer true, it is locked/deactivated by
 * checking for any existing user in the  db since the one-time
 * setup will create the first user, thus disabling this endpoint.
 *
 * REQUIRES NO AUTHENTICATION TO HIT THIS ENDPOINT, which
 * is why it gets locked. Probably a better way to do this.
 */
server.post(endpoints.users.create.initial, async (req, res) => {
  const { username, password } = req.body;
  const user: User = { username, password, role: 'admin' };
  const result = await db.createUser(user);

  if (result) {
    return res.status(200).json({ message: 'success' });
  }

  return res.status(500).json({ message: 'failure' });
});

/**
 * /users/create endpoint
 * Makes a call to the database api to make a new user
 */
server.post(endpoints.users.create.post, async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });

  const result = await db.createUser(req.body);

  if (result) {
    return res.json({ message: 'success' });
  }

  return res.json({ message: 'failure' });
});

server.get(endpoints.items.get, async (req, res) => {
  announceEndpoint(endpoints.items.get);
  const session = getSession(req) as Session;
  if (!validateSession(session)) return res.json({ message: 'invalid' });
  const items = await db.getAllItems();
  return res.json({ items });
});

server.get(endpoints.items.id.get, async (req, res) => {
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });
  console.log('/items/id endpoint hit');
  const itemID = parseInt(req.url.split('/')[2]);
  const item = await db.getItemByID(itemID);
  return res.json(item);
});

server.post(endpoints.items.id.edit, async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  announceEndpoint(endpoints.items.id.edit);
  const updatedItem = await db.updateItem(req.body.item);
  if (updatedItem) {
    return res.json(true);
  }
  return res.json(false);
});

server.post(endpoints.items.add, async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  const result = await db.addItem(req.body);
  if (result !== null) {
    res.json({ message: 'success' });
  }
});

server.post(endpoints.items.delete, async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  const result = await db.deleteItemByID(req.body.itemID);
  return res.json(result);
});

server.post(endpoints.items.filter.post, async (req, res) => {
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });
  // rate limiting required and/or better logic
  const { searchTerm } = req.body;
  const items = await db.getItemsFiltered(searchTerm);
  if (items) return res.json(items);
  return res.json(null);
});

server.post(endpoints.items.filter.quantity, async (req, res) => {
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });
  announceEndpoint(endpoints.items.filter.quantity);
  // console.log(req.body
  const items = await db.getQuantityOfItems(
    req.body.searchTerm,
    req.body.quantity,
  );
  return res.json(items);
});

server.get(endpoints.root, (req, res) => {
  announceEndpoint(endpoints.root);
  const session = getSession(req);
  if (!validateSession(session)) return res.json({ message: 'invalid' });

  console.log('/ root endpoint hit');
});

server.get(endpoints.config, (_request, response) => {
  announceEndpoint(endpoints.config);
  response.json(configFile);
});

server.post(endpoints.setup, (req, res) => {
  announceEndpoint(endpoints.setup);
  // recieve the logo file/link and banner text
  const { file, bannerText } = req.body;
  // update config file
  configFile.bannerText = bannerText;
  configFile.logoPath = './uploads/images/' + file?.name;
  fs.writeFileSync('./config.json', JSON.stringify(configFile));
  // send config back for immediate state update
  res.json(configFile);
});

/**
 * /inventory/import endpoint
 * Takes a CSV / XLXS file and imports it into
 * the database as a bunch of items.
 */
server.post(endpoints.inventory.import, upload.single('file'), (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  return res.json(handleImport(req, res));
});

/**
 * /items/field/add endpoint
 * Adds a field and it's value to an existing item
 */
server.post(endpoints.items.field.add, async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: 'invalid' });
  announceEndpoint(endpoints.items.field.add);

  const { item } = req.body;
  const result = await db.updateItem(item);

  if (result) {
    return res.status(200).json({ message: 'success' });
  }

  return res.status(500).json({ message: 'failure' });
});

/**
 * TODO: Adapt to Postgres
 * /field/delete is currently deprecated
 */
server.post(endpoints.items.field.delete, async (req, res) => {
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

  res.json({ message: 'invalid' });
});

let awaitingConnection = true;
let retryMs = 2000;

while (awaitingConnection) {
  console.clear();
  const connection = await db.healthCheck();

  if (connection) {
    awaitingConnection = false;
    server.listen(port, async () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  } else {
    console.log(`Retrying in ${retryMs}ms....`);
    awaitingConnection = true;
  }

  if (awaitingConnection) {
    await new Promise((resolve) => setTimeout(resolve, retryMs));
    retryMs += 500;
  }
}
