# Domik Shop

Buxorodagi uy-ro'zg'or buyumlari do'koni uchun Telegram Mini App (@domikshop_bot).

## Joylash

Kerakli sozlamalar (Environment Variables): `BOT_TOKEN`, `DATABASE_URL`.
Ixtiyoriy: `ADMIN_CHAT_ID`, `APP_URL` (o'z domeni bo'lsa).

- **Vercel:** repo'ni import qiling, Framework "Other", ikkita sozlamani kiriting, Deploy. Keyin bir marta `https://SAYT/api/setup` ni oching, bot saytga ulanadi.
- **Render:** New > Blueprint, shu repo. `render.yaml` hammasini sozlaydi, bot ishga tushganda o'zi ulanadi.

Bot bir vaqtda faqat bitta saytga ulanadi: oxirgi ulangani ishlaydi.

## Buyurtmalarni qabul qilish

Botga (yoki bot qo'shilgan guruhga) `/admin KOD` yuboriladi. Kod: `npm run admin-code`. Kod bot tokenidan hosil bo'ladi, uni begonaga bermang.
Ulanmaguncha kelgan buyurtmalar bazada saqlanadi va ulanganda yuboriladi.

## Narx va mahsulotlar

Faqat `public/products.json` da. Do'kon ma'lumotlari `public/shop.json` da.

## Kompyuterda ishga tushirish

`.env.example` ni `.env` ga nusxalang, `npm install`, `npm start`. Testlar: `npm test`.

`"price_estimated": true` bo'lgan narx taxminiy: saytda `~` belgisi va "Narxi taxminan" yozuvi bilan chiqadi. Do'kon aniq narxni aytgach, `price` ni to'g'rilab, shu qatorni o'chiring.
