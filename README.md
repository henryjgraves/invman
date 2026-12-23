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

A generic inventory management application. Track assets with flexible fields, manage user accounts with role-based access, import data in bulk, and keep an audit trail of every edit — built as a React single-page app backed by an Express API and PostgreSQL.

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
- The front end is built with vite+React, it uses an environment variable to communicate with the REST API.
  - VITE_BASE_API_ENDPOINT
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
    environment:
      VITE_BASE_API_ENDPOINT: http://localhost:3005
    depends_on:
      - backend

  backend:
    image: hjgraves/invman-backend
    ports:
      - '3005:3005'
    environment:
      DATABASE_URL: postgresql://inventory_user:localdevpw@database:5432/inventory?schema=public
      JWT_SECRET: secretSauce # may want to change this
      ORIGIN: http://localhost:8001
    healthcheck:
      test: ['CMD', 'curl', '-f', 'http://localhost:3005/status']
      interval: 10s
      timeout: 5s
      retries: 3
    depends_on:
      database:
        condition: service_healthy
    command: sh -c "npx prisma db update && pm2-runtime start server.ts --interpreter ./node_modules/.bin/tsx && pm2 logs"

  database:
    image: hjgraves/invman-database
    environment:
      POSTGRES_USER: inventory_user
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

- SSO/OAuth support may be in the works in the future.
- Inventory Management (the core feature, I know) is being completely reworked at the moment.
  - Adding Items (done)
  - Deleting Items
  - Editing Items
- Item History is also being re-worked, we completely ripped out our backend so.. we're getting there.
- Asset Import - Providing a CSV or XLSX document will import the data as items in bulk. The import format will follow standard row/column relational database structure. Each row is a new item, each column is a new field for each item.

## A Note on AI and this Project

<a href="0rwx.com">The 0RWX Framework</a><br />
I use the 0RWX framework for talking about AI use. This is a mainly an AI:R project with minimal AI:W so it's not been polished over by agents. There are surely human errors and better practices waiting to be found. The goal of this project is to learn and use the skills required for modern React and Node web development.
