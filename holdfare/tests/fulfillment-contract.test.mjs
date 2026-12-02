import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const server = readFileSync("server.js", "utf8");
const partner = readFileSync("lib/partner-api.js", "utf8");
const publicFlow = server.slice(server.indexOf("async function fulfillOrder"), server.indexOf("async function fulfillHotelOrder"));
const partnerFlow = partner.slice(partner.indexOf("async function fulfillPartner"), partner.indexOf('router.get("/holds/:pnr"'));

test("public and B2B fulfillment use offer id, order id, all passengers and verified view", () => {
  assert.match(publicFlow, /sourceOfferId: p\.sourceOfferId/);
  assert.match(publicFlow, /externalOrderId: orderId/);
  assert.match(publicFlow, /const passengers = passengersFromOrder\(p\)/);
  assert.match(publicFlow, /passengers,\n\s*\}\), 3\)/);
  assert.match(publicFlow, /makeHoldView\(hold, order, p\)/);
  assert.match(publicFlow, /saveOrderHoldSnapshot\(orderId, hold\)/);

  assert.match(partnerFlow, /sourceOfferId: p\.sourceOfferId/);
  assert.match(partnerFlow, /externalOrderId: order\.id/);
  assert.match(partnerFlow, /^async function fulfillPartner\(order, partner, passengers\)/);
  assert.match(partnerFlow, /passengers,\n\s*\}\)/);
  assert.match(partnerFlow, /makeHoldView\(hold, order, p\)/);
  assert.match(partnerFlow, /saveOrderHoldSnapshot\(order\.id, hold\)/);
});
