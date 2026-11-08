// server.js
// require("dotenv").config();
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import fs from "fs";
import multer from "multer";
import jwt from "jsonwebtoken";
import { handleImport } from "./src/HandleImport.js";

import {
  readDatabase,
  writeDatabase,
  normalize,
  getAllItems,
  getItemByID,
  getItemsFiltered,
  addItem,
  deleteItemByID,
  getQuantityofItems,
  updateItem,
} from "./src/util/DatabaseUtility.js";

import { login, check, logout } from "./src/Auth.js";
import { configFilePath } from "./src/Constants.js";
import cookieParser from "cookie-parser";
import { decapitalize } from "../client/src/utility/util.js";

const port = 3004;
const dataPath = "../database/db.json";
const server = express();

server.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
  cookieParser(),
);

server.use(express.json());
server.use(express.urlencoded({ extended: true }));

// Set up multer for handling file uploads
const storage = multer.diskStorage({
  destination: (request, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (request, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({
  storage,
  fileFilter: (request, file, cb) => {
    return cb(null, true);
  },
});

const getSession = (request) => {
  return jwt.verify(request.cookies.token, process.env.JWT_SECRET);
};

const validateSession = (request) => {
  const session = getSession(request);
  if (!session) return false;

  return true;
};

const validateAdmin = (request) => {
  const session = getSession(request);

  if (!session) return false;
  if (session.role === "user") return false;

  return true;
};

// login auth post == form submission
server.post("/auth/login", (req, res) => {
  return login(req, res);
});

server.get("/auth/check", (req, res) => {
  return check(req, res);
});

server.post("/auth/logout", (req, res) => {
  return logout(req, res);
});

server.get("/users", async (req, res) => {
  console.log("users endpoint hit");
  return;
});

server.get("/newid", async (req, res) => {
  if (!validateAdmin(req)) return;

  const database = await readDatabase();
  let items = database.items;
  res.json({ id: items[items.length - 1].id + 1 });
});

server.get("/items", async (req, res) => {
  if (!validateSession(req)) return res.json({ message: "invalid" });
  const items = await getAllItems();
  return res.json({ items });
  // fs.readFile(dataPath, "utf8", (err, data) => {
  //   if (err) {
  //     console.error("Error reading user data:", err);
  //     return res
  //       .status(500)
  //       .json({ message: "An error occurred while processing your request." });
  //   }
  //   const items = JSON.parse(data).items;

  //   // return items;
  //   return res.json(items);
  // });
});

const findItemByID = (id) => {
  return new Promise((resolve, reject) => {
    fs.readFile(dataPath, "utf8", (err, data) => {
      if (err) {
        console.error("Error reading user data:", err);
        return res.status(500).json({
          message: "An error occurred while processing your request.",
        });
      }
      const items = JSON.parse(data).items;

      for (let i = 0; i < items.length; i++) {
        if (items[i].id == id) {
          resolve(items[i]);
        }
      }
    });
  });
};

server.get("/items/:id", async (req, res) => {
  if (!validateSession(req)) return res.json({ message: "invalid" });
  console.log("/items/id endpoint hit");
  const itemID = req.url.split("/")[2];
  const item = await getItemByID(itemID);
  return res.json(item);
});

server.post("/items/:id/edit", async (req, res) => {
  // access control check, make sure user is authenticated as admin
  if (!validateAdmin(req)) return res.json({ message: "invalid" });

  console.log("items/id/edit endpoint hit!");
  const updatedItem = await updateItem(req.body.item);
  if (updatedItem) {
    return res.json(true);
  }
  return res.json(false);
});

server.post("/items/add", async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: "invalid" });
  console.log("Add new item endpoint hit!");
  const result = await addItem(req.body);
});

server.post("/items/delete", async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: "invalid" });
  const result = await deleteItemByID(req.body.itemID);
  return res.json(result);
});

server.post("/items/filter", async (req, res) => {
  if (!validateSession(req)) return res.json({ message: "invalid" });
  // rate limiting required and/or better logic
  const { searchTerm } = req.body;
  const items = await getItemsFiltered(searchTerm);
  if (items) return res.json(items);
  return res.json(null);
});

server.post("/items/filter/quantity", async (req, res) => {
  if (!validateSession(req)) return res.json({ message: "invalid" });

  console.log("item search(filter) with quantity!");
  // console.log(req.body
  const items = await getQuantityofItems(
    req.body.searchTerm,
    req.body.quantity,
  );
  return res.json(items);
});

server.get("/", (req, res) => {
  if (!validateSession(req)) return res.json({ message: "invalid" });

  console.log("/ root endpoint hit");
});

server.get("/config", (request, response) => {
  console.log("/config endpoint hit");
  fs.readFile(configFilePath, (err, data) => {
    const configFile = JSON.parse(data);
    response.json(configFile);
  });
});

// logic for creating a user
server.post("/users/create", (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: "invalid" });
  const { username, password } = req.body;
  console.log("Received user creation request for username:", username);
});

// logic for creating a user
server.post("/users/create", (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: "invalid" });

  const { username, password } = req.body;
  console.log("Received user creation request for username:", username);
  // prisma code here to interface with postgresql
});

server.post("/inventory/import", upload.single("file"), (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: "invalid" });

  res.json(handleImport(req, res));
});

server.post("/field/add", (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: "invalid" });

  console.log("item field add endpoint hit");
  const { field, value, item, addToAll } = req.body;
  console.log(item);
  fs.readFile(dataPath, "utf8", (err, data) => {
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

    fs.writeFile(dataPath, JSON.stringify(database, null, 2), "utf8", () => {
      console.log("field added successfully");
      res.json({ item }); // send it back
    });
  });
  // an edit has ocurred, add old item data to history of current item
});

server.post("/field/delete", async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: "invalid" });

  console.log("item field delete endpoint hit");
  const field = req.body.itemField.toLowerCase();
  let item = await findItemByID(req.body.itemID);
  for (let key in item) {
    let compareField = "";
    for (let c = 0; c < key.length; c++) {
      compareField += decapitalize(key[c]);
    }
    if (compareField === field) {
      console.log("deleting", key);
      delete item[key];
    }
  }

  // item has been changed, write it to the db
  const db = await readDatabase(dataPath);
  let items = db.items;

  for (let pick in items) {
    if (items[pick].id === item.id) {
      items[pick] = item;
    }
  }
  db.items = items;
  const result = await writeDatabase(db);
  if (result) {
    res.json({ item });
  }
});

server.get("/normalize", async (req, res) => {
  if (!validateAdmin(req)) return res.json({ message: "invalid" });

  console.log("normalizing data...");

  let database = await readDatabase();
  database = await normalize(database);
  await writeDatabase(database);
  return 100;
});

server.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
