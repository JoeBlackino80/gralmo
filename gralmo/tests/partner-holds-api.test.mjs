import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";

async function load() {
  const r = await build({ entryPoints: ["supabase/functions/partner-holds/handler.ts"], bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent" });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString("base64")}`);
}
const body = { sourceOfferId: "off_live123", externalOrderId: "hf_0123456789abcdef01", holdHours: 72,
  passengers: [{ firstName: "Test", lastName: "Passenger", email: "p@example.com", phone: "", nationality: "SK" }] };
const offer = { id: "off_live123", total_amount: "113.19", total_currency: "EUR", expires_at: "2026-12-01T12:00:00.000Z",
  payment_requirements: { requires_instant_payment: true }, passengers: [{ id: "pas_1", type: "adult" }],
  slices: [{ duration: "PT2H25M", segments: [{ departing_at: "2026-12-23T10:05:00", arriving_at: "2026-12-23T13:30:00",
    origin: { iata_code: "LTN", city_name: "London" }, destination: { iata_code: "MAD", city_name: "Madrid" },
    operating_carrier: { iata_code: "U2", name: "easyJet" }, marketing_carrier: { iata_code: "U2", name: "easyJet" },
    marketing_carrier_flight_number: "2305", aircraft: null }] }] };
const env = { get: (k) => ({ SUPABASE_URL: "https://staging.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service", DUFFEL_ACCESS_TOKEN: "token", DUFFEL_MODE: "live" })[k] };
const request = () => new Request("https://staging.supabase.co/functions/v1/partner-holds", { method: "POST",
  headers: { Authorization: "Bearer partner", "Content-Type": "application/json" }, body: JSON.stringify(body) });

function network(rows = []) {
  const calls = [];
  const fetchFn = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method ?? "GET" });
    if (String(url).includes("/air/orders")) throw new Error("forbidden_order_attempt");
    if (String(url).includes("partner_keys")) return Response.json({ partner: "holdfare" });
    if (String(url).includes("/air/offers/")) return Response.json({ data: offer });
    if (String(url).endsWith("/reservations") && init.method === "POST") { rows.push(JSON.parse(init.body)); return new Response(null, { status: 201 }); }
    if (String(url).includes("external_order_id")) return new Response(null, { status: 200 });
    throw new Error(`unexpected_request:${url}`);
  };
  return { calls, fetchFn };
}

test("requires a partner key before provider access", async () => {
  const { handlePartnerHold } = await load();
  const { calls, fetchFn } = network();
  const req = request(); req.headers.delete("Authorization");
  const res = await handlePartnerHold(req, { env, fetchFn, now: () => Date.parse("2026-11-30T12:00:00Z"), reference: () => "GRLABCDE" });
  assert.equal(res.status, 401); assert.equal(calls.filter((c) => c.url.includes("/air/")).length, 0);
});

test("re-fetches exactly the selected offer and stores the verified snapshot", async () => {
  const { handlePartnerHold } = await load();
  const rows = []; const { calls, fetchFn } = network(rows);
  const res = await handlePartnerHold(request(), { env, fetchFn, now: () => Date.parse("2026-11-30T12:00:00Z"), reference: () => "GRLABCDE" });
  assert.equal(res.status, 200);
  assert.ok(calls.some((c) => c.method === "GET" && c.url.endsWith("/air/offers/off_live123")));
  assert.equal(calls.some((c) => c.url.includes("/air/orders")), false);
  const out = await res.json(); assert.equal(out.flight.flightNo, "U22305"); assert.equal(out.pax, 1);
  assert.equal(rows[0].record_type, "internal_hold"); assert.equal("providerOrderId" in rows[0].snapshot, false);
});

test("same order returns the original hold without another offer request", async () => {
  const { handlePartnerHold } = await load();
  const stored = { request_hash: "same", snapshot: { code: "GRLABCDE", recordType: "internal_hold", status: "active", holdHours: 72,
    holdUntil: Date.parse("2026-12-03T12:00:00Z"), total: 113.19, currency: "EUR", passengers: body.passengers, snapshot: { id: "off_live123" } } };
  const fetchFn = async (url) => {
    if (String(url).includes("/air/orders")) throw new Error("forbidden_order_attempt");
    if (String(url).includes("partner_keys")) return Response.json({ partner: "holdfare" });
    if (String(url).includes("external_order_id")) return Response.json(stored);
    throw new Error("provider_must_not_be_called");
  };
  const realHash = await (await import("./internal-holds.test-helpers.mjs")).hash(body);
  stored.request_hash = realHash;
  const res = await handlePartnerHold(request(), { env, fetchFn, now: () => Date.parse("2026-11-30T12:00:00Z"), reference: () => "GRLABCDE" });
  assert.equal(res.status, 200); assert.equal((await res.json()).pnr, "GRLABCDE");
});

test("same order id with changed content returns 409", async () => {
  const { handlePartnerHold } = await load();
  const fetchFn = async (url) => String(url).includes("partner_keys") ? Response.json({ partner: "holdfare" }) : Response.json({ request_hash: "different", snapshot: {} });
  const res = await handlePartnerHold(request(), { env, fetchFn, now: () => 0, reference: () => "GRLABCDE" });
  assert.equal(res.status, 409); assert.deepEqual(await res.json(), { error: "idempotency_conflict" });
});

test("duplicate GRL reference is retried with a bounded fresh reference", async () => {
  const { handlePartnerHold } = await load();
  let inserts = 0; let referenceIndex = 0;
  const references = ["GRLSAME1", "GRLSAME1", "GRLNEW22"];
  const fetchFn = async (url, init = {}) => {
    if (String(url).includes("/air/orders")) throw new Error("forbidden_order_attempt");
    if (String(url).includes("partner_keys")) return Response.json({ partner: "holdfare" });
    if (String(url).includes("external_order_id")) return new Response(null, { status: 406 });
    if (String(url).includes("/air/offers/")) return Response.json({ data: offer });
    if (String(url).endsWith("/reservations") && init.method === "POST") {
      inserts += 1;
      return inserts < 3 ? Response.json({ code: "23505" }, { status: 409 }) : new Response(null, { status: 201 });
    }
    throw new Error(`unexpected_request:${url}`);
  };
  const res = await handlePartnerHold(request(), { env, fetchFn, now: () => Date.parse("2026-11-30T12:00:00Z"), reference: () => references[referenceIndex++] });
  assert.equal(res.status, 200); assert.equal(inserts, 3); assert.equal(referenceIndex, 3);
  assert.equal((await res.json()).pnr, "GRLNEW22");
});
