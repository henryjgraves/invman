import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./contract";
import contractJson from "./contract.json";

import oldData from "../../database/db.json";

const contract = contractFromJson<Contract>(contractJson);

const db = postgres({
  contract,
  url: process.env["DATABASE_URL"]!,
});

async function userCreate() {
  await db.orm.public.User.where({}).deleteAll();

  const hgraves = await db.orm.public.User.create({
    username: "hgraves",
    passwordHash:
      "$2a$10$AfnBgE9ARPmJZAK2BdJBiOw2FIuHiOTvrKueQgDiTX3Wz5uiJxpr2",
    role: "admin",
    preferences: {
      inventoryView: "grid",
    },
  });
  const tuser = await db.orm.public.User.create({
    username: "tuser",
    passwordHash:
      "$2a$10$AfnBgE9ARPmJZAK2BdJBiOw2FIuHiOTvrKueQgDiTX3Wz5uiJxpr2",
    role: "user",
    preferences: {
      inventoryView: "list",
    },
  });

  console.log("created: ", hgraves, tuser);

  const users = await db.orm.public.User.all();
  console.log("all users: ", users);

  await db.close();
}

// Old db.json items are loosely typed — declare the shape you expect
interface OldItem {
  name: string;
  department?: string | null;
  state?: string;
  serial?: string | null;
  type?: string | null;
  manufacturer?: string | null;
  fixedAssetTag?: string | null;
  model?: string | null;
  location?: string | null;
  macAddress?: string | null;
  unlockCode?: string | null;
  purchaseDate?: string | null;
  orderNumber?: string | null;
  btn?: string | null;
  bTN?: string | null;
  BTN?: string | null;
  iCloudCredentials?: string | null;
  id?: number;
  history?: Record<string, unknown>[];
}

// Parses "MM/DD/YYYY" (and falls back to Date() for ISO-ish strings).
// MM/DD is assumed since your example reads as a US-format date.
function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  const m = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const d = new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2]));
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

const KNOWN_FIELDS = new Set([
  "name",
  "department",
  "state",
  "serial",
  "type",
  "manufacturer",
  "fixedAssetTag",
  "model",
  "location",
  "macAddress",
  "unlockCode",
  "purchaseDate",
  "orderNumber",
  "btn",
  "bTN",
  "BTN",
  "iCloudCredentials",
  "id",
  "history",
]);

async function itemMigration() {
  const items = oldData.items as OldItem[];

  for (const item of items) {
    // Anything not in the schema is a user-created dynamic field
    const customFields = Object.fromEntries(
      Object.entries(item).filter(([key]) => !KNOWN_FIELDS.has(key)),
    );
    try {
      await db.orm.public.Item.create({
        name: item.name,
        department: item.department,
        state: item.state ?? "Available",
        serial: item.serial,
        type: item.type,
        manufacturer: item.manufacturer,
        fixedAssetTag: item.fixedAssetTag,
        model: item.model,
        location: item.location,
        macAddress: item.macAddress,
        unlockCode: item.unlockCode,
        purchaseDate: parseDate(item.purchaseDate),
        orderNumber: item.orderNumber,
        btn: item.btn ?? item.bTN ?? item.BTN,
        iCloudCredentials: item.iCloudCredentials,
        customFields,
        updatedAt: new Date(),
        history: (h) =>
          h.create(
            (item.history ?? []).map((snapshot) => {
              // pull history out of the object instead of setting it to undefined
              const { history, ...rest } = snapshot;
              // JSON round-trip guarantees everything left is a legal JsonValue
              return { snapshot: JSON.parse(JSON.stringify(rest)) };
            }),
          ),
      });
    } catch (error) {
      console.error(error);
    }
  }
}

itemMigration().catch((error) => {
  console.error(error);
  process.exit(1);
});
