import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "esbuild";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

async function loadTs(relativePath) {
  const result = await build({
    entryPoints: [path.join(ROOT, relativePath)],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    logLevel: "silent",
  });
  const source = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
}

const flight = {
  id: "off_real_1",
  sourceOfferId: "off_real_1",
  source: "duffel",
  flightNo: "U22001",
  airline: "easyJet",
  operatingCarrierCode: "U2",
  from: { code: "LTN", city: "London", name: "London Luton", countryCode: "GB", lat: 51.87, lon: -0.37 },
  to: { code: "MAD", city: "Madrid", name: "Madrid Barajas", countryCode: "ES", lat: 40.47, lon: -3.56 },
  date: "2026-12-23",
  departAt: "2026-12-23T10:05:00+00:00",
  arriveAt: "2026-12-23T13:30:00+01:00",
  departMinutes: 605,
  durationMinutes: 145,
  aircraft: "Airbus A320",
  aircraftCode: "320",
  stops: 0,
  priceLight: 78.2,
  priceStandard: 78.2,
  priceFlex: 78.2,
  availableFares: ["light"],
  currency: "GBP",
  live: true,
  bookable: true,
  holdEligible: true,
  paymentRequiredBy: null,
  providerPassengers: [{ id: "pas_offer_1", type: "adult" }],
};

const passengers = [
  {
    firstName: "Ahmed",
    lastName: "Saif",
    email: "ahmed@example.org",
    phone: "+441234567890",
    bornOn: "1997-05-18",
    title: "mr",
    gender: "m",
  },
];

const liveOrder = {
  id: "ord_real_1",
  live_mode: true,
  booking_reference: "U2X9KQ",
  type: "hold",
  total_amount: "78.20",
  total_currency: "GBP",
  payment_status: {
    awaiting_payment: true,
    payment_required_by: "2026-12-01T12:00:00Z",
  },
};

test("GRALMO reference is unique-looking, prefixed and never presented as an airline PNR", async () => {
  const { makeGralmoReference } = await loadTs("src/lib/provider-booking.ts");
  const reference = makeGralmoReference();
  assert.match(reference, /^GRL[A-Z2-9]{5}$/);
  assert.notEqual(reference, liveOrder.booking_reference);
});

test("provider order request uses the selected real offer and requested order type", async () => {
  const { buildProviderOrderRequest } = await loadTs("src/lib/provider-booking.ts");
  const request = buildProviderOrderRequest(flight, passengers, "hold");
  assert.equal(request.data.selected_offers[0], "off_real_1");
  assert.equal(request.data.type, "hold");
  assert.equal(request.data.passengers[0].given_name, "Ahmed");
  assert.equal(request.data.passengers[0].family_name, "Saif");
  assert.equal(request.data.passengers[0].id, "pas_offer_1");
  assert.equal(request.data.passengers[0].born_on, "1997-05-18");
  assert.equal(request.data.passengers[0].title, "mr");
  assert.equal(request.data.passengers[0].gender, "m");
  assert.equal(request.data.holdHours, undefined);
});

test("provider order request rejects passengers without the selected offer passenger ID", async () => {
  const { buildProviderOrderRequest } = await loadTs("src/lib/provider-booking.ts");
  assert.throws(
    () => buildProviderOrderRequest({ ...flight, providerPassengers: [] }, passengers, "hold"),
    /passenger.*id/i,
  );
});

test("reservation stores internal reference separately from the real airline PNR", async () => {
  const { reservationFromProviderOrder } = await loadTs("src/lib/provider-booking.ts");
  const reservation = reservationFromProviderOrder(liveOrder, {
    flight,
    passengers,
    reference: "GRL7Q2M9",
    createdAt: Date.parse("2026-11-30T12:00:00Z"),
  });
  assert.equal(reservation.code, "GRL7Q2M9");
  assert.equal(reservation.airlinePnr, "U2X9KQ");
  assert.equal(reservation.provider, "duffel");
  assert.equal(reservation.providerOrderId, "ord_real_1");
  assert.equal(reservation.providerLive, true);
  assert.equal(reservation.holdUntil, Date.parse(liveOrder.payment_status.payment_required_by));
  assert.equal(reservation.total, 78.2);
  assert.equal(reservation.currency, "GBP");
});

test("test-mode response cannot create a real confirmed reservation", async () => {
  const { reservationFromProviderOrder } = await loadTs("src/lib/provider-booking.ts");
  assert.throws(() => reservationFromProviderOrder({ ...liveOrder, live_mode: false }, {
    flight,
    passengers,
    reference: "GRL7Q2M9",
    createdAt: Date.parse("2026-11-30T12:00:00Z"),
  }), /live/i);
});

test("missing airline booking reference cannot be replaced by the internal reference", async () => {
  const { reservationFromProviderOrder } = await loadTs("src/lib/provider-booking.ts");
  assert.throws(() => reservationFromProviderOrder({ ...liveOrder, booking_reference: null }, {
    flight,
    passengers,
    reference: "GRL7Q2M9",
    createdAt: Date.parse("2026-11-30T12:00:00Z"),
  }), /booking_reference/i);
});

test("hold deadline is taken from the provider rather than adding 48, 120 or 240 hours", async () => {
  const { reservationFromProviderOrder } = await loadTs("src/lib/provider-booking.ts");
  const reservation = reservationFromProviderOrder(liveOrder, {
    flight,
    passengers,
    reference: "GRL7Q2M9",
    createdAt: Date.parse("2026-11-30T12:00:00Z"),
  });
  assert.equal(reservation.holdUntil - reservation.createdAt, 24 * 3600 * 1000);
  assert.equal(reservation.holdFee, 0);
});

test("QR payload is a real verification URL, not an invented boarding-pass payload", async () => {
  const { reservationFromProviderOrder, verificationUrl } = await loadTs("src/lib/provider-booking.ts");
  const reservation = reservationFromProviderOrder(liveOrder, {
    flight,
    passengers,
    reference: "GRL7Q2M9",
    createdAt: Date.parse("2026-11-30T12:00:00Z"),
  });
  assert.equal(verificationUrl(reservation), "https://gralmo.com/verify?ref=GRL7Q2M9&lastName=Saif");
});
