// server.ts
// main express server for API endpoints
// and database interaction
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import fs from 'fs';
import multer from 'multer';
import cookieParser from 'cookie-parser';
import type { Request, Response } from 'express';

import db from '@/api';
import auth from '@/auth';
import configFile from './config.json';
import endpoints from '@/endpoints';
import type { User, Session, Item } from '@/types';
import {
  announceEndpoint,
  logEndpointError,
  errorResponse,
  parseCSV,
} from '@/util';

const port = 3005;
const server = express();

let awaitingConnection = true;
let retryMs = 2000;

server.use(
  cors({
    origin: process.env.ORIGIN,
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
  destination: (_request: Request, _file: Express.Multer.File, cb) => {
    cb(null, 'uploads/');
  },
  filename: (_request: Request, file: Express.Multer.File, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({
  storage,
  fileFilter: (_request, _file, cb) => {
    return cb(null, true);
  },
});

/**
 * root endpoint
 */
server.get(endpoints.root, (request: Request, response: Response) => {
  if (!auth.validateSession(request)) return errorResponse(response);
  announceEndpoint(endpoints.root);
});

/**
 * HealthCheck endpoint, verifies database connection from the server
 */
server.get(endpoints.status, async (_request: Request, response: Response) => {
  announceEndpoint(endpoints.status);
  try {
    const healthy = await db.healthCheck();

    if (healthy) {
      return response.status(200).json({ healthy });
    }

    return response.status(500).json({ healthy });
  } catch (error) {
    logEndpointError(endpoints.status, error);
  }

  return errorResponse(response);
});

/**
 * Check app initialization state
 * (has the user gone through setup?)
 */
server.get(
  endpoints.initialized,
  async (_request: Request, response: Response) => {
    announceEndpoint(endpoints.initialized);
    try {
      const initialized = await db.initialized();

      if (initialized) {
        return response.status(200).json({ initialized });
      }

      return response.status(200).json({ initialized });
    } catch (error) {
      logEndpointError(endpoints.initialized, error);
    }

    return errorResponse(response);
  },
);

/**
 * login endpoint
 */
server.post(endpoints.auth.login, (request: Request, response: Response) => {
  announceEndpoint(endpoints.auth.login);
  try {
    return auth.login(request, response);
  } catch (error) {
    logEndpointError(endpoints.auth.login, error);
  }

  return errorResponse(response);
});

/**
 * auth check endpoint, used for client hydration
 */
server.get(endpoints.auth.check, (request: Request, response: Response) => {
  announceEndpoint(endpoints.auth.check);
  try {
    return auth.check(request, response);
  } catch (error) {
    logEndpointError(endpoints.auth.check, error);
  }

  return errorResponse(response);
});

/**
 * logout endpoint
 */
server.post(endpoints.auth.logout, (request: Request, response: Response) => {
  if (!auth.validateSession(request)) return errorResponse(response);
  announceEndpoint(endpoints.auth.logout);
  try {
    return auth.logout(request, response);
  } catch (error) {
    logEndpointError(endpoints.auth.logout, error);
  }

  return errorResponse(response);
});

/**
 * Returns a user by username
 */
server.post(
  endpoints.users.get,
  async (request: Request, response: Response) => {
    if (!auth.validateAdmin(request)) return errorResponse(response);
    announceEndpoint(endpoints.users.get);
    console.log(request.body);
    const { username } = request.body;
    try {
      const user: User | null = await db.getUser(username);
      return response.status(200).json(user);
    } catch (error) {
      logEndpointError(endpoints.users.get, error);
    }

    return errorResponse(response);
  },
);

/**
 * @description Handles the creation of the initial administrator user upon application startup.
 * It expects 'username' and 'password' in the request body. The user created
 * will automatically be assigned the 'admin' role.
 *
 * @param {Request} request - The Express Request object containing the user credentials (body).
 * @param {Response} response - The Express Response object used to send status and JSON data.
 * @returns {Promise<void>} A promise that resolves when the response is sent.
 *
 * @throws {Error} Calls errorResponse(response) if the initial user already exists or creation fails.
 *
 * @example
 * // POST /api/users/initial-admin
 * // Body: { "username": "john_doe", "password": "securepassword" }
 */
server.post(
  endpoints.users.create.initial,
  async (request: Request, response: Response) => {
    announceEndpoint(endpoints.users.create.initial);
    // we need some extra checks here for full-blown production grade
    // code. Ephemeral tokens or something. Lots of checks happen within
    // createInitialUser.
    const { username, password } = request.body;
    const user: User = { username, password, role: 'admin' };

    const result = await db.createInitialUser(user);

    if (result) {
      return response.status(201).json({ message: 'success' });
    }

    return errorResponse(response);
  },
);

/**
 * /users/create endpoint
 * Makes a call to the database api to make a new user
 */
server.post(
  endpoints.users.create.post,
  async (request: Request, response: Response) => {
    if (!auth.validateAdmin(request)) return errorResponse(response);

    const result = await db.createUser(request.body);

    if (result) {
      console.log('user ', request.body.username, ' created');
      return response.status(201).json({ message: 'success' });
    }

    return errorResponse(response);
  },
);

/**
 * delete user endpoint, user to delete recieved in request body
 */
server.post(
  endpoints.users.delete,
  async (request: Request, response: Response) => {
    if (!auth.validateAdmin(request)) return errorResponse(response);

    const result = await db.deleteUser(request.body);

    if (result) {
      console.log('user ', request.body.username, ' deleted');
      return response.status(200).json({ message: 'success' });
    }

    return errorResponse(response);
  },
);

/**
 * User edit endpoint (mainly just for password and role changes)
 * MUST BE AN ADMIN TO HIT THIS, unless trying to update self?
 */
server.post(
  endpoints.users.update,
  async (request: Request, response: Response) => {
    const requestingUser = auth.getSessionUser(request);
    const userToChange = request.body.username;
    const changingSelf = requestingUser === userToChange;
    const isAdmin = auth.validateAdmin(request);

    if (isAdmin || changingSelf) {
      const result = await db.updateUser(request.body);

      if (result) {
        return response.status(201).json(result);
      }
    } else {
      console.log('woops!');
      return errorResponse(response);
    }
  },
);

/**
 * endpoint for validating user passwords
 */
server.post(
  endpoints.users.validate,
  async (request: Request, response: Response) => {
    if (!auth.validateSession(request)) return errorResponse(response);
    // const user = request.body.user as User;

    // this function sends back responses to the client
    auth.validatePassword(request.body as User, response);
  },
);

/**
 * Same as getAllUsers, could return a LOT of data.
 * Should this exist? More control?
 */
server.get(
  endpoints.items.get,
  async (request: Request, response: Response) => {
    announceEndpoint(endpoints.items.get);
    if (!auth.validateSession(request)) return errorResponse(response);
    const items = await db.getAllItems();
    return response.json({ items });
  },
);

/**
 * Gets an item by it's id and returns it.
 */
server.get(
  endpoints.items.id.get,
  async (request: Request, response: Response) => {
    if (!auth.validateSession(request)) return errorResponse(response);
    announceEndpoint(endpoints.items.id.get);
    const itemID = parseInt(request.url.split('/')[2]);
    const item = await db.getItemById(itemID);
    return response.status(200).json(item);
  },
);

server.get(
  endpoints.items.history,
  async (request: Request, response: Response) => {
    if (!auth.validateSession(request)) return errorResponse(response);
    announceEndpoint(endpoints.items.history);
    // const itemID = parseInt(request.url.split('/')[2]);
    const itemID = request.params.id;
    try {
      const history = await db.getItemHistoryById(itemID);
      return response.status(200).json(history);
    } catch (error) {
      console.error('Error while getting item history: ', error);
    }

    return errorResponse(response);
  },
);

/**
 * Edits an item by over-writing it's db version.
 * Data comes from client, lots of checks in the updateItem function.
 * Uses atomic transactions to ensure no TOCTOU.
 */
server.post(
  endpoints.items.update,
  async (request: Request, response: Response) => {
    if (!auth.validateAdmin(request)) return errorResponse(response);

    announceEndpoint(endpoints.items.update);

    const session: Session | null = auth.getSession(request);
    console.log('session name (should be username): ', session?.name);

    try {
      const updatedItem = await db.updateItem(
        request.body,
        session?.name as string,
      );
      return response.status(200).json(true);
    } catch (error) {
      console.log(`Error at ${endpoints.items.update} endpoint: `, error);
    }

    return response.status(500).json(false);
  },
);

/**
 * Adds a new item to the database.
 */
server.post(
  endpoints.items.add,
  async (request: Request, response: Response) => {
    if (!auth.validateAdmin(request)) return errorResponse(response);
    const result = await db.addItem(request.body);

    if (result !== null) {
      return response.status(201).json({ result });
    }

    return errorResponse(response);
  },
);

server.post(
  endpoints.items.upload,
  upload.single('file'),
  async (request: Request, response: Response) => {
    const admin = auth.isAdmin(request);
    const manager = auth.isManager(request);
    const username = auth.getSessionUser(request);
    console.log(admin);
    console.log(manager);
    if (admin || manager) {
      console.log(request.file);
      if (request.file?.mimetype !== 'text/csv') {
        return errorResponse(response);
      }
      try {
        // parse file and upload it to database as items
        const items: Item[] = await parseCSV(request.file, username);
        const result = await db.uploadItems(items);
        console.log('result: ', result);
        if (result) {
          return response.status(201).json({
            name: request.file?.originalname,
            size: request.file.size,
          });
        } else {
          return response.send(false);
        }
      } catch (error) {
        console.error('Error while uploading items to db: ', error);
      }
    }
    console.log('nope');
    return errorResponse(response);
  },
);

/**
 * Deletes an item from the database.
 */
server.post(
  endpoints.items.delete,
  async (request: Request, response: Response) => {
    if (!auth.validateAdmin(request)) return errorResponse(response);
    const result = await db.deleteItemById(request.body.itemID);
    return response.json(result);
  },
);

/**
 * Returns a list of items filtered by a search term.
 */
server.post(
  endpoints.items.filter.post,
  async (request: Request, response: Response) => {
    if (!auth.validateSession(request)) return errorResponse(response);
    const { searchTerm } = request.body;
    const items = await db.getItemsFiltered(searchTerm);
    return response.json(items);
  },
);

/**
 * Returns a list of items filtered by a search term,
 * limited bv quantity
 */
server.post(
  endpoints.items.filter.quantity,
  async (request: Request, response: Response) => {
    if (!auth.validateSession(request)) return errorResponse(response);
    announceEndpoint(endpoints.items.filter.quantity);
    // console.log(req.body
    const items = await db.getQuantityOfItems(
      request.body.searchTerm,
      request.body.quantity,
    );
    return response.json(items);
  },
);

/**
 * Returns the current server config file
 */
server.get(endpoints.config, (_request: Request, response: Response) => {
  announceEndpoint(endpoints.config);
  response.json(configFile);
});

/**
 * Modifies the server config file
 */
server.post(endpoints.setup, async (request: Request, response: Response) => {
  // if (!auth.validateSession(request)) return errorResponse(response);
  // has to be hit for setup without auth, need to implement a safeguard here.
  // if NOT admin AND IS initialized, bail out
  if (!auth.validateAdmin(request) && (await db.initialized())) {
    return errorResponse(response);
  }
  announceEndpoint(endpoints.setup);

  console.log('testing!!');

  const { logoPath, bannerText } = request.body;

  try {
    configFile.bannerText = bannerText;
    if (logoPath && typeof logoPath === 'string') {
      configFile.logoPath = logoPath;
    } else {
      // if logoPath is actually a file, if its undefined it will be handled
      // gracefully on client side. No worries.
      configFile.logoPath = './uploads/images/' + logoPath?.name;
    }
    fs.writeFileSync('./config.json', JSON.stringify(configFile));
  } catch (error) {
    console.error(`Error writing to config file: `, error);
  }
  response.status(200).json(configFile);
});

/**
 * /inventory/import endpoint
 * Takes a CSV / XLXS file and imports it into
 * the database as a bunch of item records
 */
server.post(
  endpoints.inventory.import,
  upload.single('file'),
  (request: Request, response: Response) => {
    if (!auth.validateAdmin(request)) return errorResponse(response);
    return response
      .status(501)
      .json({ message: 'File upload not yet implemented' });
  },
);

/**
 * Main server start, await database connection via polling.
 */
while (awaitingConnection) {
  console.clear();
  const connection = await db.healthCheck();

  if (connection) {
    awaitingConnection = false;
    server.listen(port, async () => {
      console.log(`Backend API is online on port ${port}`);
      console.log(
        'Application reachable in your browser at: http://localhost:8001',
      );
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
