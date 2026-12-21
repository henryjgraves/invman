<center>
<img src="./logo.jpg" alt="invman logo" height=250 width=250>
</center>

[![CI](https://github.com/henryjgraves/invman/actions/workflows/dev.yml/badge.svg)](https://github.com/henryjgraves/invman/actions/workflows/dev.yml)

## invman

A generic inventory management application. Track assets with flexible fields, manage user accounts with role-based access, import data in bulk, and keep an audit trail of every edit — built as a React single-page app backed by an Express API and PostgreSQL.

## Setup

To run this application on a server you'll need docker and docker compose installed
https://docs.docker.com/compose/install/

- Create a compose file or download ours:
  - [compose.yml](https://github.com/henryjgraves/invman/releases/download/v0.0.1-alpha/compose.yml)

  ```bash
  wget https://github.com/henryjgraves/invman/releases/download/v0.0.1-alpha/compose.yml
  ```

- Move this compose file into a directory of your naming:

  ```bash
  mkdir invman && cd invman
  ```

- Run docker compose:
  ```bash
  docker compose up -d
  ```

## Features

- **Work in Progress** - Currently all you can do is create the first use, sign in, and manage additional users + the app's config settings. The inventory management is being completely re-worked and is non-functioning on the production branch at this time.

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
cd server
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

## Configuration

`server/config.json` currently supports basic branding:

```json
{
  "logoPath": "",
  "bannerText": "My Inventory"
}
```

It is exposed to the client through the `/config` API endpoint.

## Roadmap

Tracked in the repo's `notes` file:

- SSO/OAuth support (possibly via Keycloak) and login persistence across refreshes
- A robust data normalization/transform layer
- Admin dashboard for user management and an account-request flow (requests routed to IT admins)
- Improved item history (currently manual snapshots)
- First-run setup workflow that generates `config.json` (org name, IT admin accounts, etc.)

## Status

Work in progress. Known issues are tracked in `notes` — for example, bulk imports may currently overwrite existing item data (`handleImport`).
