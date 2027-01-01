import { send } from '../lib/http.js';
import { setupBot } from '../lib/telegram.js';

// Botni shu saytga ulaydi. Manzil faqat hosting sozlamasidan olinadi, shuning uchun qayta ochish xavfsiz.
export default async function handler(req, res) {
  if (!process.env.BOT_TOKEN) return send(res, 500, { error: "BOT_TOKEN sozlanmagan" });
  try {
    send(res, 200, { ok: true, ...(await setupBot()) });
  } catch (e) {
    console.error('setup:', e.message);
    send(res, 500, { error: "Bot ulanmadi. BOT_TOKEN va APP_URL ni tekshiring." });
  }
}
