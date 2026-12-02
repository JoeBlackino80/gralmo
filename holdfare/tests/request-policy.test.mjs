import assert from "node:assert/strict";
import { test } from "node:test";
import express from "express";
import { once } from "node:events";
import {
  configureTrustProxy,
  isValidSearchDate,
  areValidHotelDates,
  sendSearchFailure,
  safeUpstreamStatus,
} from "../lib/request-policy.js";

function responseRecorder() {
  return {
    statusCode: null,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test("search dates are real and not in the past", () => {
  assert.equal(isValidSearchDate("2026-12-01", "2026-12-01"), true);
  assert.equal(isValidSearchDate("2026-11-30", "2026-12-01"), false);
  assert.equal(isValidSearchDate("2026-02-30", "2026-01-01"), false);
  assert.equal(isValidSearchDate("0020-02-20", "2026-01-01"), false);
  assert.equal(isValidSearchDate("2026-2-03", "2026-01-01"), false);
});

test("hotel dates are valid and strictly ordered", () => {
  assert.equal(areValidHotelDates("2026-12-10", "2026-12-12", "2026-12-01"), true);
  assert.equal(areValidHotelDates("2026-12-10", "2026-12-10", "2026-12-01"), false);
  assert.equal(areValidHotelDates("2026-12-12", "2026-12-10", "2026-12-01"), false);
  assert.equal(areValidHotelDates("2026-11-10", "2026-12-10", "2026-12-01"), false);
});

test("upstream 404 becomes the existing empty search result", () => {
  for (const key of ["flights", "hotels"]) {
    const res = responseRecorder();
    sendSearchFailure(res, { status: 404, detail: "internal" }, key);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { [key]: [] });
  }
});

test("real upstream failures stay 502 without internal details", () => {
  for (const error of [{ status: 500, detail: "secret" }, new Error("timeout"), null]) {
    const res = responseRecorder();
    sendSearchFailure(res, error, "flights");
    assert.equal(res.statusCode, 502);
    assert.deepEqual(res.body, { error: "upstream" });
  }
});

test("only numeric upstream status is exposed to funnel diagnostics", () => {
  assert.equal(safeUpstreamStatus({ status: 404 }), 404);
  assert.equal(safeUpstreamStatus({ status: 503 }), 503);
  assert.equal(safeUpstreamStatus({ status: "404" }), null);
  assert.equal(safeUpstreamStatus(new Error("private detail")), null);
});

test("one trusted hop separates forwarded clients and keeps direct socket identity", async () => {
  const app = express();
  configureTrustProxy(app);
  const seen = [];
  app.get("/ip", (req, res) => { seen.push(req.ip); res.json({ ok: true }); });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const { port } = server.address();
    for (const ip of ["198.51.100.10", "198.51.100.11"]) {
      const response = await fetch(`http://127.0.0.1:${port}/ip`, { headers: { "X-Forwarded-For": ip } });
      assert.equal(response.status, 200);
    }
    const direct = await fetch(`http://127.0.0.1:${port}/ip`);
    assert.equal(direct.status, 200);
    assert.deepEqual(seen, ["198.51.100.10", "198.51.100.11", "127.0.0.1"]);
  } finally {
    server.close();
    await once(server, "close");
  }
});

import { readFileSync } from "node:fs";

test("production server wires proxy, search failures and anonymous diagnostics", () => {
  const source = readFileSync("server.js", "utf8");
  assert.match(source, /configureTrustProxy\(app\);/);
  assert.equal((source.match(/sendSearchFailure\(res, e, "(?:flights|hotels)"\)/g) ?? []).length, 2);
  assert.match(source, /!isValidSearchDate\(date\)/);
  assert.match(source, /!areValidHotelDates\(checkin, checkout\)/);
  assert.doesNotMatch(source, /detail: e\.message/);
  for (const event of ["outbound_offer_unavailable", "package_hotel_unavailable", "return_offer_unavailable"]) {
    assert.match(source, new RegExp(`logFunnel\\("${event}", \\{ upstreamStatus: safeUpstreamStatus\\(`));
  }
});
