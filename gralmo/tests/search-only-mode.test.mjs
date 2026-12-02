import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "esbuild";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const gatePath = path.join(ROOT, "supabase/functions/_shared/booking-gate.ts");
const read = (relativePath) => readFileSync(path.join(ROOT, relativePath), "utf8");
const makeEnv = (values = {}) => ({ get: (key) => values[key] });
const cors = { "Access-Control-Allow-Origin": "*" };

async function loadGate() {
  const result = await build({
    entryPoints: [gatePath],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    logLevel: "silent",
  });
  const source = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
}

test("search-only server gate denies order creation by default", async () => {
  assert.ok(existsSync(gatePath), "shared server booking gate must exist");
  const { bookingGateResponse } = await loadGate();
  const response = bookingGateResponse(makeEnv(), cors);
  assert.ok(response instanceof Response);
  assert.equal(response.status, 403);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), "*");
  assert.deepEqual(await response.json(), { error: "booking_unavailable", searchOnly: true });
});

test("opening orders requires two explicit server opt-ins", async () => {
  assert.ok(existsSync(gatePath), "shared server booking gate must exist");
  const { bookingGateResponse } = await loadGate();
  for (const env of [
    makeEnv({ BOOKING_OPEN: "true" }),
    makeEnv({ SEARCH_ONLY_MODE: "false" }),
  ]) {
    const response = bookingGateResponse(env, cors);
    assert.equal(response?.status, 403);
  }
  assert.equal(
    bookingGateResponse(makeEnv({ BOOKING_OPEN: "true", SEARCH_ONLY_MODE: "false" }), cors),
    null,
  );
});

test("provider-order rejects orders before database, offer or order API access", () => {
  const source = read("supabase/functions/provider-order/index.ts");
  const gate = source.indexOf("bookingGateResponse(Deno.env");
  assert.ok(gate > 0, "provider-order must call the shared booking gate");
  assert.ok(gate < source.indexOf('Deno.env.get("SUPABASE_URL")'));
  assert.ok(gate < source.indexOf("https://api.duffel.com/air/offers/"));
  assert.ok(gate < source.indexOf("https://api.duffel.com/air/orders"));
});

test("partner-book preserves cancellation but blocks every other POST", () => {
  const source = read("supabase/functions/partner-book/index.ts");
  const cancel = source.indexOf('body.action === "cancel"');
  const gate = source.indexOf("bookingGateResponse(Deno.env", cancel);
  assert.ok(cancel > 0 && gate > cancel, "booking gate must follow the cancellation branch");
  assert.ok(gate < source.indexOf('error: "provider_offer_required"'));
});

test("partner-hotels preserves cancellation but blocks new hold creation", () => {
  const source = read("supabase/functions/partner-hotels/index.ts");
  const cancel = source.indexOf('body.action === "cancel"');
  const gate = source.indexOf("bookingGateResponse(Deno.env", cancel);
  const insert = source.indexOf("const ins = await db(");
  assert.ok(cancel > 0 && gate > cancel, "hotel gate must follow the cancellation branch");
  assert.ok(gate < insert, "hotel gate must run before any hold insertion");
});

test("live flight search remains available and contains no order API call", () => {
  const source = read("supabase/functions/flight-search/index.ts");
  assert.match(source, /DUFFEL_MODE/);
  assert.match(source, /\/air\/offer_requests/);
  assert.doesNotMatch(source, /bookingGateResponse|\/air\/orders/);
});

test("partner-book re-fetches exact offers without creating provider orders", () => {
  const source = read("supabase/functions/partner-book/index.ts");
  assert.match(source, /\/air\/offer_requests/);
  assert.match(source, /\/air\/offers\//);
  assert.match(source, /req\.method === "GET"/);
  assert.match(source, /offerId/);
  assert.doesNotMatch(source, /\/air\/orders/);
});

test("internal hold endpoint contains no order API and no booking gate bypass for provider orders", () => {
  const source = read("supabase/functions/partner-holds/handler.ts");
  assert.match(source, /\/air\/offers\/\$\{encodeURIComponent\(input\.sourceOfferId\)\}/);
  assert.doesNotMatch(source, /\/air\/orders|buildProviderOrderRequest|reservationFromProviderOrder/);
  assert.match(source, /record_type: "internal_hold"/);
  assert.doesNotMatch(source, /providerOrderId:\s|providerLive:\s*true|airlinePnr:\s/);
});
