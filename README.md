<p align="center" style="padding-top: 100px">
  <img src="./logo.jpg" alt="invman logo" width="200" height="200">
</p>

<p align="center">
  <a href="https://github.com/henryjgraves/invman/actions/workflows/dev.yml">
    <img src="https://github.com/henryjgraves/invman/actions/workflows/dev.yml/badge.svg" alt="CI (dev)">
  </a>
  &nbsp;
  <a href="https://github.com/henryjgraves/invman/actions/workflows/prod.yml">
    <img src="https://github.com/henryjgraves/invman/actions/workflows/prod.yml/badge.svg" alt="CI (prod)">
  </a>
</p>
<p align="center">
  <a href="0rwx.com">
    <img height="50" width="50" src="https://0rwx.com/static/AI-R-dark.svg">
    <img height="50" width="50" src="https://0rwx.com/static/AI-W-dark.svg">
  </a>
</p>

# invman

A light-weight asset management application, inspired by my time working an IT position. I wanted a simple app that could track asset history and perform quick lookups that I needed to do often in my day to day work. Our asset management system at the time was a bit sluggish and had no history feature, so I built what I needed.

- Track assets with flexible fields, manage user accounts with role-based access, import data in bulk, and keep an audit trail of every edit — built as a React single-page app backed by an Express API and PostgreSQL.

## App Showcase

  <p align="center">

<details>
  <summary>Click here to show screenshots</summary>

### Main Inventory View

  <img src="./screenshots/inventory-view.png">

### Inventory Being Filtered

  <img src="./screenshots/inventory-view-filtered.png">

### Individual View For an Item

  <img src="./screenshots/item-view.png">

### Edit mode toggled

  <img src="./screenshots/item-view-edit.png">

### Item History View

  <img src="./screenshots/item-view-history.png">

### Account Settings View

  <img src="./screenshots/settings-view-account.png">

### App Config

  <img src="./screenshots/settings-view-config.png">

### User Management

  <img src="./screenshots/settings-view-users-empty.png">
  <img src="./screenshots/settings-view-add-user.png">
  <img src="./screenshots/settings-view-users-populated.png">

### Read-only Inventory View

  <img src="./screenshots/read-only-inventory-view.png">

### Read-only Item View

  <img src="./screenshots/read-only-item-view.png">

### Read-only settings view

  <img src="./screenshots/read-only-settings-view.png">

</details>
  </p>

## Setup

To run this application on a server you'll need docker and docker compose installed
https://docs.docker.com/compose/install/

- Make a directory and cd into it:

  ```bash
  mkdir invman && cd invman
  ```

