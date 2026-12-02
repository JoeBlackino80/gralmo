// ─── holdfare.com – Stripe (platby na Pharmavita Bohemia s.r.o.) ─────────────
// Kľúče len z .env. Webhook sa overuje PODPISOM (nie len heslom v tele).

import Stripe from "stripe";

let client = null;

export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!client) client = new Stripe(key, { apiVersion: "2025-09-30.clover" });
  return client;
}

/** Overenie Stripe webhook podpisu – raw body, nie parsed JSON. */
export function verifyStripeWebhook(rawBody, signatureHeader) {
  const wh = process.env.STRIPE_WEBHOOK_SECRET;
  const s = stripe();
  if (!wh || !s) return { ok: false, error: "stripe_not_configured" };
  try {
    const event = s.webhooks.constructEvent(rawBody, signatureHeader, wh);
    return { ok: true, event };
  } catch (e) {
    return { ok: false, error: String(e.message ?? e) };
  }
}

/** Vytvorí Checkout Session. `items` = pole {amountCents, name, description?}
 *  (kombinovaná objednávka letenka+hotel); ak chýba, použije sa amountCents+planName. */
export async function createCheckoutSession({ orderId, items, amountCents, lang, planName, successPath, cancelPath }) {
  const s = stripe();
  if (!s) throw new Error("stripe_not_configured");
  const base = process.env.PUBLIC_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;
  const list = (items && items.length)
    ? items
    : [{ amountCents, name: `HoldFare reservation hold – ${planName}` }];
  return s.checkout.sessions.create({
    mode: "payment",
    line_items: list.map((it) => ({
      quantity: 1,
      price_data: {
        currency: "eur",
        unit_amount: it.amountCents,
        product_data: {
          name: it.name,
          description: it.description ?? "Airline or hotel reservation hold for visa / proof of onward travel. Not a ticket.",
          tax_code: "txcd_10000000", // povinné pre Managed Payments
        },
      },
    })),
    success_url: `${base}${successPath ?? `/${lang}/order/done`}?id=${orderId}&session={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}${cancelPath ?? `/${lang}/order?cancelled=1`}`,
    client_reference_id: orderId,
    metadata: { orderId, lang },
    payment_intent_data: { metadata: { orderId } },
    automatic_tax: { enabled: false },
    // Účet má Managed Payments; pre paušálnu cenu bez dane ho vypneme pre tento
    // request (inak Stripe odmietne automatic_tax[enabled]=false).
    managed_payments: { enabled: false },
  });
}

/** Automatický refund. amountCents = len čiastočný refund (hotel v balíku). */
export async function refundPayment(paymentIntentId, amountCents = null) {
  const s = stripe();
  if (!s) return { ok: false, error: "stripe_not_configured" };
  try {
    const params = { payment_intent: paymentIntentId };
    if (amountCents) params.amount = amountCents;
    const r = await s.refunds.create(params);
    return { ok: true, refund: r.id };
  } catch (e) {
    return { ok: false, error: String(e.message ?? e) };
  }
}
