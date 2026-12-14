// Store checkout: the website sends the cart, this builds a Stripe Checkout page with the
// combined shipping rule and returns its address. Prices are set here, never by the browser.
//
// Secret needed: STRIPE_SECRET_KEY (a restricted key with "Checkout Sessions: Write").
// To change a price or shipping amount, edit CATALOGUE below and redeploy the worker.

// sku: [Stripe product, price in cents, delivery in cents]
export const CATALOGUE = {
  timer: ["prod_VmH3kM6aK4FXie", 12900, 800],
  harness: ["prod_VmH4pb7JIchIuB", 14900, 1500],
  "seat-mount": ["prod_VmH4udochCGR4X", 10900, 2500],
  "seat-sliders": ["prod_VmHhox10BnmTS0", 7900, 1500],
  "boss-kit": ["prod_VmH5APl8pqg6KJ", 9900, 1500],
  "sports-wheel": ["prod_VmdvlSWzFPnW7C", 13900, 1500],
  "rain-light": ["prod_VmHSmE587e1wAk", 7900, 800],
  "sticker-pack": ["prod_VmHrhEHz81lBBf", 2000, 0],
  "kill-switch": ["prod_Vmekbx0clg7jP4", 8900, 800],
};
const COLOURS = ["Blue", "Black", "Red"]; // harness
const SHIPPING_CAP = 3000; // delivery never more than $30 per order
const FREE_OVER = 20000; // free delivery when the order is $200 or more
const MAX_QTY = 10;

export function shippingFor(items) {
  let subtotal = 0;
  let delivery = 0;
  for (const it of items) {
    const [, price, ship] = CATALOGUE[it.sku];
    subtotal += price * it.qty;
    delivery += ship * it.qty;
  }
  return { subtotal, delivery: subtotal >= FREE_OVER ? 0 : Math.min(delivery, SHIPPING_CAP) };
}

export function cleanCart(input) {
  if (!Array.isArray(input) || !input.length || input.length > 20) return null;
  const items = [];
  for (const it of input) {
    if (!it || !CATALOGUE[it.sku]) return null;
    const qty = Math.floor(Number(it.qty));
    if (!(qty >= 1 && qty <= MAX_QTY)) return null;
    const colour = it.sku === "harness" ? it.colour : undefined;
    if (it.sku === "harness" && !COLOURS.includes(colour)) return null;
    items.push({ sku: it.sku, qty, colour });
  }
  return items;
}

export async function createCheckout(items, env, siteOrigin) {
  const { delivery } = shippingFor(items);
  const f = new URLSearchParams();
  f.set("mode", "payment");
  f.set("currency", "aud");
  f.set("success_url", `${siteOrigin}/?order=thanks#store`);
  f.set("cancel_url", `${siteOrigin}/#store`);
  f.set("phone_number_collection[enabled]", "true");
  f.set("shipping_address_collection[allowed_countries][0]", "AU");
  items.forEach((it, i) => {
    const [product, price] = CATALOGUE[it.sku];
    f.set(`line_items[${i}][quantity]`, String(it.qty));
    f.set(`line_items[${i}][price_data][currency]`, "aud");
    f.set(`line_items[${i}][price_data][product]`, product);
    f.set(`line_items[${i}][price_data][unit_amount]`, String(price));
  });
  const colours = items.filter((it) => it.colour).map((it) => `${it.qty} x ${it.colour}`);
  if (colours.length) {
    f.set("metadata[harness_colour]", colours.join(", "));
    f.set("payment_intent_data[metadata][harness_colour]", colours.join(", "));
    f.set("custom_text[submit][message]", `Harness colour: ${colours.join(", ")}`);
  }
  const options = [
    [delivery, delivery ? "Delivery within Australia" : "Free delivery within Australia"],
    [0, "Pick up from Genesis Motorsport, Gold Coast (we'll contact you to arrange a time)"],
  ];
  options.forEach(([amount, name], i) => {
    const p = `shipping_options[${i}][shipping_rate_data]`;
    f.set(`${p}[type]`, "fixed_amount");
    f.set(`${p}[display_name]`, name);
    f.set(`${p}[fixed_amount][amount]`, String(amount));
    f.set(`${p}[fixed_amount][currency]`, "aud");
  });

  const r = await fetch(`${env.STRIPE_API_BASE || "https://api.stripe.com"}/v1/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: f,
  });
  const j = await r.json();
  if (!r.ok || !j.url) throw new Error(`Stripe ${r.status}: ${j.error && j.error.message}`);
  return j.url;
}
