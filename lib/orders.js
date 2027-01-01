import { MAX_QTY, priceText, som, totals, totalText } from '../public/calc.js';
import { products, shop } from './data.js';
import { dbAdmins, hasDb } from './db.js';
import { appUrl, esc, tg } from './telegram.js';

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function normPhone(v) {
  let d = String(v ?? '').replace(/\D/g, '');
  if (d.length === 9) d = '998' + d;
  return /^998\d{9}$/.test(d) ? '+' + d : null;
}

// Brauzerdan kelgan narxga ishonilmaydi: hammasi products.json dan qayta hisoblanadi.
export function buildOrder(body, user) {
  const fail = (error) => ({ error });
  if (!/^[\w-]{8,64}$/.test(body?.key ?? '')) return fail("Buyurtma kaliti noto'g'ri.");
  const qty = new Map();
  for (const i of Array.isArray(body.items) ? body.items.slice(0, 200) : []) {
    const p = products.find((x) => x.id === i?.id);
    if (!p || p.price == null) return fail("Savatda sotuvda yo'q mahsulot bor. Savatni yangilang.");
    if (!Number.isInteger(i.qty) || i.qty < 1) return fail("Mahsulot soni noto'g'ri.");
    qty.set(p.id, Math.min(MAX_QTY, (qty.get(p.id) || 0) + i.qty));
  }
  if (!qty.size) return fail("Savat bo'sh.");
  const name = text(body.name, 80);
  if (name.length < 2) return fail('Ismingizni yozing.');
  const phone = normPhone(body.phone);
  if (!phone) return fail("Telefon raqami noto'g'ri.");
  const delivery = body.method === 'delivery';
  const address = text(body.address, 300);
  const store = shop.stores[body.store];
  if (delivery && address.length < 5) return fail('Yetkazish manzilini yozing.');
  if (!delivery && (body.method !== 'pickup' || !store)) return fail("Do'konni tanlang.");
  const items = [...qty].map(([id, n]) => ({ id, qty: n }));
  const t = totals(items, products, delivery ? shop.delivery.price : 0);
  return {
    order: {
      name,
      phone,
      place: delivery ? `Yetkazish: ${address}` : `Olib ketish: ${store.name} (${store.address})`,
      installment: body.installment === true,
      note: text(body.note, 500),
      lines: items.map(({ id, qty: n }) => {
        const p = products.find((x) => x.id === id);
        return { id, name: p.name, qty: n, sum: priceText(p, n) };
      }),
      delivery: t.delivery,
      total: totalText(t),
      approx: t.approx,
      tg: { id: user.id, username: user.username || null },
    },
  };
}

export function orderMessages(id, o) {
  const out = [
    `🛒 <b>Yangi buyurtma${id ? ' №' + id : ''}</b>`,
    '',
    ...o.lines.map((l, i) => `${i + 1}. ${esc(l.name)} (kod ${l.id})\n    ${l.qty} dona, ${esc(l.sum)}`),
    '',
    ...(o.delivery ? [`Yetkazish: ${som(o.delivery)}`] : []),
    `<b>Jami: ${esc(o.total)}</b>${o.approx ? " (taxminiy, narxni tasdiqlang)" : ''}`,
    '',
    `👤 ${esc(o.name)}`,
    `📞 ${o.phone}`,
    `📍 ${esc(o.place)}`,
    ...(o.installment ? ["💳 Muddatli to'lovga qiziqadi"] : []),
    ...(o.note ? [`📝 ${esc(o.note)}`] : []),
    o.tg.username ? `Telegram: @${esc(o.tg.username)}` : `Telegram: <a href="tg://user?id=${o.tg.id}">yozish</a>`,
  ];
  // Telegram xabari 4096 belgidan oshmasligi kerak.
  const msgs = [''];
  for (const line of out) {
    if (msgs.at(-1).length + line.length > 3800) msgs.push('');
    msgs[msgs.length - 1] += line + '\n';
  }
  return msgs;
}

// 10 tadan albomlarga bo'linadi. Bitta rasm albom bo'la olmaydi, u sendPhoto bilan ketadi.
export function photoCalls(order, caption) {
  const photos = order.lines.map((l, i) => {
    const p = products.find((x) => x.id === l.id);
    return p && { type: 'photo', media: `${appUrl()}/${p.image}`, caption: `${i + 1}. ${esc(l.name)}, ${l.qty} dona`, parse_mode: 'HTML' };
  }).filter(Boolean).slice(0, 30);
  if (caption && photos.length) {
    photos.forEach((p) => delete p.caption);
    photos[0].caption = caption;
  }
  const calls = [];
  for (let i = 0; i < photos.length; i += 10) {
    const g = photos.slice(i, i + 10);
    calls.push(g.length > 1 ? ['sendMediaGroup', { media: g }] : ['sendPhoto', { photo: g[0].media, caption: g[0].caption, parse_mode: 'HTML' }]);
  }
  return calls;
}

async function sendOrder(chat_id, id, order) {
  const msgs = orderMessages(id, order);
  // Qisqa buyurtma rasm ostiga sig'adi (Telegram cheklovi 1024 belgi): bitta xabar bo'lib keladi.
  const short = msgs.length === 1 && msgs[0].length <= 1000 && order.lines.length <= 10;
  if (short && appUrl()) {
    try {
      const [[method, body]] = photoCalls(order, msgs[0]);
      await tg(method, { chat_id, ...body });
      return;
    } catch (e) {
      console.error('photo:', e.message); // rasm ketmasa, buyurtma matni baribir boradi
    }
  }
  for (const text of msgs) await tg('sendMessage', { chat_id, text, parse_mode: 'HTML' });
  if (short || !appUrl()) return;
  for (const [method, body] of photoCalls(order)) await tg(method, { chat_id, ...body }).catch((e) => console.error('photo:', e.message));
}

// Kamida bitta admin xabarni to'liq olsa true.
export async function notifyAdmins(id, order) {
  const ids = new Set((process.env.ADMIN_CHAT_ID || '').split(',').map((s) => s.trim()).filter(Boolean));
  if (hasDb()) {
    try {
      for (const a of await dbAdmins()) ids.add(a);
    } catch (e) {
      console.error('admins:', e.message);
    }
  }
  const sent = await Promise.all(
    [...ids].map(async (chat_id) => {
      try {
        await sendOrder(chat_id, id, order);
        return true;
      } catch (e) {
        console.error('notify:', e.message);
        return false;
      }
    }),
  );
  return sent.some(Boolean);
}
