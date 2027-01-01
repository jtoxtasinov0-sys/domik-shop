import { MAX_QTY, priceText, som, totals, totalText } from './calc.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const wa = window.Telegram?.WebApp;
const inTg = !!wa?.initData;

const I = {
  home: '<path d="M3 11 12 3.5 21 11M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  cart: '<path d="M2.5 3.5h2.6l2.5 11.2h10.2l2.2-8H6"/><circle cx="9" cy="19" r="1.6"/><circle cx="16.5" cy="19" r="1.6"/>',
  heart: '<path d="M12 20.3S3.3 15.2 3.3 9A4.7 4.7 0 0 1 12 6.5 4.7 4.7 0 0 1 20.7 9c0 6.200-8.700 11.300-8.700 11.300Z"/>',
  store: '<path d="M4 10v10h16V10M3 9l1.600-5h14.800L21 9a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM9.500 20v-5h5v5"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  back: '<path d="m14.500 5-7 7 7 7"/>',
  share: '<path d="M12 15V3.500M8 7l4-3.500L16 7M7 11H5v9.500h14V11h-2"/>',
  plus: '<path d="M12 5.500v13M5.500 12h13"/>',
  minus: '<path d="M5.500 12h13"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.8 13h9.400l.8-13M10.300 11v5.500M13.700 11v5.500"/>',
  zoom: '<path d="M14 4h6v6M10 20H4v-6M20 4l-6.500 6.500M4 20l6.500-6.500"/>',
  truck: '<path d="M2.500 6h11v10.500h-11zM13.500 10h4l4 3.500v3h-8"/><circle cx="7" cy="17.500" r="2"/><circle cx="17" cy="17.500" r="2"/>',
  card: '<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M6.500 15h4"/>',
  tag: '<path d="M4 4h8l8.500 8.500-8 8L4 12Z"/><circle cx="8.300" cy="8.300" r="1.200"/>',
  pin: '<path d="M12 21s7-6.300 7-11.500a7 7 0 0 0-14 0C5 14.700 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
  phone: '<path d="M7 3.500H4.500C4 12.500 11.500 20 20.500 19.500V17l-4.300-2-2 2C11 15.500 8.500 13 7 9.800l2-2Z"/>',
  msg: '<path d="m3 11.500 18-7.500-3 16-6-4.500-3 3-.8-5.500L18 6.500"/>',
  cam: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.600"/><path d="M16.500 7.500h.01"/>',
  bolt: '<path d="M13 3 5 13.500h6L10 21l8.500-11H12.500Z"/>',
  Texnika: '<path d="M8 3v5M16 3v5M5.500 8h13v3a6.500 6.500 0 0 1-13 0ZM12 17.500V21"/>',
  Oshxona: '<path d="M4.500 9.500h15V16a3.500 3.500 0 0 1-3.500 3.500H8A3.500 3.500 0 0 1 4.500 16ZM2.500 12h2M19.500 12h2M6 9.500C6 6 9 5.500 12 5.500s6 .5 6 4M12 5.500v-2"/>',
  Kovrik: '<rect x="3.500" y="6" width="17" height="12" rx="1.500"/><path d="M7 9.500h10v5H7zM6 18v2.500M10 18v2.500M14 18v2.500M18 18v2.500M6 6V3.500M10 6V3.500M14 6V3.500M18 6V3.500"/>',
  Vanna: '<path d="M3 12.500h18V14a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM6 12.500V6a2.500 2.500 0 0 1 5 0M7 19l-1 2M17 19l1 2"/>',
  Dasturxon: '<path d="M3 7h18l1 7c-1.700 1.500-3.300 1.500-5 0-1.700 1.500-3.300 1.500-5 0-1.700 1.500-3.300 1.500-5 0-1.700 1.500-3.300 1.500-5 0ZM6 15.500V20M18 15.500V20"/>',
  Saqlash: '<rect x="4.500" y="3.500" width="15" height="17" rx="1.500"/><path d="M4.500 9h15M4.500 14.700h15M11 6.300h2M11 11.900h2M11 17.600h2"/>',
  Dekor: '<path d="M8 3.500h8L19 12H5ZM12 12v7M8 20.500h8"/>',
  "Go'zallik": '<path d="M9 11h6v9.500H9zM10 11V7l4-3.500V11M9 14.500h6"/>',
  Tozalash: '<path d="M15.500 3 12 11M8 11h8.500l1.500 9.500H4.500C7 18 7.500 14.500 8 11ZM10.500 16.500 9.500 20.500M14 16.500v4"/>',
  Sumka: '<path d="M5 9.500h14l1.300 10.500H3.700ZM8.500 12V7.500a3.500 3.500 0 0 1 7 0V12"/>',
  Boshqa: '<path d="M4 9h16v11H4zM3 5.500h18V9H3zM12 5.500V20M12 5.500C9 5.500 7.500 4.500 8.500 3s3 0 3.500 2.500c.5-2.500 2.500-4 3.500-2.500s-.5 2.500-3.500 2.500"/>',
};
const ic = (n, c = '') => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${I[n]}</svg>`;

// Ma'lumotlarni saqlash (yopiq rejimda localStorage ishlamasligi mumkin)
const load = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

let products, shop, cats, bot;
let cart = load('cart', []);
let likes = load('likes', []);
const u = wa?.initDataUnsafe?.user;
const form = { name: [u?.first_name, u?.last_name].filter(Boolean).join(' '), phone: '+998 ', method: 'pickup', store: 0, address: '', installment: false, note: '', ...load('form', {}) };
let key = null; // bitta buyurtmaning takrorlanmas kaliti
let sending = false;
let view = { name: 'home' };
let detailQty = 1;

const byId = (id) => products.find((p) => p.id === id);
const buzz = (t = 'light') => inTg && wa.HapticFeedback?.impactOccurred(t);
const count = () => cart.reduce((s, i) => s + i.qty, 0);

let toastT;
function toast(t) {
  const el = $('#toast');
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('on'), 2200);
}

function setQty(id, qty) {
  const i = cart.find((x) => x.id === id);
  if (qty < 1) cart = cart.filter((x) => x.id !== id);
  else if (i) i.qty = Math.min(MAX_QTY, qty);
  else cart.push({ id, qty: Math.min(MAX_QTY, qty) });
  key = null;
  save('cart', cart);
}

/* ---------- bo'laklar ---------- */
// Raqam katta, "so'm" va "dan" kichik yoziladi
const bigPrice = (p, n = 1) => (p.price == null ? `<span class="askp">${priceText(p)}</span>` : priceText(p, n).replace(/ (so'm)?( dan)?$/, (m) => ` <small>${m.trim()}</small>`));
const discount = (p) => (p.old_price > p.price && p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0);

function card(p) {
  const liked = likes.includes(p.id);
  const n = cart.find((i) => i.id === p.id)?.qty;
  return `<article class="card">
    ${discount(p) ? `<span class="off">-${discount(p)}%</span>` : ''}
    <button class="like ${liked ? 'on' : ''}" data-like="${p.id}" aria-pressed="${liked}" aria-label="Sevimlilarga"><span>${ic('heart')}</span></button>
    <button class="open" data-open="${p.id}">
      <span class="ph ${p.image_type}"><img src="${esc(p.image)}" alt="" loading="lazy" decoding="async"></span>
      <span class="info"><span class="n">${esc(p.name)}</span><span class="c">${p.price_estimated ? 'Narxi taxminan' : esc(p.category)}</span>
      <span class="cost">${p.old_price ? `<s>${som(p.old_price)}</s>` : ''}<b>${bigPrice(p)}</b></span>${discount(p) ? `<span class="save">${som(p.old_price - p.price)} tejaysiz</span>` : ''}</span>
    </button>
    <div class="addw">${p.price == null
      ? `<button class="add ask" data-ask="${p.id}" aria-label="Narxini so'rash">${ic('msg')}</button>`
      : `<button class="add" data-add="${p.id}" aria-label="Savatga qo'shish">${n ? `<em>${n}</em>` : ic('plus')}</button>`}</div>
  </article>`;
}
const stepper = (id, n) => `<div class="step"><button data-step="${id}" data-d="-1" aria-label="Kamaytirish" ${n <= 1 ? 'disabled' : ''}>${ic('minus')}</button><span>${n}</span><button data-step="${id}" data-d="1" aria-label="Ko'paytirish" ${n >= MAX_QTY ? 'disabled' : ''}>${ic('plus')}</button></div>`;
const page = (t) => `<header class="page"><button class="sq" data-back aria-label="Orqaga">${ic('back')}</button><h1>${t}</h1></header>`;
const empty = (icon, t, p, btn = "Mahsulotlarni ko'rish") => `<div class="empty">${ic(icon)}<h2>${t}</h2><p>${p}</p><button class="btn" data-go="catalog">${btn}</button></div>`;

function summary() {
  const t = totals(cart, products, view.name === 'checkout' && form.method === 'delivery' ? shop.delivery.price : 0);
  return `<section class="sum"><div><span>Mahsulotlar</span><span>${t.count} dona</span></div>
    ${t.delivery ? `<div><span>Yetkazish</span><span>${som(t.delivery)}</span></div>` : ''}
    <div class="tot"><span>Jami</span><span>${totalText(t)}</span></div>
    ${t.usd ? "<p>Dollardagi narx so'mga qo'shilmagan, alohida ko'rsatilgan.</p>" : ''}
    ${t.approx ? "<p>Savatda narxi taxminiy mahsulot bor. Aniq summani do'kon aytadi.</p>" : ''}</section>`;
}

const norm = (s) => s.toLowerCase().replace(/['‘’ʻʼ`]/g, '');
function found() {
  const words = norm(view.q || '').split(/\s+/).filter(Boolean);
  return products.filter((p) => (!view.cat || (view.cat === '%' ? discount(p) : p.category === view.cat)) && words.every((w) => norm(`${p.name} ${p.category} ${p.id}`).includes(w)))
    .sort((a, b) => (a.price == null || !!a.price_estimated) - (b.price == null || !!b.price_estimated)); // aniq narxlilar oldinda
}
const results = () => {
  const l = found();
  return l.length ? `<div class="grid">${l.map(card).join('')}</div>` : `<div class="empty">${ic('search')}<h2>Hech narsa topilmadi</h2><p>Boshqa so'z bilan qidiring yoki turkumni almashtiring.</p></div>`;
};

