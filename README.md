<p align="center">
  <img src="./logo.jpg" alt="invman logo" width="250" height="250">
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

# invman

A generic inventory management application. Track assets with flexible fields, manage user accounts with role-based access, import data in bulk, and keep an audit trail of every edit — built as a React single-page app backed by an Express API and PostgreSQL.

## Setup

To run this application on a server you'll need docker and docker compose installed
https://docs.docker.com/compose/install/

- Make a directory and cd into it:

  ```bash
  mkdir invman && cd invman
  ```

- Create a compose file or download ours:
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

## Features **[IN PROGRESS]**

- **Work in Progress** - Currently all you can do is create the first user, sign in, and manage additional users + the app's config settings. The inventory management is being completely re-worked and is non-functioning on the production branch at this time.

## Features **[PLANNED]**

- **_[IMPLEMENTED]_** **Full User Authentication**
  - Supports authentication and role-based access.

- **Full Asset Management** - Full asset customization
  - Create items by name, assign an arbitrary amount of fields and values for each item.

- **_[IMPLEMENTED]_** **Flexible Asset Search**
  - Search for any asset by any value or field.

- **_[IMPLEMENTED]_** **Full User Management**
  - After creating the first admin user during app setup, full user management is accessible. Create new users, delete old users, update the roles of users (standard/admin), and perform password resets.

- **Asset History Tracking**
  - Every change is logged and stored per-item in it's own "history" page. View old edits and even restore old versions, storing the current data in it's own history entry and overwriting with the restored version.

- **Asset Importing**
  - Import a collection of assets from other management systems or that old excel document your org has been keeping alive in the shared drives.

## Tech Stack

| Layer     | Technology                                          |
| --------- | --------------------------------------------------- |
| Front end | React 19, Vite, Tailwind CSS 4, React Router, Axios |
| Back end  | Node.js, Express                                    |
| Database  | PostgreSQL 16, Prisma ORM                           |
| Auth      | `bcryptjs`, `jsonwebtoken`, `cookie-parser`         |
| Uploads   | `multer`, `csvtojson`, `convert-excel-to-json`      |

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

```bash
cd database
docker compose up -d
```

This starts a PostgreSQL 16 container with a persistent volume (`inventory_pgdata`), exposed on port `5432`.

### 2. Run the server

```bash
cd server
npm install
npx prisma migrate dev   # apply database migrations
npm run dev              # nodemon + tsx, watches server.ts
```

The API server runs on **port 3004**.

### 3. Run the client

```bash
cd client
npm install
npm run dev              # Vite dev server (default http://localhost:5173)
```

There is also a legacy mock API available in the client: `npm run server` starts `json-server` on port `3001`.

## Data Model

Defined in `server/prisma/contract.prisma`:

- **User** — unique username, password hash, role (`admin`/`user`), JSON preferences
- **Item** — inventory record with the built-in fields above plus a `customFields` JSON blob
- **ItemHistory** — immutable JSON snapshot of an item taken at each edit, linked to its item

## Roadmap

- SSO/OAuth support may be in the works if requests grow.
- Inventory Management (the core feature, I know) is being completely reworked at the moment.
  - Adding Items
  - Deleting Items
  - Editing Items
- Item History is also being re-worked, we completely ripped out our backend so.. we're getting there.
- Asset Import - Providing a CSV or XLSX document will import the data as items in bulk. The import format will follow standard row/column relational database structure. Each row is a new item, each column is a new field for each item.
