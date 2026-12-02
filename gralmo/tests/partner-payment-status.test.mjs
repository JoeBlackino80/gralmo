import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "esbuild";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const read = (relativePath) => readFileSync(path.join(ROOT, relativePath), "utf8");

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
  id: "LTN-MAD-2026-12-23-TEST",
  flightNo: "GR123",
  from: { code: "LTN", city: "London", name: "Luton", countryCode: "GB", lat: 51.87, lon: -0.37 },
  to: { code: "MAD", city: "Madrid", name: "Barajas", countryCode: "ES", lat: 40.47, lon: -3.56 },
  date: "2026-12-23",
  departMinutes: 605,
  durationMinutes: 140,
  aircraft: "Airbus A320",
  stops: 0,
  priceLight: 100,
  priceStandard: 150,
  priceFlex: 200,
};

const completeSnapshot = {
  code: "7CLR86",
  flightId: flight.id,
  snapshot: flight,
  fare: "light",
  passengers: [{ firstName: "Ahmad", lastName: "Salahat", email: "", phone: "" }],
  holdHours: 504,
  holdFee: 49.9,
  total: 49.9,
  paid: false,
  createdAt: Date.parse("2026-11-30T18:53:00.000Z"),
  holdUntil: Date.parse("2026-12-21T18:53:00.000Z"),
  status: "active",
};

const row = {
  code: "7CLR86",
  last_name: "Salahat",
  snapshot: completeSnapshot,
  fare: "light",
  pax: 1,
  total: 49.9,
  hold_hours: 504,
  hold_until: "2026-12-21T18:53:00.000Z",
  status: "active",
  paid: true,
  created_at: "2026-11-30T18:53:00.000Z",
};

test("database payment status overrides a stale complete snapshot without losing passenger or flight data", async () => {
  const api = await loadTs("src/lib/api.ts");
  const restored = api.reservationFromRow(row);
  assert.equal(restored.paid, true);
  assert.equal(restored.passengers[0].firstName, "Ahmad");
  assert.equal(restored.snapshot.flightNo, "GR123");
  assert.equal(restored.snapshot.from.code, "LTN");
  assert.equal(restored.snapshot.to.code, "MAD");
});

test("paid partner holds show service-fee confirmation instead of bank transfer instructions", () => {
  const page = read("src/views/ManagePage.tsx");
  const copy = read("src/i18n/provider.ts");
  assert.match(page, /r\.paid\s*&&\s*!cancelled\s*&&\s*!expired[\s\S]*?copy\.partnerPaidTitle/);
  assert.match(page, /copy\.partnerPaidNote/);
  assert.match(copy, /partnerPaidTitle:/);
  assert.match(copy, /service fee has been paid/i);
  assert.match(copy, /No bank transfer to GRALMO is required/i);
});

test("only unpaid non-provider holds retain bank transfer instructions", () => {
  const page = read("src/views/ManagePage.tsx");
  assert.match(page, /!r\.providerLive\s*&&\s*!r\.paid\s*&&\s*!cancelled\s*&&\s*!expired[\s\S]*?<PaymentInfo/);
});

test("online manage lookup refreshes a locally cached reservation from the server", () => {
  const page = read("src/views/ManagePage.tsx");
  assert.match(page, /if \(backendEnabled\) \{\s*const row = await fetchReservation/);
  assert.doesNotMatch(page, /if \(!reservation && backendEnabled\)/);
});