/* ---------- ekranlar ---------- */
const views = {
  home() {
    const sale = products.filter(discount);
    const top = sale.reduce((a, b) => (discount(b) > discount(a) ? b : a));
    const rest = products.filter((p) => p.price != null && !p.price_estimated && !discount(p));
    // Har turkumdan navbat bilan olamiz, bosh sahifa bir xil bo'lib qolmasin
    const mix = [];
    for (let i = 0; mix.length < 24; i++) for (const c of cats) { const p = rest.filter((x) => x.category === c)[i]; if (p && mix.length < 24) mix.push(p); }
    return `<header class="top"><div class="bar">
        <div class="brand"><img src="logo-192.png" width="58" height="58" alt=""><div><b>${esc(shop.name)}</b><span>Uy-ro'zg'or buyumlari, ${esc(shop.city)}</span></div></div>
        <button class="sq" data-go="categories" aria-label="Turkumlar">${ic('menu')}</button></div>
        <button class="search" data-go="catalog" data-focus="1">${ic('search')}<span>Mahsulot qidirish</span></button></header>
      <section class="hero" id="hero" aria-label="Aksiyalar">
        <button class="slide" data-go="catalog"><h2>Uyingizga kerak hammasi</h2><p>${products.length} xil mahsulot bitta do'konda</p><span class="pill">Ko'rish</span><img class="logo" src="logo-512.png" alt="Domik Shop logosi"></button>
        <button class="slide" data-cat="%"><h2>${discount(top)}% gacha chegirma</h2><p>Tanlangan mahsulotlarga arzon narx</p><span class="pill">Aksiyalar</span><img class="pic" src="${esc(sale.find((p) => p.image_type === 'poster')?.image || top.image)}" alt=""></button>
        <button class="slide" data-go="stores"><h2>Foizsiz muddatli to'lov</h2><p>Shartlarini do'kondan so'rang</p><span class="pill">Bog'lanish</span>${ic('card', 'big')}</button>
        <button class="slide" data-go="catalog"><h2>Yetkazib beramiz</h2><p>${esc(shop.delivery.area)}, ${som(shop.delivery.price)}</p><span class="pill">Tanlash</span>${ic('truck', 'big')}</button>
      </section><div class="dots"><i class="on"></i><i></i><i></i><i></i></div>
      <div class="cats"><button class="cat on" data-go="catalog">${ic('bolt')}Hammasi</button>${cats.map((c) => `<button class="cat" data-cat="${esc(c)}">${ic(c)}${esc(c)}</button>`).join('')}</div>
      <div class="head"><h2>Aksiyadagi mahsulotlar</h2><button data-cat="%">Hammasi</button></div><div class="row">${sale.map(card).join('')}</div>
      <div class="head"><h2>Mahsulotlar</h2><button data-go="catalog">Hammasi</button></div><div class="grid">${mix.map(card).join('')}</div>
      <div class="list" style="margin-top:16px"><button class="btn dark" data-go="catalog">Barcha ${products.length} ta mahsulot</button></div>`;
  },
  categories: () => `${page('Turkumlar')}<div class="cgrid"><button class="ctile" data-cat="%">${ic('tag')}<span><b>Aksiyalar</b><small>${products.filter(discount).length} ta</small></span></button>
    ${cats.map((c) => `<button class="ctile" data-cat="${esc(c)}">${ic(c)}<span><b>${esc(c)}</b><small>${products.filter((p) => p.category === c).length} ta</small></span></button>`).join('')}</div>`,
  catalog: () => `${page('Mahsulotlar')}<div class="list" style="margin-bottom:12px"><label class="search" style="margin:0">${ic('search')}<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Mahsulot qidirish" aria-label="Mahsulot qidirish" value="${esc(view.q || '')}"></label></div>
    <div class="cats chips">${[['', 'Hammasi'], ['%', 'Aksiya'], ...cats.map((c) => [c, c])].map(([v, t]) => `<button class="chip ${(view.cat || '') === v ? 'on' : ''}" data-chip="${esc(v)}">${esc(t)}</button>`).join('')}</div><div id="res">${results()}</div>`,
  product() {
    const p = byId(view.id);
    const liked = likes.includes(p.id);
    const more = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 10);
    return `<section class="pd"><div class="bar"><button class="sq" data-back aria-label="Orqaga">${ic('back')}</button><button class="sq" data-share="${p.id}" aria-label="Ulashish">${ic('share')}</button></div>
      <h1>${esc(p.name)}</h1><p class="sub">${esc(p.category)}, kod ${p.id}</p>
      <button class="shot" data-zoom="${esc(p.image)}" aria-label="Rasmni kattalashtirish"><img src="${esc(p.image)}" alt="${esc(p.name)}"><i>${ic('zoom')}</i></button></section>
      <section class="sheet"><div class="tab"><small>Narxi</small><b>${bigPrice(p)}</b>${p.old_price ? `<s>${som(p.old_price)}</s>` : ''}</div>
      <ul class="facts">${p.price_estimated ? `<li>${ic('tag')}<span>Narxi taxminan, aniq narxini do'kon tasdiqlaydi</span></li>` : ''}${p.price_from ? `<li>${ic('tag')}<span>Narx turiga qarab o'zgaradi, aniq narxni do'kon tasdiqlaydi</span></li>` : ''}
        <li>${ic('truck')}<span>${esc(shop.delivery.area)} yetkazish ${som(shop.delivery.price)}</span></li>
        <li>${ic('store')}<span>${shop.stores.length} ta do'kondan o'zingiz olib ketishingiz mumkin</span></li>
        <li>${ic('card')}<span>Foizsiz muddatli to'lov bor</span></li></ul>
      ${p.price == null ? '' : `<div class="qtyrow"><span>Soni</span><div id="dq">${stepper('d', detailQty)}</div></div>`}
      ${more.length ? `<h2>O'xshash mahsulotlar</h2><div class="row">${more.map(card).join('')}</div>` : ''}</section>
      <div class="foot"><button class="sq ${liked ? 'on' : ''}" data-like="${p.id}" aria-pressed="${liked}" aria-label="Sevimlilarga">${ic('heart', 'h')}</button>
      ${p.price == null ? `<button class="btn" data-ask="${p.id}">${ic('msg')}Narxini so'rash</button>` : `<button class="btn" data-addn="${p.id}">${ic('cart')}Savatga qo'shish</button>`}</div>`;
  },
  likes() {
    const l = products.filter((p) => likes.includes(p.id));
    return page('Sevimlilar') + (l.length ? `<div class="grid">${l.map(card).join('')}</div>` : empty('heart', "Sevimlilar bo'sh", "Yoqqan mahsulotdagi yurakchani bosing, u shu yerda saqlanadi."));
  },
  cart() {
    if (!cart.length) return page('Savat') + empty('cart', "Savat bo'sh", "Mahsulot yonidagi + tugmasini bosib savatga qo'shing.");
    return `${page('Savat')}<div class="list">${cart.map(({ id, qty }) => { const p = byId(id); return `<article class="item"><button class="t" data-open="${id}" aria-label="${esc(p.name)}"><img src="${esc(p.image)}" alt=""></button><div class="b"><button class="n" data-open="${id}">${esc(p.name)}</button><span class="p">${bigPrice(p, qty)}</span><div class="r">${stepper(id, qty)}<button class="del" data-del="${id}" aria-label="O'chirish">${ic('trash')}</button></div></div></article>`; }).join('')}</div>${summary()}
      ${inTg ? '' : '<div class="foot"><button class="btn" data-go="checkout">Buyurtma berish</button></div>'}`;
  },
  checkout: () => `${page('Buyurtma')}<form novalidate>
      <label class="f">Ismingiz<input name="name" autocomplete="name" maxlength="80" value="${esc(form.name)}"><span class="err" data-err="name"></span></label>
      <label class="f">Telefon raqamingiz<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" value="${esc(form.phone)}"><span class="err" data-err="phone"></span></label>
      <div class="seg"><button type="button" data-method="pickup" class="${form.method === 'pickup' ? 'on' : ''}">Olib ketish</button><button type="button" data-method="delivery" class="${form.method === 'delivery' ? 'on' : ''}">Yetkazish</button></div>
      ${form.method === 'pickup'
        ? `<div class="stack">${shop.stores.map((s, i) => `<button type="button" class="opt ${form.store === i ? 'on' : ''}" data-store="${i}"><i></i><span><b>${esc(s.name)}</b><small>${esc(s.address)}</small></span></button>`).join('')}</div>`
        : `<label class="f">Manzil (faqat ${esc(shop.delivery.area)})<textarea name="address" maxlength="300" placeholder="Ko'cha, uy, mo'ljal">${esc(form.address)}</textarea><span class="err" data-err="address"></span></label>`}
      <button type="button" class="opt chk ${form.installment ? 'on' : ''}" data-inst aria-pressed="${form.installment}"><i></i><span><b>Muddatli to'lov qiziqtiradi</b><small>Foizsiz. Shartlarini do'kon aytadi</small></span></button>
      <label class="f">Izoh (ixtiyoriy)<textarea name="note" maxlength="500">${esc(form.note)}</textarea></label></form>${summary()}
      ${inTg ? '' : `<div class="foot"><button class="btn" data-send ${sending ? 'disabled' : ''}>Tasdiqlash</button></div>`}`,
  done: () => `<div class="empty" style="padding-top:calc(70px + var(--top))"><img src="logo-512.png" alt=""><h2>Buyurtma qabul qilindi${view.order ? ' №' + view.order : ''}</h2><p>Do'kon siz bilan bog'lanadi.</p><button class="btn" data-go="home">Bosh sahifaga</button></div>`,
  stores: () => `${page("Do'konlar")}<div class="list">${shop.stores.map((s) => `<div class="store">${ic('pin')}<div><b>${esc(s.name)}</b>${esc(s.address)}</div></div>`).join('')}
      <div class="store">${ic('clock')}<div><b>Ish vaqti</b>${esc(shop.hours.replace('-', '–'))}</div></div>
      <div class="links">${shop.phones.map((n) => `<a class="btn" href="tel:${n}">${ic('phone')}${n.replace(/^\+998(..)(...)(..)(..)$/, '$1 $2 $3 $4')}</a>`).join('')}
      <button class="btn soft" data-link="${esc(shop.telegram_admin)}">${ic('msg')}Adminga yozish</button><button class="btn soft" data-link="${esc(shop.telegram)}">${ic('msg')}Telegram guruh</button>
      <button class="btn soft" style="grid-column:1/-1" data-link="${esc(shop.instagram)}">${ic('cam')}Instagram</button></div></div>`,
};

/* ---------- chizish va navigatsiya ---------- */
const noNav = ['product', 'checkout'];
function render() {
  const app = $('#app');
  app.innerHTML = views[view.name]();
  const hide = noNav.includes(view.name);
  app.className = hide ? 'nonav' : view.name === 'cart' && cart.length && !inTg ? 'withnav' : '';
  drawNav(hide);
  if (inTg) {
    view.name === 'home' ? wa.BackButton.hide() : wa.BackButton.show();
    const mb = wa.MainButton;
    if (view.name === 'cart' && cart.length) mb.setParams({ text: 'Buyurtma berish', color: '#FF8A00', text_color: '#1A0F00', is_visible: true });
    else if (view.name === 'checkout') mb.setParams({ text: sending ? 'Yuborilmoqda' : 'Tasdiqlash', color: '#FF8A00', text_color: '#1A0F00', is_visible: true });
    else mb.hide();
  }
  $('#hero')?.addEventListener('scroll', (e) => {
    const n = Math.round(e.target.scrollLeft / (e.target.firstElementChild.offsetWidth + 12));
    app.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === n));
  }, { passive: true });
  autoHero();
}
// Panel bir marta quriladi, keyin faqat doira suriladi: shunda u bo'limdan bo'limga silliq o'tadi.
const tabs = { home: 'home', done: 'home', categories: 'categories', catalog: 'categories', likes: 'likes', stores: 'stores', cart: 'cart' };
// Doira turgan joy. Do'kon ochilganda va savatga qo'shilganda savatda, bo'lim bosilganda o'sha bo'limda.
let ballAt = 'cart';
function drawNav(hide) {
  const nav = $('#nav');
  if (!nav.firstChild) {
    const b = (go, icon, t, extra = '') => `<button data-go="${go}"><span class="i">${ic(icon)}${extra}</span>${t}</button>`;
    nav.innerHTML = '<i class="ball"><b></b></i>' + b('home', 'home', 'Asosiy') + b('categories', 'grid', 'Turkumlar')
      + b('cart', 'cart', 'Savat', '<span class="badge"></span>') + b('likes', 'heart', 'Sevimli') + b('stores', 'store', "Do'konlar");
  }
  nav.hidden = hide;
  const badge = $('.badge', nav);
  if (badge.textContent !== String(count() || '')) {
    badge.textContent = count() || '';
    badge.classList.remove('pop');
    void badge.offsetWidth;
    badge.classList.add('pop');
  }
  nav.querySelectorAll('button').forEach((x) => {
    x.classList.toggle('on', ballAt === x.dataset.go);
    x.classList.toggle('cur', tabs[view.name] === x.dataset.go);
  });
  placeInd();
}
function placeInd() {
  const on = $('#nav button.on');
  if (on?.offsetWidth) $('#nav').style.setProperty('--x', on.offsetLeft + on.offsetWidth / 2 + 'px');
}
addEventListener('resize', placeInd);

const calm = matchMedia('(prefers-reduced-motion: reduce)');
function bounce(el) {
  if (!calm.matches) el?.animate([{ transform: 'none' }, { transform: 'scale(1.22,.78)' }, { transform: 'scale(.88,1.16) translateY(-9px)' }, { transform: 'scale(1.08,.94)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
}
// Mahsulot rasmi yuqoriga sakrab, savatga tushadi. Panel ko'rinsa, doira savatga kelib uni kutib oladi.
function fly(img, btn) {
  const nav = $('#nav');
  let target = btn;
  let box = btn?.getBoundingClientRect();
  let jump = [btn];
  ballAt = 'cart';
  drawNav(nav.hidden);
  if (!nav.hidden) {
    target = $('[data-go=cart]', nav);
    const c = target.getBoundingClientRect();
    box = { left: c.left, width: c.width, top: nav.getBoundingClientRect().top + 4, height: 0 };
    jump = [$('.ball b', nav), $('svg', target)];
  }
  if (calm.matches || !img || !target) return;
  const a = img.getBoundingClientRect();
  const b = box;
  const x0 = a.left + a.width / 2 - 42, x1 = b.left + b.width / 2 - 42, y1 = b.top + b.height / 2 - 42;
  const y0 = Math.min(a.top + a.height / 2 - 42, y1 - 40);
  const top = Math.max(8, y0 - 110);
  const el = document.createElement('div');
  el.className = 'fly';
  el.innerHTML = `<div><img src="${esc(img.getAttribute('src'))}" alt=""></div>`;
  document.body.append(el);
  const duration = 780;
  el.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { duration, easing: 'ease-in-out', fill: 'forwards' });
  el.firstChild.animate([{ transform: `translateY(${y0}px)`, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translateY(${top}px)`, offset: 0.4, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translateY(${y1}px)` }], { duration, fill: 'forwards' });
  el.firstChild.firstChild.animate([{ transform: 'scale(.6)', opacity: 0.4 }, { transform: 'scale(1.1) rotate(-8deg)', opacity: 1, offset: 0.3 }, { transform: 'scale(.25) rotate(25deg)', opacity: 0.9 }], { duration, fill: 'forwards' });
  setTimeout(() => { el.remove(); jump.forEach(bounce); buzz('medium'); }, duration);
}
// Yangi sahifa ochilganda kartochkalar navbat bilan chiqadi
let enterT;
function enter() {
  const app = $('#app');
  app.querySelectorAll('.grid,.row,.cgrid').forEach((g) => [...g.children].slice(0, 8).forEach((c, i) => c.style.setProperty('--i', i)));
  app.classList.add('enter');
  clearTimeout(enterT);
  enterT = setTimeout(() => app.classList.remove('enter'), 900);
}
// Banner o'zi aylanadi, mijoz qo'l tekkizsa to'xtaydi
let heroT;
function autoHero() {
  clearInterval(heroT);
  const h = $('#hero');
  if (!h || calm.matches) return;
  for (const ev of ['pointerdown', 'wheel', 'focusin']) h.addEventListener(ev, () => clearInterval(heroT), { passive: true });
  heroT = setInterval(() => {
    if (document.hidden) return;
    const w = h.firstElementChild.offsetWidth + 12;
    const n = (Math.round(h.scrollLeft / w) + 1) % h.children.length;
    h.scrollTo({ left: n * w, behavior: 'smooth' });
  }, 4500);
}
const keepScroll = () => history.replaceState({ ...view, y: scrollY }, '');
function go(v) {
  if (tabs[v.name]) ballAt = tabs[v.name];
  if (v.name === view.name && v.name !== 'product' && v.name !== 'catalog') {
    drawNav($('#nav').hidden);
    return scrollTo({ top: 0, behavior: 'smooth' });
  }
  keepScroll();
  view = v;
  history.pushState(view, '');
  if (v.name === 'product') detailQty = 1;
  $('#toast').classList.remove('on');
  render();
  enter();
  scrollTo(0, 0);
}
function back() {
  if ($('#layer').innerHTML) return ($('#layer').innerHTML = '');
  if (view.name === 'done' || view.root) return go({ name: 'home' });
  history.back();
}
addEventListener('popstate', (e) => {
  $('#layer').innerHTML = '';
  const from = tabs[view.name];
  view = e.state?.name ? e.state : { name: 'home' };
  if (from && tabs[view.name] && from !== tabs[view.name]) ballAt = tabs[view.name];
  if (view.name === 'checkout' && !cart.length) view = { name: 'home' };
  detailQty = 1;
  $('#toast').classList.remove('on');
  render();
  scrollTo(0, view.y || 0);
});
const redraw = () => { const y = scrollY; render(); scrollTo(0, y); };

const openLink = (url) => (inTg && url.startsWith('https://t.me/') ? wa.openTelegramLink(url) : inTg ? wa.openLink(url) : window.open(url, '_blank', 'noopener'));
const ask = (p) => openLink(`${shop.telegram_admin}?text=${encodeURIComponent(`Assalomu alaykum! "${p.name}" (kod ${p.id}) narxi qancha?`)}`);

function shareProduct(p) {
  const url = bot ? `https://t.me/${bot}?start=p${p.id}` : `${location.origin}/?p=${p.id}`;
  openLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(`${p.name}, ${priceText(p)}`)}`);
}

async function submit() {
  if (sending) return;
  const errs = {};
  if (form.name.trim().length < 2) errs.name = 'Ismingizni yozing';
  const d = form.phone.replace(/\D/g, '');
  if (!/^(998)?\d{9}$/.test(d)) errs.phone = "Raqamni to'liq yozing, masalan +998 90 123 45 67";
  if (form.method === 'delivery' && form.address.trim().length < 5) errs.address = 'Manzilni yozing';
  document.querySelectorAll('[data-err]').forEach((e) => (e.textContent = errs[e.dataset.err] || ''));
  const first = Object.keys(errs)[0];
  if (first) {
    if (inTg) wa.HapticFeedback?.notificationOccurred('error');
    return $(`[name=${first}]`).focus();
  }
  if (!inTg) {
    toast('Buyurtma Telegram ichida yuboriladi');
    if (bot) setTimeout(() => openLink(`https://t.me/${bot}`), 900);
    return;
  }
  sending = true;
  wa.MainButton.showProgress();
  key ??= crypto.randomUUID();
  try {
    const r = await fetch('api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, key, items: cart, initData: wa.initData }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    cart = [];
    key = null;
    form.note = '';
    save('cart', cart);
    save('form', form);
    wa.HapticFeedback?.notificationOccurred('success');
    sending = false;
    go({ name: 'done', order: j.id });
  } catch (e) {
    wa.HapticFeedback?.notificationOccurred('error');
    toast(e instanceof TypeError || e instanceof SyntaxError ? "Aloqa uzildi. Qayta urinib ko'ring." : e.message);
  } finally {
    sending = false;
    wa.MainButton.hideProgress();
  }
}

