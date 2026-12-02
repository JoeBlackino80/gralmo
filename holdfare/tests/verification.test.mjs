import assert from "node:assert/strict";
import { test } from "node:test";
import { buildVerificationUrl } from "../lib/verification-link.js";
import { resolveVerification } from "../lib/verification.js";
import { qrPayload } from "../lib/pdf.js";

test("QR is a direct HTTPS verification URL with encoded lead last name", () => {
  const url = buildVerificationUrl("GRLABCDE", "Example Person");
  assert.equal(url, "https://gralmo.com/verify/?ref=GRLABCDE&lastName=Example%20Person");
  assert.equal(qrPayload({ pnr: "GRLABCDE", lastName: "Example Person" }), url);
});

test("GET and POST share flight-first hotel-fallback resolution", async () => {
  const calls = [];
  const client = {
    verifyPnr: async (pnr, lastName) => { calls.push(["flight", pnr, lastName]); throw new Error("not_found"); },
    verifyHotelHold: async (pnr, lastName) => { calls.push(["hotel", pnr, lastName]); return { code: pnr }; },
  };
  const out = await resolveVerification("H123", "Test", client);
  assert.equal(out.kind, "hotel"); assert.deepEqual(calls.map((c) => c[0]), ["flight", "hotel"]);
});
