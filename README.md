# invman

A generic inventory management application. Track assets with flexible fields, manage user accounts with role-based access, import data in bulk, and keep an audit trail of every edit — built as a React single-page app backed by a TypeScript/Express API and PostgreSQL.

## Features

- **Asset/item tracking** with built-in fields for name, department, condition/state, serial number, type, manufacturer, fixed-asset tag, model, location, MAC address, purchase date, order number, and more
- **Custom fields** — each item supports user-defined fields stored as JSON, alongside the built-ins
- **Edit history** — every edit saves a full snapshot of the item's state (`ItemHistory`), so you can trace past changes
- **Authentication** — username/password login with bcrypt-hashed passwords, JWT-backed session cookies, and role-based access (admin/user; admins can create users)
- **Bulk import** — upload CSV or Excel files (parsed with `csvtojson` / `convert-excel-to-json`) to add inventory data
- **Branding configuration** — banner text and logo are served from a simple `config.json`, intended to become part of a first-run setup workflow for an organization

## Tech Stack

| Layer     | Technology                                                                 |
| --------- | -------------------------------------------------------------------------- |
| Front end | React 19, Vite, Tailwind CSS 4, React Router, Axios                        |
| Back end  | Node.js, Express 5, TypeScript (run via `tsx` + `nodemon`)                  |
| Database  | PostgreSQL 16 (via Docker Compose), Prisma ORM                              |
| Auth      | `bcryptjs`, `jsonwebtoken`, `cookie-parser`                                 |
| Uploads   | `multer`, `csvtojson`, `convert-excel-to-json`                               |

## Project Structure

```
invman/
├── client/       # React + Vite front end
│   ├── public/
│   └── src/
├── server/       # Express + TypeScript API
│   ├── migrations/
│   ├── prisma/   # Prisma schema and client setup
│   ├── src/      # Route handlers, auth, DB API, import logic
│   ├── tests/
│   ├── config.json
│   ├── docker-compose.yml
│   └── server.ts
├── utilities/    # Shared helper code (imported by the server)
└── notes         # Developer notes, roadmap, known issues
```

## Getting Started

### Prerequisites

- Node.js (with npm)
- Docker (for the PostgreSQL database)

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