/* ---------- hodisalar ---------- */
document.addEventListener('click', (e) => {
  const b = e.target.closest('button,.zoom img');
  if (!b) return;
  const d = b.dataset;
  if (b.tagName === 'IMG') return b.classList.toggle('x2');
  if ('closezoom' in d || 'back' in d) return back();
  if (d.go) {
    go({ name: d.go });
    if (d.focus) $('#q').focus();
  } else if (d.cat) go({ name: 'catalog', cat: d.cat });
  else if ('chip' in d) {
    view = { ...view, cat: d.chip };
    const x = $('.chips').scrollLeft;
    render();
    $('.chips').scrollLeft = x;
    scrollTo(0, 0);
  } else if (d.open) go({ name: 'product', id: +d.open });
  else if (d.like) {
    const id = +d.like;
    const on = !likes.includes(id);
    likes = on ? [...likes, id] : likes.filter((x) => x !== id);
    save('likes', likes);
    buzz();
    if (view.name === 'likes') return redraw();
    document.querySelectorAll(`[data-like="${id}"]`).forEach((x) => { x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  } else if (d.add) {
    const id = +d.add;
    setQty(id, (cart.find((i) => i.id === id)?.qty || 0) + 1);
    buzz();
    fly($('.ph img', b.closest('.card')), $('.foot .btn'));
    document.querySelectorAll(`[data-add="${id}"]`).forEach((x) => (x.innerHTML = `<em>${cart.find((i) => i.id === id).qty}</em>`));
    drawNav($('#nav').hidden);
    if (calm.matches || $('#nav').hidden) toast("Savatga qo'shildi");
  } else if (d.addn) {
    const id = +d.addn;
    if (b.dataset.done) return go({ name: 'cart' });
    setQty(id, (cart.find((i) => i.id === id)?.qty || 0) + detailQty);
    buzz();
    fly($('.shot img'), b);
    b.dataset.done = 1;
    b.innerHTML = `${ic('cart')}Savatga o'tish (${count()})`;
  } else if (d.step) {
    buzz();
    if (d.step === 'd') {
      detailQty += +d.d;
      $('#dq').innerHTML = stepper('d', detailQty);
      const a = $('[data-addn]');
      delete a.dataset.done;
      a.innerHTML = `${ic('cart')}Savatga qo'shish`;
    } else {
      setQty(+d.step, cart.find((i) => i.id === +d.step).qty + +d.d);
      redraw();
    }
  } else if (d.del) {
    setQty(+d.del, 0);
    buzz();
    redraw();
  } else if (d.ask) ask(byId(+d.ask));
  else if (d.share) shareProduct(byId(+d.share));
  else if (d.link) openLink(d.link);
  else if (d.zoom) $('#layer').innerHTML = `<div class="zoom"><button class="sq" data-closezoom aria-label="Yopish">${ic('x')}</button><img src="${esc(d.zoom)}" alt=""></div>`;
  else if (d.method) { form.method = d.method; changed(); redraw(); }
  else if (d.store) { form.store = +d.store; changed(); redraw(); }
  else if ('inst' in d) { form.installment = !form.installment; changed(); redraw(); }
  else if ('send' in d) submit();
});
function changed() {
  key = null;
  save('form', form);
}
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') {
    view = { ...view, q: e.target.value };
    $('#res').innerHTML = results();
  } else if (e.target.name in form) {
    form[e.target.name] = e.target.value;
    changed();
  }
});
document.addEventListener('submit', (e) => { e.preventDefault(); submit(); });
document.addEventListener('keydown', (e) => e.key === 'Enter' && e.target.id === 'q' && e.target.blur());
addEventListener('pagehide', keepScroll);

