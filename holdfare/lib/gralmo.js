// ─── holdfare.com – klient GRALMO air partner API ────────────────────────────
// Kľúč platí len pre holdfare.com. Žiadne PNR ani údaje zákazníkov sa
// nezapisujú do súborov servírovaných webom – všetko do SQLite (lib/db.js).

// Čítané až pri volaní – .env sa načítava v server.js až po importoch.
const api = () => process.env.GRALMO_API_URL;
const holdsApi = () => process.env.GRALMO_HOLDS_API_URL;
const hotelsApi = () => process.env.GRALMO_HOTELS_API_URL;
const key = () => process.env.GRALMO_PARTNER_KEY;

async function callHotels(pathname, opts = {}) {
  if (!hotelsApi() || !key()) throw new Error("GRALMO_HOTELS_API not configured");
  const r = await fetch(`${hotelsApi()}${pathname}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${key()}`,
      "Content-Type": "application/json",
      ...(opts.headers ?? {}),
    },
    signal: AbortSignal.timeout(15000),
  });
  const body = await r.json().catch(() => null);
  if (!r.ok) {
    const err = new Error(`gralmo_hotels_${r.status}`);
    err.status = r.status;
    err.detail = body;
    throw err;
  }
  return body;
}

async function call(pathname, opts = {}) {
  if (!api() || !key()) throw new Error("GRALMO_API not configured");
  const r = await fetch(`${api()}${pathname}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${key()}`,
      "Content-Type": "application/json",
      ...(opts.headers ?? {}),
    },
    signal: AbortSignal.timeout(15000),
  });
  const body = await r.json().catch(() => null);
  if (!r.ok) {
    const err = new Error(`gralmo_${r.status}`);
    err.status = r.status;
    err.detail = body;
    throw err;
  }
  return body;
}

async function callAt(base, pathname, opts = {}) {
  const root = base();
  if (!root || !key()) throw new Error("GRALMO_API not configured");
  const r = await fetch(`${root}${pathname}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${key()}`,
      "Content-Type": "application/json",
      ...(opts.headers ?? {}),
    },
    signal: AbortSignal.timeout(15000),
  });
  const body = await r.json().catch(() => null);
  if (!r.ok) {
    const err = new Error(`gralmo_${r.status}`);
    err.status = r.status;
    err.detail = body;
    throw err;
  }
  return body;
}

/** Vyhľadanie skutočných ponúk GRALMO pre zadaný počet cestujúcich. */
export function searchFlights(from, to, date, pax = 1) {
  return call(`?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(date)}&pax=${pax}`);
}

/** Opätovné načítanie presne vybratej ponuky bez vytvorenia novej objednávky. */
export function getFlightOffer(sourceOfferId, pax = 1) {
  return call(`?offerId=${encodeURIComponent(sourceOfferId)}&pax=${pax}`);
}

/** Autocomplete letísk podľa kódu / mesta / názvu (max 8 výsledkov). */
export function searchAirports(q) {
  return call(`?q=${encodeURIComponent(q)}`);
}

/** Interný GRL hold z čerstvo overenej ponuky; hours: 72 | 168 | 504. */
export function createHold({ sourceOfferId, externalOrderId, hours, passengers }) {
  return callAt(holdsApi, "", {
    method: "POST",
    body: JSON.stringify({ sourceOfferId, externalOrderId, holdHours: hours, passengers }),
  });
}

/** PNR kontrola (verejná verifikácia). */
export function verifyPnr(pnr, lastName) {
  return call(
    `?pnr=${encodeURIComponent(pnr)}&lastName=${encodeURIComponent(lastName)}`
  );
}

/** Po vytvorení holdu musí API potvrdiť všetkých objednaných cestujúcich. */
export function assertPaxCount(data, expected) {
  if (Number(data?.pax) !== Number(expected)) {
    throw new Error(`passenger_count_mismatch: expected ${expected}, got ${data?.pax ?? "unknown"}`);
  }
  return data;
}

/** Zrušenie rezervácie. */
export function cancelHold(pnr, lastName) {
  return call(``, {
    method: "POST",
    body: JSON.stringify({ action: "cancel", pnr, lastName }),
  });
}

// ─── Hotely (GRALMO partner-hotels API) ─────────────────────────────────────

/** Vyhľadanie hotelov v meste. */
export function searchHotels(city, checkin, checkout, guests) {
  return callHotels(
    `?city=${encodeURIComponent(city)}&checkin=${encodeURIComponent(checkin)}` +
    `&checkout=${encodeURIComponent(checkout)}&guests=${encodeURIComponent(guests)}`
  );
}

/**
 * Vytvorenie hotelového holdu. holdHours: 168 | 336 | 744.
 * flightPnr – voliteľný PNR aktívnej letenkové rezervácie HoldFare (pack zľava).
 */
export function createHotelHold({ hotel, checkin, checkout, rooms, holdHours, guests, flightPnr }) {
  return callHotels(``, {
    method: "POST",
    body: JSON.stringify({
      hotel: {
        id: hotel.id, name: hotel.name, city: hotel.city,
        stars: hotel.stars, pricePerNight: hotel.pricePerNight,
      },
      checkin, checkout, rooms, holdHours, guests,
      ...(flightPnr ? { flightPnr } : {}),
    }),
  });
}

/** Overenie hotelového holdu (kód H… + posledné meno hlavného hosťa). */
export function verifyHotelHold(code, lastName) {
  return callHotels(
    `?code=${encodeURIComponent(code)}&lastName=${encodeURIComponent(lastName)}`
  );
}

/** Zrušenie hotelového holdu. */
export function cancelHotelHold(code, lastName) {
  return callHotels(``, {
    method: "POST",
    body: JSON.stringify({ action: "cancel", code, lastName }),
  });
}