- Create a compose file or download ours to use as-is or as a template:
  - [compose.yml](https://github.com/henryjgraves/invman/releases/download/v0.0.1-alpha/compose.yml)

  ```bash
  wget https://github.com/henryjgraves/invman/releases/download/v0.0.1-alpha/compose.yml
  ```

- Run docker compose:
  ```bash
  docker compose up -d
  ```

After the containers finish setting up the app will be available at:

```bash
http://localhost:8001
```

## The Compose File

- The compose file pulls 3 pre-built images for the front end, back end, and database.
  - The front end is using Vite+React.
  - The backend is a REST API implementation using Express with Prisma ORM.
  - The database is Postgres
- There are various environment variables you can customize.
- The back end is an REST API Express server built with Node. It has an origin environment variable to accept communication from the front end, a JWT variable to sign tokens with (might want to change it from the default of secretSauce), and the database url which you'll have to change accordingly if you modify any postgres env variables.
  - ORIGIN
  - JWT_SECRET
  - DATABASE_URL
- The database is a postgres container, if you change these make sure they're mirrored correctly in the rest of the compose file.
  - POSTGRES_USER
  - POSTGRES_PASSWORD
  - POSTGRES_DB

- If you change any ports make sure you reflect those changes across endpoint definitions and compose port mappings.
- Here is the compose base compose or "template" compose file to get the app up and running:

```yaml
services:
  frontend:
    image: hjgraves/invman-frontend
    ports:
      - '8001:80'
    depends_on:
      - backend

  backend:
    image: hjgraves/invman-backend
    ports:
      - '3005:3005'
    environment:
      DATABASE_URL: postgresql://inventory_user:localdevpw@database:5432/inventory?schema=public # If you changed any database variables, reflect them in the url here!
      JWT_SECRET: # FILL THIS IN <---- !!!!!@@@@!111!!@!@!2
      ORIGIN: http://localhost:8001
    healthcheck:
      test: ['CMD', 'curl', '-f', 'http://localhost:3005/status']
      interval: 10s
      timeout: 5s
      retries: 3
    depends_on:
      database:
        condition: service_healthy
    command: sh -c "npx prisma db update && pm2-runtime start server.ts --interpreter ./node_modules/.bin/tsx"

  database:
    image: hjgraves/invman-database
    environment:
      POSTGRES_USER: inventory_user # Change these variables as needed
      POSTGRES_PASSWORD: localdevpw
      POSTGRES_DB: inventory
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U inventory_user -d inventory']
      interval: 2s
      timeout: 2s
      retries: 15
      start_period: 5s
    ports:
      - '5432:5432'
    volumes:
      - inventory_pgdata:/var/lib/postgresql/data

volumes:
  inventory_pgdata:
```

## Features

- **Full User Authentication**
  - Supports authentication and role-based access.

- **Full Asset Management** - Full asset customization
  - Create items by name, assign an arbitrary amount of fields and values for each item.

- **Import Assets (CSV File)**
  - Import a collection of assets from other management systems or that old excel document your org has been keeping alive in the shared drives. (must be in csv format)

- **Flexible Asset Search**
  - Search for any asset by any value or field.

- **Full User Management**
  - After creating the first admin user during app setup, full user management is accessible. Create new users, delete old users, update the roles of users (standard/admin), and perform password resets.

- **Asset History Tracking**
  - Every change is logged and stored per-item in it's own "history" page.

## CSV File Import

- Here is an example of a well formatted csv file for importing:
  | Name | Assigned to | Condition | Department |
  | -----------------| ------------|-----------|-------------|
  | Macbook Pro 2026 | hgraves | Good | Engineering |
  | iPhone 16 | toliva | New | Finance |
  | HP Workstation | hgomez | Broken | DevOps |

```csv
  Name,Assigned to,Condition,Department
  Macbook Pro 2026,hgraves,Good,Engineering
  iPhone 16,toliva,New,Finance
  HP Workstation,hgomez,Broken,DevOps
```

## Tech Stack

| Layer     | Technology                                          |
| --------- | --------------------------------------------------- |
| Front end | React 19, Vite, Tailwind CSS 4, React Router, Axios |
| Back end  | Node, Express, Prisma 8 ORM                         |
| Database  | PostgreSQL 16                                       |

## Development - Getting Started

### Prerequisites

- Node.js (with npm)
- Docker Compose (for the PostgreSQL database)

### 0. Clone the repository

```bash
git clone https://github.com/henryjgraves/invman.git
cd invman
```

### 1. Start the database

- Note this compose file/database directory is ONLY for development

```bash
cd database
docker compose up -d
```

This starts a PostgreSQL 16 container with a persistent volume (`inventory_pgdata`), exposed on port `5432`.

### 2. Run the server

```bash
cd server               # cd into the server directory
cp .example.env .env    # copy over the example enviroment file
npm install             # install server dependencies
npx prisma db update    # update the database schema with our prisma contract
npm run dev             # run the development node server
```

The API server runs on **port 3005**.

### 3. Run the client

```bash
cd client               # cd into the client directory
cp .example.env .env    # copy over environment variables
npm install             # install client dependencies
npm run dev             # run Vite dev server (default http://localhost:5173)
```

## Bug Reports

- Feel free to submit issues, I'm sure there's plenty!

## Data Model

Defined in `server/prisma/contract.prisma`:

- **User** — unique username, password hash, role (`admin`/`user`), JSON preferences
- **Item** — inventory record with the built-in fields above plus a `customFields` JSON blob
- **ItemHistory** — immutable JSON snapshot of an item taken at each edit, linked to its item

## Roadmap

### If a feature was listed here and no longer is, chances are it has been completed

- Robust test suites
- Asset Import - Support for XLSX and other spreadsheet file types.
  - CSV is the only supported file type at the moment.
- History Restoration
  - Restore an item to it's previous state via the history page
- SSO/OAuth support may be in the works in the future.
  - To be simple and privacy-focused, username and password is all that's currently required

## A Note on AI and this Project

<a href="https://0rwx.com">The 0RWX Framework</a><br />
I use the 0RWX framework for talking about AI use. This is a mainly an AI:R project with minimal AI:W so it's not been polished over by agents. There are surely human errors and better practices waiting to be found. The goal of this project is to learn and use the skills required for modern React and Node web development.

## License

- Licensed under the MIT license agreement
