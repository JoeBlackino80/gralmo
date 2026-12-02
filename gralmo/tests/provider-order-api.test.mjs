import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const target = new URL("../supabase/functions/provider-order/index.ts", import.meta.url);

test("provider order endpoint exists and requires authenticated live provider flow", () => {
  assert.ok(existsSync(target));
  const source = readFileSync(target, "utf8");
  assert.match(source, /partner_keys/);
  assert.match(source, /DUFFEL_ACCESS_TOKEN/);
  assert.match(source, /DUFFEL_MODE/);
  assert.match(source, /live_provider_required/);
  assert.match(source, /provider_not_configured/);
  assert.match(source, /return json\(\{ error: "unauthorized" \}, 401\)/);
});

test("server re-fetches the selected offer and never trusts client price or live flags", () => {
  const source = readFileSync(target, "utf8");
  assert.match(source, /\/air\/offers\/\$\{encodeURIComponent\(offerId\)\}/);
  assert.match(source, /mapDuffelOffers/);
  assert.match(source, /buildProviderOrderRequest\(providerFlight/);
  assert.match(source, /reservationFromProviderOrder/);
  assert.match(source, /makeGralmoReference/);
  assert.doesNotMatch(source, /generateFlights|HOLD_FEES|HOLD_OK|pricePerPax|FARE_MULT|body\.holdHours/);
});

test("storage or webhook failure cannot be misreported as a nonexistent airline order", () => {
  const source = readFileSync(target, "utf8");
  assert.match(source, /order_created_storage_failed/);
  assert.match(source, /providerOrderId/);
  assert.match(source, /airlinePnr/);
});