/* ---------- boshlash ---------- */
async function start() {
  history.scrollRestoration = 'manual';
  const get = (f) => fetch(f).then((r) => (r.ok ? r.json() : Promise.reject(new Error(f))));
  try {
    [products, shop] = await Promise.all([get('products.json'), get('shop.json')]);
  } catch {
    $('#app').innerHTML = `<div class="empty"><h2>Do'kon ochilmadi</h2><p>Internetni tekshirib, qayta urinib ko'ring.</p><button class="btn" onclick="location.reload()">Qayta urinish</button></div>`;
    return;
  }
  const order = ['Texnika', 'Oshxona', 'Kovrik', 'Vanna', 'Dasturxon', 'Saqlash', 'Dekor', "Go'zallik", 'Tozalash', 'Sumka', 'Boshqa'];
  cats = [...new Set(products.map((p) => p.category))].sort((a, b) => (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99);
  for (const c of cats) I[c] ??= I.Boshqa;
  cart = cart.filter((i) => byId(i.id)?.price != null && i.qty > 0);
  if (!shop.stores[form.store]) form.store = 0;

  const id = +new URLSearchParams(location.search).get('p');
  view = byId(id) ? { name: 'product', id, root: true } : { name: 'home' };
  history.replaceState(view, '');
  render();
  enter();
  if (inTg) {
    wa.ready();
    wa.expand();
    wa.setHeaderColor?.('#FFD21A');
    wa.setBackgroundColor?.('#FFF6E6');
    wa.BackButton.onClick(back);
    wa.MainButton.onClick(() => (view.name === 'cart' ? go({ name: 'checkout' }) : submit()));
  }
  get('api/config').then((c) => (bot = c.bot), () => {});
}
start();
