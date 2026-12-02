import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("public homepage does not render the B2B model or unsupported satisfaction claim", () => {
  const home = read("src/views/HomePage.tsx");
  assert.doesNotMatch(home, /<ModelSection\b/);
  assert.doesNotMatch(home, /98%/);
});

test("public FAQ does not advertise partner API credentials or hold durations", () => {
  const faq = read("src/i18n/faq.ts");
  assert.doesNotMatch(faq, /API.secret|secret.key|48, 120|48、120|48 أو 120/i);
  assert.doesNotMatch(faq, /partner registration|registro de partner|Partner-Registrierung|registo de parceiro|партнёрск|合作伙伴注册|تسجيل شريك/i);
});

test("footer does not render the ticket-sales waitlist", () => {
  const footer = read("src/components/Footer.tsx");
  assert.doesNotMatch(footer, /nlTitle|syncNotifyRequest|BellRing/);
});

test("partner access uses server verification instead of a bundled demo key", () => {
  const partners = read("src/views/PartnersPage.tsx");
  const api = read("src/lib/api.ts");
  assert.doesNotMatch(partners, /DEMO_PARTNER_KEY|GRALMO-PARTNER-2026/);
  assert.match(partners, /verifyPartnerKey/);
  assert.match(api, /export async function verifyPartnerKey/);
});

test("flight selection is disabled while closed and requires partner mode when open", () => {
  const app = read("src/App.tsx");
  const search = read("src/views/SearchPage.tsx");
  assert.match(app, /if \(!BOOKING_OPEN\) return;/);
  assert.match(app, /if \(!partnerMode\)[\s\S]*?goPartners\(\)/);
  assert.match(search, /disabled=\{!BOOKING_OPEN \|\| !bookable\}/);
});

test("public hero does not promise instant booking", () => {
  const i18n = read("src/i18n.tsx");
  assert.doesNotMatch(i18n, /Book your flight online in minutes|Reserve su vuelo online en minutos|Buchen Sie Ihren Flug online in Minuten|Reserve o seu voo online em minutos|几分钟内在线完成预订|احجز رحلتك عبر الإنترنت في دقائق/);
});

test("partner-book keeps partner search available but delegates real order creation", () => {
  const source = read("supabase/functions/partner-book/index.ts");
  assert.match(source, /return json\(\{ error: "unauthorized" \}, 401\)/);
  assert.match(source, /provider_offer_required/);
  assert.match(source, /DUFFEL_ACCESS_TOKEN/);
  assert.match(source, /buildOfferRequest/);
  assert.match(source, /mapDuffelOffers/);
  assert.doesNotMatch(source, /const BOOKING_OPEN\s*=/);
});

test("partner-hotels keeps cancellation available but blocks new holds in search-only mode", () => {
  const source = read("supabase/functions/partner-hotels/index.ts");
  assert.match(source, /bookingGateResponse\(Deno\.env/);
  assert.match(source, /return json\(\{ error: "unauthorized" \}, 401\)/);
  const cancel = source.indexOf('body.action === "cancel"');
  const gate = source.indexOf("bookingGateResponse(Deno.env", cancel);
  const insert = source.indexOf('const ins = await db(');
  assert.ok(cancel > 0, "existing cancellation handler must remain");
  assert.ok(gate > cancel, "server booking gate must follow cancellation");
  assert.ok(insert > gate, "partner hold insertion must remain behind the server gate");
});
