import { hasDb, markNotified, recentCount, saveOrder } from '../lib/db.js';
import { readJson, send } from '../lib/http.js';
import { buildOrder, notifyAdmins } from '../lib/orders.js';
import { checkInitData } from '../lib/telegram.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST kerak' });
  let body;
  try {
    body = await readJson(req);
  } catch {
    return send(res, 400, { error: "So'rov noto'g'ri." });
  }
  const user = checkInitData(body?.initData);
  if (!user) return send(res, 401, { error: "Do'konni Telegram ichida qayta oching va yana urinib ko'ring." });
  const { order, error } = buildOrder(body, user);
  if (error) return send(res, 400, { error });

  let saved = null;
  if (hasDb()) {
    try {
      if ((await recentCount(user.id)) >= 10) return send(res, 429, { error: "Juda ko'p buyurtma yuborildi. Birozdan keyin urinib ko'ring." });
      saved = await saveOrder(body.key, user.id, order);
    } catch (e) {
      console.error('db:', e.message);
    }
  }
  if (saved && !saved.isNew) return send(res, 200, { ok: true, id: saved.id });

  const notified = await notifyAdmins(saved?.id, order);
  if (!saved && !notified) return send(res, 503, { error: "Buyurtma yuborilmadi. Qayta urinib ko'ring yoki do'konga qo'ng'iroq qiling." });
  if (saved && notified) await markNotified(saved.id).catch((e) => console.error('db:', e.message));
  send(res, 200, { ok: true, id: saved?.id ?? null });
}
