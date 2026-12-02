import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("search parameters and form support one-way and round-trip searches", () => {
  const form = read("src/components/SearchForm.tsx");
  assert.match(form, /trip\?: "one" \| "round"/);
  assert.match(form, /returnDate\?: string/);
  assert.match(form, /tr\.search\.oneWay/);
  assert.match(form, /tr\.search\.roundTrip/);
  assert.match(form, /tr\.search\.returnDate/);
  assert.match(form, /onSearch\(\{ from, to, date, pax, trip, returnDate \}\)/);
});

test("round-trip search rejects a missing or non-later return date", () => {
  const form = read("src/components/SearchForm.tsx");
  assert.match(form, /trip === "round" && \(!returnDate \|\| returnDate <= date\)/);
  assert.match(form, /tr\.search\.returnErr/);
});

test("results request the return route independently only for round trips", () => {
  const page = read("src/views/SearchPage.tsx");
  assert.match(page, /params\.trip === "round"/);
  assert.match(page, /from:\s*params\.to,\s*to:\s*params\.from,\s*date:\s*returnDate/);
  assert.doesNotMatch(page, /generateFlights/);
  assert.match(page, /tr\.res\.outbound/);
  assert.match(page, /tr\.res\.returnFlight/);
});

test("all seven languages include round-trip form and result labels", () => {
  const i18n = read("src/i18n.tsx");
  for (const key of ["oneWay", "roundTrip", "returnDate", "returnErr"]) {
    assert.equal(i18n.match(new RegExp(`\\b${key}:`, "g"))?.length, 7, key);
  }
  for (const key of ["outbound", "returnFlight"]) {
    assert.equal(i18n.match(new RegExp(`\\b${key}:`, "g"))?.length, 7, key);
  }
});

test("round-trip results do not reopen public booking", () => {
  const booking = read("src/lib/booking.ts");
  const page = read("src/views/SearchPage.tsx");
  assert.match(booking, /export const BOOKING_OPEN = false/);
  assert.match(page, /disabled=\{!BOOKING_OPEN \|\| !bookable\}/);
});

test("round-trip selections are explicitly disclosed as separate one-way orders", () => {
  const page = read("src/views/SearchPage.tsx");
  const copy = read("src/i18n/provider.ts");
  assert.match(page, /copy\.separateOrders/);
  assert.match(copy, /separateOrders:/);
});
