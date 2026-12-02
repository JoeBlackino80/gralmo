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

const segment = {
  id: "seg_real_1",
  departing_at: "2026-12-23T10:05:00+00:00",
  arriving_at: "2026-12-23T13:30:00+01:00",
  duration: "PT2H25M",
  origin: { iata_code: "LTN", city_name: "London", name: "London Luton" },
  destination: { iata_code: "MAD", city_name: "Madrid", name: "Madrid Barajas" },
  marketing_carrier: { iata_code: "U2", name: "easyJet" },
  operating_carrier: { iata_code: "U2", name: "easyJet" },
  marketing_carrier_flight_number: "2001",
  aircraft: { iata_code: "320", name: "Airbus A320" },
};

const offer = {
  id: "off_real_1",
  total_amount: "156.40",
  total_currency: "GBP",
  expires_at: "2026-11-30T14:00:00Z",
  payment_requirements: {
    requires_instant_payment: false,
    payment_required_by: "2026-12-01T12:00:00Z",
  },
  passengers: [
    { id: "pas_offer_1", type: "adult" },
    { id: "pas_offer_2", type: "adult" },
  ],
  slices: [{
    origin: segment.origin,
    destination: segment.destination,
    departing_at: segment.departing_at,
    arriving_at: segment.arriving_at,
    segments: [segment],
  }],
};

const options = {
  pax: 2,
  liveMode: true,
  checkedAt: "2026-11-30T12:00:00Z",
};

test("offer request uses the requested route, date and passenger count", async () => {
  const { buildOfferRequest } = await loadTs("supabase/functions/_shared/duffel.ts");
  const request = buildOfferRequest({ from: "LTN", to: "MAD", date: "2026-12-23", pax: 2 });
  assert.deepEqual(request, {
    data: {
      cabin_class: "economy",
      slices: [{ origin: "LTN", destination: "MAD", departure_date: "2026-12-23" }],
      passengers: [{ type: "adult" }, { type: "adult" }],
    },
  });
});

test("Duffel adapter preserves the real carrier, flight number, aircraft and local times", async () => {
  const { mapDuffelOffers } = await loadTs("supabase/functions/_shared/duffel.ts");
  const [flight] = mapDuffelOffers([offer], options);
  assert.equal(flight.id, "off_real_1");
  assert.equal(flight.flightNo, "U22001");
  assert.equal(flight.airline, "easyJet");
  assert.equal(flight.operatingCarrierCode, "U2");
  assert.equal(flight.aircraft, "Airbus A320");
  assert.equal(flight.aircraftCode, "320");
  assert.equal(flight.departAt, segment.departing_at);
  assert.equal(flight.arriveAt, segment.arriving_at);
  assert.equal(flight.departMinutes, 605);
  assert.equal(flight.durationMinutes, 145);
  assert.equal(flight.stops, 0);
  assert.equal(flight.source, "duffel");
  assert.equal(flight.sourceOfferId, "off_real_1");
  assert.equal(flight.live, true);
  assert.equal(flight.bookable, true);
  assert.deepEqual(flight.providerPassengers, [
    { id: "pas_offer_1", type: "adult" },
    { id: "pas_offer_2", type: "adult" },
  ]);
});

test("price is the airline offer total divided by passengers without invented fare multipliers", async () => {
  const { mapDuffelOffers } = await loadTs("supabase/functions/_shared/duffel.ts");
  const [flight] = mapDuffelOffers([offer], options);
  assert.equal(flight.priceLight, 78.2);
  assert.equal(flight.priceStandard, 78.2);
  assert.equal(flight.priceFlex, 78.2);
  assert.equal(flight.currency, "GBP");
  assert.deepEqual(flight.availableFares, ["light"]);
});

test("hold eligibility and payment deadline come only from the provider", async () => {
  const { mapDuffelOffers } = await loadTs("supabase/functions/_shared/duffel.ts");
  const [flight] = mapDuffelOffers([offer], options);
  assert.equal(flight.holdEligible, true);
  assert.equal(flight.paymentRequiredBy, "2026-12-01T12:00:00Z");
  const [instantOnly] = mapDuffelOffers([{
    ...offer,
    payment_requirements: { requires_instant_payment: true, payment_required_by: null },
  }], options);
  assert.equal(instantOnly.holdEligible, false);
  assert.equal(instantOnly.paymentRequiredBy, null);
});

test("test-mode or expired offers cannot be booked", async () => {
  const { mapDuffelOffers } = await loadTs("supabase/functions/_shared/duffel.ts");
  const [testFlight] = mapDuffelOffers([offer], { ...options, liveMode: false });
  assert.equal(testFlight.live, false);
  assert.equal(testFlight.bookable, false);
  const [expired] = mapDuffelOffers([{ ...offer, expires_at: "2026-11-30T11:00:00Z" }], options);
  assert.equal(expired.bookable, false);
});

test("missing aircraft stays unknown instead of falling back to an invented type", async () => {
  const { mapDuffelOffers } = await loadTs("supabase/functions/_shared/duffel.ts");
  const withoutAircraft = structuredClone(offer);
  withoutAircraft.slices[0].segments[0].aircraft = null;
  const [flight] = mapDuffelOffers([withoutAircraft], options);
  assert.equal(flight.aircraft, "");
  assert.equal(flight.aircraftCode, "");
});

test("offers without an operating carrier or valid times are rejected", async () => {
  const { mapDuffelOffers } = await loadTs("supabase/functions/_shared/duffel.ts");
  const missingCarrier = structuredClone(offer);
  missingCarrier.slices[0].segments[0].operating_carrier = null;
  const invalidTimes = structuredClone(offer);
  invalidTimes.slices[0].segments[0].departing_at = "not-a-date";
  assert.deepEqual(mapDuffelOffers([missingCarrier, invalidTimes], options), []);
});

test("provider duration is used when local timestamps have no UTC offset", async () => {
  const { mapDuffelOffers } = await loadTs("supabase/functions/_shared/duffel.ts");
  const naiveLocalTimes = structuredClone(offer);
  naiveLocalTimes.slices[0].departing_at = "2026-12-23T06:10:00";
  naiveLocalTimes.slices[0].arriving_at = "2026-12-23T09:35:00";
  naiveLocalTimes.slices[0].segments[0].departing_at = "2026-12-23T06:10:00";
  naiveLocalTimes.slices[0].segments[0].arriving_at = "2026-12-23T09:35:00";
  const [flight] = mapDuffelOffers([naiveLocalTimes], options);
  assert.equal(flight.durationMinutes, 145);
});


test("connecting offer exposes the first connection airport as via", async () => {
  const { mapDuffelOffers } = await loadTs("supabase/functions/_shared/duffel.ts");
  const connection = {
    ...structuredClone(segment),
    id: "seg_real_2",
    departing_at: "2026-12-23T15:10:00+01:00",
    arriving_at: "2026-12-23T18:20:00+01:00",
    duration: "PT3H10M",
    origin: { iata_code: "MAD", city_name: "Madrid", name: "Madrid Barajas" },
    destination: { iata_code: "LHE", city_name: "Lahore", name: "Allama Iqbal International" },
    marketing_carrier_flight_number: "7502",
  };
  const connecting = structuredClone(offer);
  connecting.slices[0].destination = connection.destination;
  connecting.slices[0].segments = [structuredClone(segment), connection];
  const [flight] = mapDuffelOffers([connecting], options);
  assert.equal(flight.stops, 1);
  assert.equal(flight.via, "MAD");
  const [direct] = mapDuffelOffers([structuredClone(offer)], options);
  assert.equal(direct.via, "");
});
