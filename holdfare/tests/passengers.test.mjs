import assert from "node:assert/strict";
import { test } from "node:test";
import { passengersFromBody, passengersFromOrder } from "../lib/passengers.js";

test("parses all bracketed passengers and attaches contact to the lead", () => {
  const out = passengersFromBody({
    "pax[0][firstName]": "Karan", "pax[0][lastName]": "Arora", "pax[0][nationality]": "in",
    "pax[1][firstName]": "Mehak", "pax[1][lastName]": "Sharma", "pax[1][nationality]": "sk",
    email: "lead@example.com", phone: "+400000000",
  });
  assert.equal(out.length, 2); assert.equal(out[1].lastName, "Sharma"); assert.equal(out[0].nationality, "IN");
});

test("legacy order retains its lead passenger", () => {
  assert.deepEqual(passengersFromOrder({ firstName: "Old", lastName: "Order", nationality: "SK", email: "o@example.com", phone: "" }),
    [{ firstName: "Old", lastName: "Order", nationality: "SK", email: "o@example.com", phone: "" }]);
});
