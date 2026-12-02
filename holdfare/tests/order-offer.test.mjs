import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const js = readFileSync("public/order.js", "utf8");
const view = readFileSync("views/order.ejs", "utf8");
const server = readFileSync("server.js", "utf8");

test("selected offer id survives the public order form and pax reaches search", () => {
  assert.match(js, /form\.sourceOfferId\.value = f\.sourceOfferId/);
  assert.match(js, /pax=\$\{Math\.max\(1, paxCount\(\)\)\}/);
  assert.match(view, /name="sourceOfferId"/);
  assert.match(server, /sourceOfferId/);
  assert.match(server, /searchFlights\(\s*String\(from\)\.toUpperCase\(\), String\(to\)\.toUpperCase\(\), String\(date\), pax/);
});
