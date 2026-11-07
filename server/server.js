// server.js
require("dotenv").config()
const express = require("express")
const cors = require("cors")
const fs = require("fs")
const multer = require("multer");
const jwt = require("jsonwebtoken")
const handleImport = require("./src/HandleImport.js")
const { readDatabase, writeDatabase, normalize } = require("./src/util/DatabaseUtility.js")
const { login, check, logout } = require("./src/Auth.js")
const { configFilePath } = require("./src/Constants.js")
const cookieParser = require("cookie-parser")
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

const validateSession = (request) => {
  const session = jwt.verify(request.cookies.token, process.env.JWT_SECRET);
  if (!session) return false;

  return true;
}

const validateAdmin = (request) => {
  const session = jwt.verify(request.cookies.token, process.env.JWT_SECRET);

  if (!session) return false;
  if (session.role === "user") return false;

  return true;
}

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

server.get("/items", (req, res) => {
  if (!validateSession(req)) return res.json({message: "invalid"});

  fs.readFile(dataPath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading user data:", err);
      return res
        .status(500)
        .json({ message: "An error occurred while processing your request." });
    }
    const items = JSON.parse(data).items;

    // return items;
    return res.json(items);
  });
});

server.get("/items/:id", (req, res) => {
  if (!validateSession(req)) return res.json({message: "invalid"});

  fs.readFile(dataPath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading user data:", err);
      return res
        .status(500)
        .json({ message: "An error occurred while processing your request." });
    }
    const items = JSON.parse(data).items;

    const itemID = req.url.split("/")[2];

    for (let i = 0; i < items.length; i++) {
      if (items[i].id == itemID) {
        return res.json(items[i]);
      }
    }
  });
});

const updateItem = (item, newItem) => {
  let history = item.history ? item.history : [];
  delete item.history;
  let date = new Date();
  date = date.getMonth() + "-" + date.getDate() + "-" + date.getFullYear();
  date +=
    "::" +
    new Date().getHours() +
    ":" +
    new Date().getMinutes() +
    ":" +
    new Date().getSeconds() +
    ":" +
    new Date().getMilliseconds();
  item.editDate = date;

  history.push(item);

  item = newItem; // update the item
  item["history"] = history; // update the history

  return item;
};

server.post("/items/:id/edit", (req, res) => {
  // access control check, make sure user is authenticated as admin
  if (!validateAdmin(req)) return res.json({message: "invalid"});

  console.log("items/id/edit endpoint hit!");
  fs.readFile(dataPath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading file to edit an item", err);
      return res.status(500).json({ message: "woopsy doodle" });
    }
    const database = JSON.parse(data);
    const items = database.items;
    for (let i = 0; i < items.length; i++) {
      // find item with the right id
      if (items[i].id === req.body.id) {
        console.log(items[i].id);
        items[i] = updateItem(items[i], req.body.item);
        // code moved to updateItem function
        // lets see if this still works lmao
      }
    }
    database.items = items;
    // write items back to database
    fs.writeFile(dataPath, JSON.stringify(database, null, 2), "utf8", () => {
      console.log("item edited successfully");
      // res.json({ item }); // send it back?
    });
  });
});

server.post("/items/add", async (req, res) => {
  if (!validateAdmin(req)) return res.json({message:"invalid"})
  console.log("Add new item endpoint hit!");
  const database = await readDatabase();
  let items = database.items;
  items.push(req.body);

  database.items = items;

  await writeDatabase(database);
});

server.post("/items/filter", (req, res) => {
  if (!validateSession(req)) return res.json({message: "invalid"})
  // real time filtering via api request,
  // this is super inneficient, every keystroke makes an
  // api call. But it makes for pretty clean UI/UX .. lol.
  // todo: implement debouncing on the client
  const { searchTerm } = req.body;
  fs.readFile(dataPath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading user data:", err);
      return res
        .status(500)
        .json({ message: "An error occurred while processing your request." });
    }
    const items = JSON.parse(data).items;

    // filter items by search term:
    let newItems = items.filter((item) => {
      for (let key in item) {
        if (
          item[key].toString().toLowerCase().includes(searchTerm.toLowerCase())
        ) {
          return true;
        }
      }
    });

    if (newItems) return res.json(newItems);
    return res.json(null);
  });
});

server.post("/items/filter/quantity", (req, res) => {
  if (!validateSession(req)) return res.json({message: "invalid"})

  // console.log("item search(filter) with quantity!")
  // console.log(req.body)
  fs.readFile(dataPath, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading user data:", err);
      return res
        .status(500)
        .json({ message: "An error occurred while processing your request." });
    }
    const items = JSON.parse(data).items;

    let returnItems = [];
    for (let item in items) {
      if (item <= req.body.quantity) {
        returnItems.push(items[item]);
      }
    }
    if (returnItems) return res.json(returnItems);
    return res.json(null);
  });
});

server.get("/", (req, res) => {
  if (!validateSession(req)) return res.json({message: "invalid"})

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
  if (!validateAdmin(req)) return res.json({message:"invalid"})
  const { username, password } = req.body;
  console.log("Received user creation request for username:", username);
});

// logic for creating a user
server.post("/users/create", (req, res) => {
  if (!validateAdmin(req)) return res.json({message:"invalid"})

  const { username, password } = req.body;
  console.log("Received user creation request for username:", username);
  // prisma code here to interface with postgresql
});

server.post("/inventory/import", upload.single("file"), (req, res) => {
  if (!validateAdmin(req)) return res.json({message:"invalid"})

  res.json(handleImport(req, res));
});

server.post("/field/add", (req, res) => {
  if (!validateAdmin(req)) return res.json({message:"invalid"})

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

server.get("/normalize", async (req, res) => {
  if (!validateAdmin(req)) return res.json({message:"invalid"})

  console.log("normalizing data...");

  let database = await readDatabase();
  database = await normalize(database);
  await writeDatabase(database);
  return 100;
});

server.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
