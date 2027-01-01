import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
process.env.BOT_TOKEN = '1:test';
process.env.APP_URL = 'https://x.uz';
const { buildOrder, orderMessages, photoCalls } = await import('../lib/orders.js');
const { checkInitData } = await import('../lib/telegram.js');
const user = { id: 7, first_name: 'Ali' };
const base = { key: 'abcdefgh-1', name: 'Ali', phone: '90 123 45 67', method: 'pickup', store: 0, items: [{ id: 10, qty: 2 }] };
const sign = (o) => {
  const s = Object.entries(o).map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const k = createHmac('sha256', 'WebAppData').update('1:test').digest();
  return new URLSearchParams({ ...o, hash: createHmac('sha256', k).update(s).digest('hex') }).toString();
};
const now = () => String(Math.floor(Date.now() / 1000));

test('narx serverda hisoblanadi, brauzer narxi hisobga olinmaydi', () => {
  const { order } = buildOrder({ ...base, items: [{ id: 10, qty: 2, price: 1 }], total: 1 }, user);
  assert.equal(order.total, "590\u00a0000 so'm");
  assert.equal(order.phone, '+998901234567');
});
test("yetkazish 15 000 qo'shadi, dollar alohida, 'dan' taxminiy", () => {
  const { order } = buildOrder({ ...base, method: 'delivery', address: "Navoiy ko'chasi 5", items: [{ id: 154, qty: 1 }, { id: 155, qty: 1 }] }, user);
  assert.equal(order.total, "35\u00a0000 so'm + 57$");
  assert.equal(order.approx, true);
});
test("noto'g'ri buyurtma rad etiladi", () => {
  for (const bad of [{ items: [{ id: 9999, qty: 1 }] }, { items: [] }, { items: [{ id: 10, qty: -1 }] }, { items: [{ id: 10, qty: 1.5 }] }, { phone: '12' }, { name: '' }, { method: 'delivery', address: '' }, { store: 9 }, { key: '' }])
    assert.ok(buildOrder({ ...base, ...bad }, user).error, JSON.stringify(bad));
});
test("taxminiy narx belgilanadi", () => {
  const { order } = buildOrder({ ...base, items: [{ id: 1, qty: 1 }] }, user);
  assert.match(order.lines[0].sum, /^~/);
  assert.equal(order.approx, true);
});
test('initData imzosi tekshiriladi', () => {
  const ok = { auth_date: now(), user: JSON.stringify(user) };
  assert.equal(checkInitData(sign(ok)).id, 7);
  assert.equal(checkInitData(sign(ok).replace('%22id%22%3A7', '%22id%22%3A8')), null);
  assert.equal(checkInitData(sign({ ...ok, auth_date: '1000' })), null);
  assert.equal(checkInitData(''), null);
});
test('rasmlar albom qoidasiga mos yuboriladi', () => {
  const { order } = buildOrder(base, user);
  const [[m, b]] = photoCalls(order, 'matn');
  assert.equal(m, 'sendPhoto');
  assert.match(b.photo, /^https:\/\/x\.uz\/rasmlar\/010-.*\.jpg$/);
  assert.equal(b.caption, 'matn');
  const many = photoCalls({ ...order, lines: Array(11).fill(order.lines[0]) });
  assert.deepEqual(many.map((c) => c[0]), ['sendMediaGroup', 'sendPhoto']);
});
test("xabar HTML dan himoyalangan va bo'laklangan", () => {
  const { order } = buildOrder({ ...base, name: '<b>x' }, user);
  assert.match(orderMessages(1, order)[0], /&lt;b&gt;x/);
  const big = { ...order, lines: Array(140).fill(order.lines[0]) };
  assert.ok(orderMessages(1, big).length > 1 && orderMessages(1, big).every((m) => m.length < 4096));
});
