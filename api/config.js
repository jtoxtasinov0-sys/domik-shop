import { send } from '../lib/http.js';
import { botUsername } from '../lib/telegram.js';

export default async function handler(req, res) {
  let bot = null;
  if (process.env.BOT_TOKEN) bot = await botUsername().catch(() => null);
  send(res, 200, { bot });
}
