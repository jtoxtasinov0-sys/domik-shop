import { neon } from '@neondatabase/serverless';

let sql;
let ready;

export const hasDb = () => !!process.env.DATABASE_URL;

async function db() {
  sql ??= neon(process.env.DATABASE_URL);
  ready ??= (async () => {
    await sql`create table if not exists orders (
      id serial primary key,
      order_key text unique not null,
      tg_user_id bigint not null,
      data jsonb not null,
      notified boolean not null default false,
      created_at timestamptz not null default now()
    )`;
    await sql`create table if not exists admins (chat_id bigint primary key, added_at timestamptz not null default now())`;
  })().catch((e) => {
    ready = undefined;
    throw e;
  });
  await ready;
  return sql;
}

// Bir xil kalit bilan qayta yuborilgan buyurtma ikkinchi marta yozilmaydi.
export async function saveOrder(key, userId, data) {
  const q = await db();
  const [row] = await q`insert into orders (order_key, tg_user_id, data) values (${key}, ${userId}, ${JSON.stringify(data)}::jsonb)
    on conflict (order_key) do nothing returning id`;
  if (row) return { id: row.id, isNew: true };
  const [old] = await q`select id from orders where order_key = ${key} and tg_user_id = ${userId}`;
  if (!old) throw new Error('order key conflict');
  return { id: old.id, isNew: false };
}

export async function recentCount(userId) {
  const q = await db();
  const [r] = await q`select count(*)::int as n from orders where tg_user_id = ${userId} and created_at > now() - interval '1 hour'`;
  return r.n;
}

export async function markNotified(id) {
  const q = await db();
  await q`update orders set notified = true where id = ${id}`;
}

export async function pendingOrders() {
  const q = await db();
  return q`select id, data from orders where not notified order by id limit 20`;
}

export async function addAdmin(chatId) {
  const q = await db();
  await q`insert into admins (chat_id) values (${chatId}) on conflict do nothing`;
}

export async function dbAdmins() {
  const q = await db();
  return (await q`select chat_id from admins`).map((r) => String(r.chat_id));
}
