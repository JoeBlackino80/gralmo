import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "esbuild";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

async function loadTs(relativePath) {
  const result = await build({
    entryPoints: [path.join(ROOT, relativePath)],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    define: { "import.meta.env.DEV": "false" },
    logLevel: "silent",
  });
  const source = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
}

const flight = {
  id: "HND-AMS-2026-12-17-QK9K35",
  flightNo: "EK786",
  from: { code: "HND", city: "Tokyo", name: "Haneda", countryCode: "JP", lat: 35.55, lon: 139.78 },
  to: { code: "AMS", city: "Amsterdam", name: "Schiphol", countryCode: "NL", lat: 52.31, lon: 4.76 },
  date: "2026-12-17",
  departMinutes: 575,
  durationMinutes: 1010,
  aircraft: "Boeing 777-300ER",
  stops: 0,
  priceLight: 828,
  priceStandard: 1010,
  priceFlex: 1225,
};

const legacyRow = {
  code: "QK9K35",
  last_name: "ARORA",
  snapshot: flight,
  fare: "light",
  pax: 2,
  total: 1686,
  hold_hours: 504,
  hold_until: "2026-12-15T16:32:25.000Z",
  status: "active",
  paid: false,
  created_at: "2026-11-24T16:32:25.000Z",
};

test("public lookup adapts a legacy partner flight snapshot into a reservation", async () => {
  const api = await loadTs("src/lib/api.ts");
  assert.equal(typeof api.reservationFromRow, "function");
  const restored = api.reservationFromRow(legacyRow);
  assert.equal(restored.code, "QK9K35");
  assert.equal(restored.flightId, flight.id);
  assert.equal(restored.snapshot.flightNo, "EK786");
  assert.equal(restored.passengers[0].lastName, "ARORA");
  assert.equal(restored.holdHours, 504);
  assert.equal(restored.holdUntil, Date.parse(legacyRow.hold_until));
  assert.equal(restored.total, 1686);
  assert.equal(restored.status, "active");
});

test("public lookup preserves a complete reservation snapshot", async () => {
  const api = await loadTs("src/lib/api.ts");
  assert.equal(typeof api.reservationFromRow, "function");
  const reservation = {
    code: "QK9K35",
    flightId: flight.id,
    snapshot: flight,
    fare: "light",
    passengers: [
      { firstName: "Karan", lastName: "Arora", email: "karan@example.org", phone: "" },
      { firstName: "Mehak", lastName: "Sharma", email: "", phone: "" },
    ],
    holdHours: 504,
    holdFee: 30,
    total: 1686,
    paid: false,
    createdAt: Date.parse(legacyRow.created_at),
    holdUntil: Date.parse(legacyRow.hold_until),
    status: "active",
  };
  assert.deepEqual(api.reservationFromRow({ ...legacyRow, snapshot: reservation }), reservation);
});

test("local reservation search ignores malformed historical entries", async () => {
  const booking = await loadTs("src/lib/booking.ts");
  const previous = globalThis.localStorage;
  const values = new Map([
    ["gralmo-air-reservations", JSON.stringify([{ id: "flight-without-pnr" }])],
  ]);
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
  try {
    assert.doesNotThrow(() => booking.findReservation("QK9K35"));
    assert.equal(booking.findReservation("QK9K35"), undefined);
  } finally {
    if (previous === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previous;
  }
});

test("legacy partner-book no longer creates local fictional holds", () => {
  const source = readFileSync(path.join(ROOT, "supabase/functions/partner-book/index.ts"), "utf8");
  assert.match(source, /provider_offer_required/);
  assert.doesNotMatch(source, /generateFlights|makePnr|HOLD_FEES|HOLD_OK|FARE_MULT|pricePerPax/);
  assert.doesNotMatch(source, /const snapshot\s*=\s*\{\s*code:|db\("reservations",\s*\{\s*method:\s*"POST"/);
});

test("partner verification exposes internal record type, verified flight and passengers", () => {
  const source = readFileSync(path.join(ROOT, "supabase/functions/partner-book/index.ts"), "utf8");
  assert.match(source, /recordType: stored\.recordType \?\? row\.record_type \?\? null/);
  assert.match(source, /flight: verifiedFlight/);
  assert.match(source, /passengers: verifiedPassengers/);
  assert.match(source, /provider_cancellation_required/);
});
