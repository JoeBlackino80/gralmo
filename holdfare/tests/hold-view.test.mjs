import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHoldView } from "../lib/hold-view.js";

const hold = {
  pnr: "GRLABCDE", holdHours: 168, holdUntil: "2026-12-07T12:00:00.000Z", total: 226.38, currency: "EUR",
  flight: { from: { code: "LTN", city: "London" }, to: { code: "MAD", city: "Madrid" }, date: "2026-12-23",
    flightNo: "U22305", airline: "easyJet", aircraft: "Airbus A320", departAt: "2026-12-23T10:05:00",
    durationMinutes: 145, stops: 0 },
  passengers: [{ firstName: "Karan", lastName: "Arora" }, { firstName: "Mehak", lastName: "Sharma" }],
};

test("view uses only response flight and all response passengers", () => {
  const view = makeHoldView(hold, { plan: "7d", amount_cents: 990 }, { flightNo: "FAKE1", flightAirline: "Fake Air", firstName: "Wrong" });
  assert.equal(view.flightNo, "U22305"); assert.equal(view.airline, "easyJet");
  assert.equal(view.time, "10:05"); assert.equal(view.duration, "2h 25m");
  assert.equal(view.name, "Karan Arora / Mehak Sharma"); assert.equal(view.lastName, "Arora");
  assert.equal(view.total, "226.38"); assert.equal(view.currency, "EUR");
});

test("legacy hold response falls back without inventing aircraft", () => {
  const view = makeHoldView({ ...hold, flight: { ...hold.flight, aircraft: "" } }, { plan: "7d" }, {});
  assert.equal(view.aircraft, "—");
});
