import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gralmoFlightNumber } from "../lib/gralmo-flight-number.js";
import { resolveVerification } from "../lib/verification.js";

test("flight verification adds the same deterministic GRALMO flight number", async () => {
  const result = await resolveVerification("7CLR86", "Salahat", {
    verifyPnr: async () => ({ pnr: "7CLR86", status: "active", from: "LTN", to: "MAD" }),
  });
  assert.equal(result.ok, true);
  assert.equal(result.kind, "flight");
  assert.equal(result.data.gralmoFlightNo, gralmoFlightNumber("7CLR86"));
});

test("legacy HoldFare result presents GRALMO and keeps direct GRALMO link", () => {
  const view = readFileSync(new URL("../views/verify.ejs", import.meta.url), "utf8");
  assert.match(view, /GRALMO Air/);
  assert.match(view, /d\.gralmoFlightNo/);
  assert.match(view, /https:\/\/gralmo\.com\/verify\/\?ref=/);
  assert.match(view, /form\.lastName/);
});
