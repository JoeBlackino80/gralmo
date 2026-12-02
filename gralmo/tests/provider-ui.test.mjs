import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("search loads provider offers asynchronously instead of generating a fictional schedule", () => {
  const page = read("src/views/SearchPage.tsx");
  assert.match(page, /searchFlights\(/);
  assert.match(page, /useEffect\(/);
  assert.match(page, /sourceCheckedAt/);
  assert.doesNotMatch(page, /generateFlights|farePrice|priceStandard|priceFlex|noteStandard|noteFlex/);
});

test("the same search can be retried after a provider error", () => {
  const page = read("src/views/SearchPage.tsx");
  assert.match(page, /requestVersion/);
  assert.match(page, /onSearch=\{retrySearch\}/);
  assert.match(page, /\[from, to, date, pax, enabled, requestVersion\]/);
});

test("selected provider offer survives navigation without being regenerated", () => {
  const app = read("src/App.tsx");
  assert.match(app, /flight:\s*Flight/);
  assert.doesNotMatch(app, /generateFlights/);
});

test("status page shows sourced schedule data without invented live status, gates or delays", () => {
  const page = read("src/views/StatusPage.tsx");
  assert.match(page, /searchFlights\(/);
  assert.match(page, /sourceCheckedAt/);
  assert.doesNotMatch(page, /generateFlights|delayFor|gateFor|statusFor|hashString|stDelayed|stBoarding/);
});

test("booking uses provider orders and verification QR, never local reservations or fixed hold choices", () => {
  const page = read("src/views/BookingPage.tsx");
  assert.match(page, /createProviderHold\(/);
  assert.match(page, /verificationUrl\(/);
  assert.match(page, /airlinePnr/);
  assert.doesNotMatch(page, /HOLD_OPTIONS|HoldHours|createReservation|qrPayload|holdOpt48|holdOpt120|holdOpt240/);
});

test("manage page uses verification QR and does not invent check-in, seats or gates", () => {
  const page = read("src/views/ManagePage.tsx");
  assert.match(page, /verificationUrl\(/);
  assert.match(page, /airlinePnr/);
  assert.doesNotMatch(page, /qrPayload|doCheckin|checkinWindow|checkinInfo|seatFor|gateFor|CheckinBlock/);
});

test("Duffel credentials and offer creation stay in the server function", () => {
  const target = new URL("../supabase/functions/flight-search/index.ts", import.meta.url);
  assert.ok(existsSync(target), "flight-search Edge Function must exist");
  const fn = readFileSync(target, "utf8");
  assert.match(fn, /DUFFEL_ACCESS_TOKEN/);
  assert.match(fn, /Duffel-Version/);
  assert.match(fn, /provider_not_configured/);
  assert.match(fn, /return_offers=true/);
  assert.match(fn, /Access-Control-Allow-Headers[^\n]*prefer/);
  assert.match(fn, /buildOfferRequest/);
  assert.match(fn, /mapDuffelOffers/);
  const frontend = [
    "src/App.tsx",
    "src/views/SearchPage.tsx",
    "src/lib/api.ts",
  ].map(read).join("\n");
  assert.doesNotMatch(frontend, /DUFFEL_ACCESS_TOKEN/);
});

test("provider money formatting uses the actual currency instead of assuming EUR", () => {
  const i18n = read("src/i18n.tsx");
  assert.match(i18n, /fmtMoney:\s*\(n:\s*number,\s*currency\?:\s*string\)/);
  assert.match(i18n, /currency:\s*currency\s*\|\|\s*"EUR"/);
});

test("partial provider success preserves recovery identifiers and never claims no order exists", () => {
  const api = read("src/lib/api.ts");
  const booking = read("src/views/BookingPage.tsx");
  const copy = read("src/i18n/provider.ts");
  assert.match(api, /details:\s*Record<string, unknown>/);
  assert.match(api, /response\.status,\s*payload/);
  assert.match(booking, /order_created_storage_failed/);
  assert.match(booking, /order_created_mapping_failed/);
  assert.match(booking, /copy\.partialFailure/);
  assert.match(booking, /copy\.partialReference/);
  assert.match(copy, /partialFailure:/);
  assert.match(copy, /partialReference:/);
});
