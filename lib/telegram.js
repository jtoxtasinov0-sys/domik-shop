import { createHmac, timingSafeEqual } from 'node:crypto';

const token = () => process.env.BOT_TOKEN || '';
const hmac = (key, data) => createHmac('sha256', key).update(data).digest();

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function same(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

// Ikkala kod ham bot tokenidan hosil bo'ladi, alohida sozlama kerak emas.
export const webhookSecret = () => hmac(token(), 'domik-webhook').toString('hex');
export const adminCode = () => hmac(token(), 'domik-admin').toString('hex').slice(0, 12);

export function appUrl() {
  const e = process.env;
  const u = e.APP_URL || e.RENDER_EXTERNAL_URL || (e.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + e.VERCEL_PROJECT_PRODUCTION_URL);
  return u ? u.replace(/\/+$/, '') : '';
}

export async function tg(method, body = {}) {
  const r = await fetch(`https://api.telegram.org/bot${token()}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  const j = await r.json();
  if (!j.ok) throw new Error(`telegram ${method}: ${j.description}`);
  return j.result;
}

let username;
export async function botUsername() {
  if (!username) username = (await tg('getMe')).username;
  return username;
}

// initData imzosini tekshiradi. To'g'ri bo'lsa foydalanuvchini, aks holda null qaytaradi.
export function checkInitData(initData, maxAgeSec = 86400) {
  if (!token() || typeof initData !== 'string') return null;
  const q = new URLSearchParams(initData);
  const hash = q.get('hash');
  if (!hash) return null;
  q.delete('hash');
  const str = [...q].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const good = hmac(hmac('WebAppData', token()), str).toString('hex');
  if (!same(good, hash)) return null;
  const age = Date.now() / 1000 - Number(q.get('auth_date'));
  if (!(age < maxAgeSec)) return null;
  try {
    const u = JSON.parse(q.get('user'));
    return u?.id ? u : null;
  } catch {
    return null;
  }
}

export async function setupBot() {
  const url = appUrl();
  if (!url) throw new Error('APP_URL aniqlanmadi');
  await tg('setWebhook', { url: url + '/api/telegram', secret_token: webhookSecret(), allowed_updates: ['message'] });
  await tg('setChatMenuButton', { menu_button: { type: 'web_app', text: "Do'kon", web_app: { url } } });
  await tg('setMyCommands', { commands: [{ command: 'start', description: "Do'konni ochish" }] });
  return { bot: await botUsername(), url };
}
