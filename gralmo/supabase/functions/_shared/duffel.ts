// Duffel offer adapter. All customer-facing schedule, carrier, aircraft and fare
// values come from the provider response; missing values are never invented.

export interface FlightSearchInput {
  from: string;
  to: string;
  date: string;
  pax: number;
}

export interface DuffelPlace {
  iata_code?: string;
  city_name?: string;
  name?: string;
  iata_country_code?: string;
  latitude?: number;
  longitude?: number;
}

export interface DuffelCarrier {
  iata_code?: string;
  name?: string;
}

export interface DuffelSegment {
  id?: string;
  departing_at?: string;
  arriving_at?: string;
  duration?: string;
  origin?: DuffelPlace;
  destination?: DuffelPlace;
  marketing_carrier?: DuffelCarrier | null;
  operating_carrier?: DuffelCarrier | null;
  marketing_carrier_flight_number?: string;
  aircraft?: { iata_code?: string; name?: string } | null;
}

export interface DuffelOffer {
  id?: string;
  total_amount?: string;
  total_currency?: string;
  expires_at?: string;
  payment_requirements?: {
    requires_instant_payment?: boolean;
    payment_required_by?: string | null;
  };
  passengers?: { id?: string; type?: string }[];
  slices?: {
    origin?: DuffelPlace;
    destination?: DuffelPlace;
    duration?: string;
    segments?: DuffelSegment[];
  }[];
}

export function buildOfferRequest(input: FlightSearchInput) {
  return {
    data: {
      cabin_class: "economy",
      slices: [{
        origin: input.from,
        destination: input.to,
        departure_date: input.date,
      }],
      passengers: Array.from({ length: input.pax }, () => ({ type: "adult" })),
    },
  };
}

function localMinutes(value: string): number {
  const match = value.match(/T(\d{2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
}

function providerDurationMinutes(value: string | undefined): number | null {
  if (!value) return null;
  const match = value.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/);
  if (!match) return null;
  return Number(match[1] ?? 0) * 1440 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0);
}

function airport(place: DuffelPlace | undefined) {
  return {
    code: String(place?.iata_code ?? "").toUpperCase(),
    city: place?.city_name ?? place?.name ?? "",
    name: place?.name ?? place?.city_name ?? "",
    countryCode: place?.iata_country_code ?? "",
    lat: Number(place?.latitude ?? 0),
    lon: Number(place?.longitude ?? 0),
  };
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

export function mapDuffelOffers(
  offers: DuffelOffer[],
  options: { pax: number; liveMode: boolean; checkedAt: string },
) {
  const pax = Math.max(1, options.pax);
  const checkedAtMs = Date.parse(options.checkedAt);
  const output = [];

  for (const offer of offers) {
    const slice = offer.slices?.[0];
    const segments = slice?.segments ?? [];
    if (!offer.id || !segments.length) continue;
    if (segments.some((segment) =>
      !segment.operating_carrier?.name ||
      !segment.operating_carrier.iata_code ||
      !Number.isFinite(Date.parse(segment.departing_at ?? "")) ||
      !Number.isFinite(Date.parse(segment.arriving_at ?? ""))
    )) continue;

    const first = segments[0];
    const last = segments[segments.length - 1];
    const departAt = first.departing_at!;
    const arriveAt = last.arriving_at!;
    const totalAmount = Number(offer.total_amount);
    if (!Number.isFinite(totalAmount) || totalAmount < 0) continue;

    const expiresAtMs = Date.parse(offer.expires_at ?? "");
    const price = totalAmount / pax;
    const paymentRequirements = offer.payment_requirements;
    const providerPassengers = (offer.passengers ?? []).map((passenger) => ({
      id: passenger.id ?? "",
      type: passenger.type ?? "adult",
    }));
    const hasPassengerIds = providerPassengers.length >= pax &&
      providerPassengers.slice(0, pax).every((passenger) => Boolean(passenger.id));
    output.push({
      id: offer.id,
      sourceOfferId: offer.id,
      source: "duffel",
      flightNo: segments.map((segment) => {
        const carrier = segment.marketing_carrier?.iata_code ?? segment.operating_carrier!.iata_code;
        return `${carrier}${segment.marketing_carrier_flight_number ?? ""}`;
      }).join(" / "),
      airline: unique(segments.map((segment) => segment.operating_carrier!.name!)).join(" + "),
      operatingCarrierCode: unique(segments.map((segment) => segment.operating_carrier!.iata_code!)).join(" / "),
      from: airport(first.origin ?? slice?.origin),
      to: airport(last.destination ?? slice?.destination),
      date: departAt.slice(0, 10),
      departAt,
      arriveAt,
      departMinutes: localMinutes(departAt),
      durationMinutes: providerDurationMinutes(slice?.duration ?? (segments.length === 1 ? first.duration : undefined)) ??
        Math.round((Date.parse(arriveAt) - Date.parse(departAt)) / 60000),
      aircraft: unique(segments.map((segment) => segment.aircraft?.name ?? "")).join(" / "),
      aircraftCode: unique(segments.map((segment) => segment.aircraft?.iata_code ?? "")).join(" / "),
      stops: Math.max(0, segments.length - 1),
      via: segments.length > 1
        ? String(segments[0].destination?.iata_code ?? "").toUpperCase()
        : "",
      priceLight: price,
      priceStandard: price,
      priceFlex: price,
      availableFares: ["light"],
      currency: offer.total_currency ?? "",
      live: options.liveMode,
      bookable: options.liveMode && hasPassengerIds && Number.isFinite(expiresAtMs) && expiresAtMs > checkedAtMs,
      holdEligible: paymentRequirements?.requires_instant_payment === false,
      providerPassengers,
      paymentRequiredBy: paymentRequirements?.payment_required_by ?? null,
      offerExpiresAt: offer.expires_at ?? null,
      sourceCheckedAt: options.checkedAt,
    });
  }
  return output;
}
