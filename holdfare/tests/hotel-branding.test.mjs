import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { hotelPdf } from "../lib/pdf-hotel.js";
import { hotelConfirmHtml } from "../lib/mail-html.js";

const stay = {
  code: "HTL123",
  hotelName: "Hotel Example",
  stars: 4,
  address: "Example Street 1",
  phone: "+971 000 0000",
  city: "Dubai",
  checkin: "2026-12-23",
  checkout: "2026-12-27",
  nights: 4,
  rooms: 1,
  guests: 1,
  guest: "Ahmad Salahat",
  verifyLastName: "Salahat",
  holdHours: 7,
  holdUntil: "2026-12-08T10:00:00.000Z",
  fee: 2,
};

test("hotel PDF QR and instructions use GRALMO verification", async () => {
  process.env.PUBLIC_URL = "https://holdfare.com";
  const pdf = await hotelPdf(stay);
  const text = execFileSync("pdftotext", ["-", "-"], { input: pdf, encoding: "utf8" });
  assert.match(text, /gralmo\.com\/verify/);
  assert.doesNotMatch(text, /holdfare\.com\/en\/verify/);
});

test("hotel HTML and plain text use GRALMO verification", () => {
  const html = hotelConfirmHtml({
    firstName: "Ahmad",
    lastName: "Salahat",
    code: stay.code,
    hotelName: stay.hotelName,
    hotelCity: stay.city,
    stars: stay.stars,
    checkin: stay.checkin,
    checkout: stay.checkout,
    rooms: 1,
    holdHours: 7,
    holdUntil: stay.holdUntil,
    amount: "2.00",
    fullAmount: null,
    pack: false,
    helpEmail: "help@holdfare.com",
  });
  assert.match(html, /https:\/\/gralmo\.com\/verify\/\?ref=HTL123&amp;lastName=Salahat/);
  assert.doesNotMatch(html, /holdfare\.com\/en\/verify/);

  const server = readFileSync(new URL("../server.js", import.meta.url), "utf8");
  const start = server.indexOf("      subject: `HoldFare: hotel hold");
  const output = server.slice(start, server.indexOf("      html: hotelConfirmHtml", start));
  assert.match(output, /buildVerificationUrl\(code, p\.lastName\)/);
  assert.doesNotMatch(output, /holdfare\.com\/\$\{p\.lang/);
});
