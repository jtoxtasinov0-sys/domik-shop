import { addAdmin, hasDb, markNotified, pendingOrders } from '../lib/db.js';
import { products, shop } from '../lib/data.js';
import { readJson, send } from '../lib/http.js';
import { notifyAdmins } from '../lib/orders.js';
import { adminCode, appUrl, esc, same, tg, webhookSecret } from '../lib/telegram.js';

async function onMessage(m) {
  const [cmd, arg = ''] = (m.text || '').trim().split(/\s+/);
  const command = cmd.split('@')[0];
  const chat_id = m.chat.id;

  if (command === '/admin') {
    if (!same(arg, adminCode())) return;
    if (!hasDb()) return tg('sendMessage', { chat_id, text: `Baza ulanmagan. ADMIN_CHAT_ID ga shu raqamni yozing: ${chat_id}` });
    await addAdmin(chat_id);
    await tg('sendMessage', { chat_id, text: '✅ Ulandi. Yangi buyurtmalar shu chatga keladi.' });
    for (const o of await pendingOrders()) if (await notifyAdmins(o.id, o.data)) await markNotified(o.id);
    return;
  }
  if (m.chat.type !== 'private') return;

  const p = products.find((x) => 'p' + x.id === arg);
  const url = appUrl() + (p ? '/?p=' + p.id : '/');
  await tg('sendMessage', {
    chat_id,
    parse_mode: 'HTML',
    text: p
      ? `<b>${esc(p.name)}</b>\n\nMahsulotni ko'rish uchun tugmani bosing 👇`
      : `Assalomu alaykum! <b>${esc(shop.name)}</b> do'koniga xush kelibsiz.\n\nUy-ro'zg'or buyumlarini tanlash uchun tugmani bosing 👇\n\n🕘 Ish vaqti: ${shop.hours}\n🚚 Yetkazish: ${shop.delivery.area}`,
    reply_markup: { inline_keyboard: [[{ text: p ? "Mahsulotni ko'rish" : "🛍 Do'konni ochish", web_app: { url } }], [{ text: "Do'konga yozish", url: shop.telegram_admin }]] },
  });
}

export default async function handler(req, res) {
  if (!process.env.BOT_TOKEN || !same(req.headers['x-telegram-bot-api-secret-token'] || '', webhookSecret())) return send(res, 401, { ok: false });
  try {
    const u = await readJson(req);
    if (u.message?.text) await onMessage(u.message);
  } catch (e) {
    console.error('webhook:', e.message);
  }
  send(res, 200, { ok: true });
}
