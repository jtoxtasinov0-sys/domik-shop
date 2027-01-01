// Narx hisobi: brauzer ham, server ham shu faylni ishlatadi.
export const MAX_QTY = 99;

export const som = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + " so'm";

export function priceText(p, qty = 1) {
  if (p.price == null) return "Narxini so'rang";
  const v = p.price * qty;
  // price_estimated: do'kon hali tasdiqlamagan taxminiy narx
  return (p.price_estimated ? '~' : '') + (p.currency === 'USD' ? v + '$' : som(v)) + (p.price_from ? ' dan' : '');
}

// items: [{ id, qty }]. So'm va dollar hech qachon qo'shilmaydi.
export function totals(items, products, deliveryPrice = 0) {
  const t = { uzs: 0, usd: 0, delivery: deliveryPrice, approx: false, count: 0 };
  for (const { id, qty } of items) {
    const p = products.find((x) => x.id === id);
    if (!p || p.price == null) continue;
    if (p.currency === 'USD') t.usd += p.price * qty;
    else t.uzs += p.price * qty;
    if (p.price_from || p.price_estimated) t.approx = true;
    t.count += qty;
  }
  t.uzs += deliveryPrice;
  return t;
}

export function totalText(t) {
  const parts = [];
  if (t.uzs) parts.push(som(t.uzs));
  if (t.usd) parts.push(t.usd + '$');
  return parts.join(' + ') || som(0);
}
