import assert from "node:assert/strict";
import { test } from "node:test";
import { createHold, searchFlights } from "../lib/gralmo.js";

test("search forwards pax and hold posts only the internal-hold contract", async () => {
  const previous = globalThis.fetch;
  const calls = [];
  process.env.GRALMO_API_URL = "https://staging.test/partner-book";
  process.env.GRALMO_HOLDS_API_URL = "https://staging.test/partner-holds";
  process.env.GRALMO_PARTNER_KEY = "test-only";
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    if (String(url).includes("/air/orders")) throw new Error("forbidden_order_attempt");
    return Response.json(init.method === "POST" ? { pnr: "GRLABCDE" } : { flights: [] });
  };
  try {
    await searchFlights("LTN", "MAD", "2026-12-23", 2);
    await createHold({ sourceOfferId: "off_live123", externalOrderId: "hf_0123456789abcdef01", hours: 72, passengers: [{ firstName: "A", lastName: "B" }] });
    assert.match(calls[0].url, /pax=2/);
    assert.equal(calls[1].url, "https://staging.test/partner-holds");
    assert.deepEqual(Object.keys(JSON.parse(calls[1].init.body)).sort(), ["externalOrderId", "holdHours", "passengers", "sourceOfferId"]);
  } finally { globalThis.fetch = previous; }
});
