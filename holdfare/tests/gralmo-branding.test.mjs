import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gralmoFlightNumber } from "../lib/gralmo-flight-number.js";
import { buildVerificationUrl } from "../lib/verification-link.js";
import { itineraryPdf, qrPayload } from "../lib/pdf.js";
import { holdConfirmHtml } from "../lib/mail-html.js";

function expectedFlight(pnr, createdAt) {
  let hash = 0x811c9dc5;
  for (const char of String(pnr).trim().toUpperCase()) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const created = typeof createdAt === "number" ? createdAt : Date.parse(createdAt ?? "");
  const prefix = Number.isFinite(created) && created >= Date.parse("2026-12-04T00:00:00Z") ? "GRM" : "GR";
  return `${prefix}${1000 + ((hash >>> 0) % 9000)}`;
}

const flightReservation = {
  pnr: "7CLR86",
  from: "LTN",
  to: "MAD",
  fromCity: "London Luton",
  toCity: "Madrid",
  flightNo: "BV777",
  airline: "Blue Panorama Airlines",
  date: "2026-12-23",
  time: "10:05",
  duration: "2h 20m",
  aircraft: "Airbus A320",
  name: "Ahmad Salahat",
  lastName: "Salahat",
  holdHours: 72,
  holdUntil: "2026-12-04T10:00:00.000Z",
  total: 120,
  return: {
    pnr: "CFJ24N",
    from: "MAD",
    to: "LTN",
    fromCity: "Madrid",
    toCity: "London Luton",
    flightNo: "DL456",
    airline: "Delta Air Lines",
    date: "2027-01-02",
    time: "11:00",
    duration: "2h 25m",
    aircraft: "Airbus A320",
    holdHours: 72,
    holdUntil: "2026-12-04T10:00:00.000Z",
  },
};

test("GRALMO flight numbers are normalized, stable and four digits", () => {
  assert.equal(gralmoFlightNumber(" 7clr86 "), expectedFlight("7CLR86"));
  assert.equal(gralmoFlightNumber("7CLR86"), gralmoFlightNumber("7CLR86"));
  assert.match(gralmoFlightNumber("7CLR86"), /^GR[1-9][0-9]{3}$/);
  assert.notEqual(gralmoFlightNumber("7CLR86"), gralmoFlightNumber("CFJ24N"));
});

test("flight number prefix switches to GRM at the cutoff, digits stay identical", () => {
  const before = gralmoFlightNumber("7CLR86", "2026-12-01T10:00:00.000Z");
  const after = gralmoFlightNumber("7CLR86", "2026-12-05T10:00:00.000Z");
  assert.match(before, /^GR[1-9][0-9]{3}$/);
  assert.match(after, /^GRM[1-9][0-9]{3}$/);
  assert.equal(after.slice(3), before.slice(2), "digits must not change with the prefix");
  assert.equal(gralmoFlightNumber("7CLR86", Date.parse("2026-12-04T00:00:00Z")), after);
  assert.equal(gralmoFlightNumber("7CLR86", "2026-12-03T23:59:59Z"), before);
  assert.equal(gralmoFlightNumber("7CLR86"), before, "missing createdAt keeps legacy GR");
  assert.equal(gralmoFlightNumber("7CLR86", "not-a-date"), before);
});

test("new QR URLs use GRALMO ref and encoded surname", () => {
  process.env.PUBLIC_BASE_URL = "https://holdfare.com";
  assert.equal(
    buildVerificationUrl(" grlabcd ", "Example Person"),
    "https://gralmo.com/verify/?ref=GRLABCD&lastName=Example%20Person"
  );
  assert.equal(
    qrPayload({ pnr: "7CLR86", lastName: "Salahat" }),
    "https://gralmo.com/verify/?ref=7CLR86&lastName=Salahat"
  );
});

test("flight PDF shows GRALMO identity and derived outbound and return numbers", async () => {
  const pdf = await itineraryPdf(flightReservation);
  const text = execFileSync("pdftotext", ["-", "-"], { input: pdf, encoding: "utf8" });
  assert.match(text, /GRALMO Air/i);
  assert.ok(text.includes(expectedFlight("7CLR86")));
  assert.ok(text.includes(expectedFlight("CFJ24N")));
  assert.match(text, /gralmo\.com\/verify/);
  assert.match(text, /ACTIVE HOLD/);
  assert.match(text, /GRALMO Air reservation hold/);
  assert.match(text, /check-in or boarding/);
  assert.doesNotMatch(text, /BV777|DL456|Blue Panorama Airlines|Delta Air Lines/);
  assert.doesNotMatch(text, /holdfare\.com\/en\/verify/);
});

test("new booking PDF and HTML use the GRM prefix with unchanged digits", async () => {
  const createdAt = "2026-12-05T09:00:00.000Z";
  const pdf = await itineraryPdf({ ...flightReservation, createdAt, return: { ...flightReservation.return, createdAt } });
  const text = execFileSync("pdftotext", ["-", "-"], { input: pdf, encoding: "utf8" });
  assert.ok(text.includes(expectedFlight("7CLR86", createdAt)));
  assert.ok(text.includes(expectedFlight("CFJ24N", createdAt)));
  assert.match(text, /GRM[1-9][0-9]{3}/);
  assert.doesNotMatch(text, /[^M]GR[0-9]{4}/);
  const html = holdConfirmHtml({
    ...flightReservation,
    createdAt,
    firstName: "Ahmad",
    verifyUrl: buildVerificationUrl("7CLR86", "Salahat"),
    helpEmail: "help@holdfare.com",
    ret: { ...flightReservation.return, createdAt },
  });
  assert.ok(html.includes(expectedFlight("7CLR86", createdAt)));
  assert.ok(html.includes(expectedFlight("CFJ24N", createdAt)));
});

test("flight confirmation HTML shows only GRALMO flight identity", () => {
  const html = holdConfirmHtml({
    ...flightReservation,
    firstName: "Ahmad",
    verifyUrl: buildVerificationUrl("7CLR86", "Salahat"),
    helpEmail: "help@holdfare.com",
    ret: flightReservation.return,
  });
  assert.match(html, /GRALMO Air/);
  assert.ok(html.includes(expectedFlight("7CLR86")));
  assert.ok(html.includes(expectedFlight("CFJ24N")));
  assert.ok(html.includes("https://gralmo.com/verify/?ref=7CLR86&amp;lastName=Salahat"));
  assert.doesNotMatch(html, /BV777|DL456|Blue Panorama Airlines|Delta Air Lines/);
});

test("flight plain-text and extra return HTML hide upstream identity", () => {
  const server = readFileSync(new URL("../server.js", import.meta.url), "utf8");
  const start = server.indexOf("    const viewFlightNo =");
  const end = server.indexOf("    await sendItinerary({", start);
  const output = server.slice(start, end);
  assert.match(output, /GRALMO Air/);
  assert.match(output, /viewFlightNo/);
  assert.match(output, /retFlightNo/);
  assert.doesNotMatch(output, /\$\{view\.flightNo\}|\$\{view\.airline\}|\$\{retView\.flightNo\}|\$\{retView\.airline\}/);

  const partner = readFileSync(new URL("../lib/partner-api.js", import.meta.url), "utf8");
  const flightText = partner.slice(partner.indexOf("  const flightText ="), partner.indexOf("  const hotelText ="));
  assert.match(flightText, /GRALMO Air/);
  assert.match(flightText, /gralmoFlightNumber\(view\.pnr, view\.createdAt\)/);
  assert.doesNotMatch(flightText, /\$\{view\.flightNo\}|\$\{view\.airline\}/);
});
