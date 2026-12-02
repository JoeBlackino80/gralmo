import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const pdf = readFileSync("lib/pdf.js", "utf8");
const server = readFileSync("server.js", "utf8");

test("PDF QR uses the verification URL and both HTTP methods share the resolver", () => {
  assert.match(pdf, /const qrText = qrPayload\(\{ \.\.\.leg, lastName: leg\.lastName \|\| leadLast \}\)/);
  assert.match(pdf, /QRCode\.toBuffer\(qrText,/);
  assert.doesNotMatch(pdf, /"M1"\s*\+/);
  assert.match(server, /app\.get\("\/:lang\/verify", \(req, res, next\) => verifyPage\(req, res, next, req\.query\)\)/);
  assert.match(server, /app\.post\("\/:lang\/verify", \(req, res, next\) => verifyPage\(req, res, next, req\.body\)\)/);
  assert.match(server, /resolveVerification\(form\.pnr, form\.lastName\)/);
});
