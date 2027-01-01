import { MAX_QTY, priceText, som, totals, totalText } from '../public/calc.js';
import { products, shop } from './data.js';
import { dbAdmins, hasDb } from './db.js';
import { esc, tg } from './telegram.js';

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
        for (const m of orderMessages(id, order)) await tg('sendMessage', { chat_id, text: m, parse_mode: 'HTML' });
        return true;
      } catch (e) {
        console.error('notify:', e.message);
        return false;
      }
    }),
  );
  return sent.some(Boolean);
}
