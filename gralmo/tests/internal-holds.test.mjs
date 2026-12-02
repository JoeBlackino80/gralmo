import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";

async function load() {
  const result = await build({
    entryPoints: ["supabase/functions/_shared/internal-holds.ts"],
    bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent",
  });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
}

const input = {
  sourceOfferId: "off_live123",
  externalOrderId: "hf_0123456789abcdef01",
  holdHours: 72,
  passengers: [{ firstName: "Test", lastName: "Passenger", email: "p@example.com", phone: "+400000000", nationality: "SK" }],
};
const flight = {
  id: "off_live123", sourceOfferId: "off_live123", flightNo: "U22305", airline: "easyJet",
  from: { code: "LTN", city: "London", name: "Luton" }, to: { code: "MAD", city: "Madrid", name: "Madrid" },
  date: "2026-12-23", departAt: "2026-12-23T10:05:00", arriveAt: "2026-12-23T13:30:00",
  departMinutes: 605, durationMinutes: 145, aircraft: "", stops: 0,
  priceLight: 113.19, priceStandard: 113.19, priceFlex: 113.19,
  currency: "EUR", live: true, bookable: true,
};

test("accepts only 72, 168 and 504 hours and normalizes passengers", async () => {
  const m = await load();
  for (const holdHours of [72, 168, 504]) assert.equal(m.parseInternalHoldInput({ ...input, holdHours }).holdHours, holdHours);
  for (const holdHours of [48, 120, 240, 0, 73]) assert.throws(() => m.parseInternalHoldInput({ ...input, holdHours }), /invalid_hold_hours/);
  assert.throws(() => m.parseInternalHoldInput({ ...input, externalOrderId: "other" }), /invalid_external_order/);
  assert.throws(() => m.parseInternalHoldInput({ ...input, passengers: [] }), /passengers_required/);
});

test("hash is deterministic and changes with meaningful input", async () => {
  const m = await load();
  assert.equal(await m.hashInternalHoldRequest(input), await m.hashInternalHoldRequest(structuredClone(input)));
  assert.notEqual(await m.hashInternalHoldRequest(input), await m.hashInternalHoldRequest({ ...input, holdHours: 168 }));
});

test("snapshot preserves verified flight and all passengers without provider order fields", async () => {
  const m = await load();
  const createdAt = Date.parse("2026-11-30T12:00:00.000Z");
  const snapshot = m.makeInternalHoldSnapshot({ input, flight, reference: "GRLABCDE", createdAt });
  assert.equal(snapshot.holdUntil, createdAt + 72 * 3600000);
  assert.equal(snapshot.total, 113.19);
  assert.deepEqual(snapshot.passengers, input.passengers);
  assert.equal("airlinePnr" in snapshot, false);
  assert.equal("providerOrderId" in snapshot, false);
  assert.equal("providerLive" in snapshot, false);
  const out = m.internalHoldResponse(snapshot);
  assert.equal(out.pnr, "GRLABCDE");
  assert.equal(out.holdUntil, "2026-12-03T12:00:00.000Z");
  assert.equal(out.flight.flightNo, "U22305");
});
