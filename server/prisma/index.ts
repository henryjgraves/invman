import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract';
import contractJson from './contract.json';

const contract = contractFromJson<Contract>(contractJson);

const db = postgres({
  contract,
  url: process.env['DATABASE_URL']!,
});

async function userCreate() {
  await db.orm.public.User.where({}).deleteAll();

  const hgraves = await db.orm.public.User.create({
    username: 'hgraves',
    passwordHash:
      '$2a$10$AfnBgE9ARPmJZAK2BdJBiOw2FIuHiOTvrKueQgDiTX3Wz5uiJxpr2',
    role: 'admin',
    preferences: {
      inventoryView: 'grid',
    },
  });
  const tuser = await db.orm.public.User.create({
    username: 'tuser',
    passwordHash:
      '$2a$10$AfnBgE9ARPmJZAK2BdJBiOw2FIuHiOTvrKueQgDiTX3Wz5uiJxpr2',
    role: 'user',
    preferences: {
      inventoryView: 'list',
    },
  });

  console.log('created: ', hgraves, tuser);

  const users = await db.orm.public.User.all();
  console.log('all users: ', users);

  await db.close();
}

await userCreate();
