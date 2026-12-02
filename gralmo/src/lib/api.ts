// ─── GRALMO air – backend API layer ──────────────────────────────────────────
// Talks to Supabase REST (PostgREST) when configured in src/lib/config.ts.
// Falls back silently to per-browser storage when not configured, so the
// site keeps working in preview mode before the backend is connected.

import { SUPABASE_URL, SUPABASE_ANON_KEY, backendEnabled } from "./config";
import type { FareClass, Flight, Passenger, Reservation } from "./booking";

/** Convert both current and legacy partner rows to the web reservation shape. */
export function reservationFromRow(row: ReservationRow): Reservation | null {
  const value = row?.snapshot as Reservation | Flight | null;
  if (!value || typeof value !== "object") return null;

  const complete = value as Reservation;
  if (
    typeof complete.code === "string" &&
    Array.isArray(complete.passengers) &&
    complete.snapshot &&
    typeof complete.snapshot.from?.code === "string" &&
    typeof complete.snapshot.to?.code === "string"
  ) {
    return { ...complete, paid: Boolean(row.paid) };
  }

  const flight = value as Flight;
  if (
    typeof flight.id !== "string" ||
    typeof flight.from?.code !== "string" ||
    typeof flight.to?.code !== "string"
  ) {
    return null;
  }

  const fare: FareClass =
    row.fare === "standard" || row.fare === "flex" ? row.fare : "light";
  const passengers: Passenger[] = [
    { firstName: "", lastName: String(row.last_name ?? ""), email: "", phone: "" },
  ];
  const total = Number(row.total ?? 0);
  const pax = Math.max(1, Number(row.pax) || 1);
  const priceKey = fare === "standard" ? "priceStandard" : fare === "flex" ? "priceFlex" : "priceLight";
  const holdUntil = row.hold_until ? Date.parse(row.hold_until) : null;
  const createdAt = Date.parse(row.created_at);

  return {
    code: String(row.code ?? "").toUpperCase(),
    flightId: flight.id,
    snapshot: flight,
    fare,
    passengers,
    holdHours: Number(row.hold_hours ?? 0),
    holdFee: Math.max(0, total - Number(flight[priceKey] ?? 0) * pax),
    total,
    paid: Boolean(row.paid),
    createdAt: Number.isFinite(createdAt) ? createdAt : 0,
    holdUntil: holdUntil !== null && Number.isFinite(holdUntil) ? holdUntil : null,
    status: row.status === "cancelled" ? "cancelled" : "active",
  };
}

const headers = () => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=minimal",
});

async function post(table: string, row: object): Promise<boolean> {
  if (!backendEnabled) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(row),
    });
    return r.ok;
  } catch {
    return false;
  }
}

async function patch(
  table: string,
  filter: string,
  patch: Record<string, unknown>
): Promise<boolean> {
  if (!backendEnabled) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filter}`, {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify(patch),
    });
    return r.ok;
  } catch {
    return false;
  }
}

async function get(
  table: string,
  filter: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  admin = false
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any[] | null> {
  if (!backendEnabled) return null;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filter}`, {
      headers: admin ? adminHeaders() : headers(),
    });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

/** Hlavičky s Bearer tokenom prihláseného admina (ak je uložený). */
function adminHeaders() {
  const h = headers();
  try {
    const raw = localStorage.getItem("gralmo-admin-auth");
    if (raw) {
      const s = JSON.parse(raw) as { token?: string };
      if (s?.token) h.Authorization = `Bearer ${s.token}`;
    }
  } catch {
    /* ignore */
  }
  return h;
}

// ─── Reservations ───────────────────────────────────────────────────────────

export interface ReservationRow {
  code: string;
  last_name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  snapshot: any;
  fare: string;
  pax: number;
  total: number;
  hold_hours: number;
  hold_until: string | null;
  status: string;
  paid: boolean;
  created_at: string;
}

export function syncReservation(row: ReservationRow): void {
  void post("reservations", row);
}

export async function fetchReservation(
  code: string,
  lastName: string
): Promise<ReservationRow | null> {
  if (!backendEnabled) return null;
  try {
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/rpc/public_lookup_reservation`,
      {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ pnr: code, lastname: lastName }),
      }
    );
    if (!r.ok) return null;
    const rows = (await r.json()) as ReservationRow[];
    return rows && rows.length ? rows[0] : null;
  } catch {
    return null;
  }
}

export function syncReservationCancel(code: string, lastName?: string): void {
  if (!backendEnabled) return;
  void fetch(`${SUPABASE_URL}/rest/v1/rpc/public_cancel_reservation`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ pnr: code, lastname: lastName ?? "" }),
  }).catch(() => {});
}

// ─── Booking confirmation e-mail (PHP mailer on the same hosting) ───────────

export interface BookingEmailPayload {
  pnr: string;
  firstName: string;
  lastName: string;
  email: string;
  from: string;
  to: string;
  fromCity: string;
  toCity: string;
  flightNo: string;
  date: string;
  time: string;
  fare: string;
  total: string;
  holdHours: number;
  holdUntil: string;
}

/**
 * Fire-and-forget POST to /booking-email.php. Silently no-ops when the
 * endpoint is unavailable (e.g. local dev preview), so booking never blocks.
 */
export function sendBookingEmail(payload: BookingEmailPayload): void {
  try {
    void fetch("/booking-email.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}

// ─── Invitation requests ────────────────────────────────────────────────────

export function syncInviteRequest(name: string, email: string): void {
  void post("invite_requests", { name, email, status: "pending" });
}

/** Newsletter / waitlist – len email, bez mena */
export function syncNotifyRequest(email: string): void {
  void post("invite_requests", { name: "", email, status: "notify" });
}

/** Všetky rezervácie (admin prehľad – vyžaduje prihláseného admina) */
export async function fetchAllReservations(): Promise<ReservationRow[]> {
  const rows = await get(
    "reservations",
    "select=*&order=created_at.desc&limit=300",
    true
  );
  return (rows as ReservationRow[] | null) ?? [];
}

/** Označí rezerváciu ako zaplatenú/nezaplatenú (admin – Bearer token admina) */
export async function setReservationPaid(
  code: string,
  paid: boolean
): Promise<boolean> {
  if (!backendEnabled) return false;
  try {
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/reservations?code=eq.${encodeURIComponent(code)}`,
      {
        method: "PATCH",
        headers: adminHeaders(),
        body: JSON.stringify({ paid }),
      }
    );
    return r.ok;
  } catch {
    return false;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function fetchInviteRequests(): Promise<any[] | null> {
  return get("invite_requests", "order=created_at.desc", true);
}

// ─── Hotel holds (partner-hotels API) ──────────────────────────────────────

export interface HotelHoldRow {
  code: string;
  last_name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  snapshot: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  guests: any;
  rooms: number;
  checkin: string;
  checkout: string;
  total: number;
  hold_hours: number;
  hold_until: string | null;
  status: string;
  paid: boolean;
  partner: string | null;
  created_at: string;
}

/** Všetky hotelové holdy (admin prehľad – vyžaduje prihláseného admina) */
export async function fetchAllHotelHolds(): Promise<HotelHoldRow[]> {
  const rows = await get(
    "hotel_holds",
    "select=*&order=created_at.desc&limit=300",
    true
  );
  return (rows as HotelHoldRow[] | null) ?? [];
}

/** Označí hotelový hold ako zaplatený/nezaplatený (admin – Bearer token admina) */
export async function setHotelHoldPaid(
  code: string,
  paid: boolean
): Promise<boolean> {
  if (!backendEnabled) return false;
  try {
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/hotel_holds?code=eq.${encodeURIComponent(code)}`,
      {
        method: "PATCH",
        headers: adminHeaders(),
        body: JSON.stringify({ paid }),
      }
    );
    return r.ok;
  } catch {
    return false;
  }
}

/** Overí aktívny partnerský kľúč cez read-only GET; nevytvára rezerváciu. */
export async function verifyPartnerKey(key: string): Promise<boolean> {
  if (!backendEnabled || !key) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/functions/v1/partner-book?q=AUH`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${key}`,
      },
    });
    return r.ok;
  } catch {
    return false;
  }
}

// ─── Partner API keys ───────────────────────────────────────────────────────

export interface PartnerKeyRow {
  key: string;
  partner: string;
  active: boolean;
  created_at: string;
  last_used_at: string | null;
}

/** Všetky partner kľúče (admin – vyžaduje prihláseného admina) */
export async function fetchPartnerKeys(): Promise<PartnerKeyRow[]> {
  const rows = await get(
    "partner_keys",
    "select=*&order=created_at.desc",
    true
  );
  return (rows as PartnerKeyRow[] | null) ?? [];
}

/** Vygeneruje nový partner kľúč. Vráti kľúč alebo null pri chybe. */
export async function createPartnerKey(partner: string): Promise<string | null> {
  if (!backendEnabled) return null;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const key =
    "gralmo_pk_" +
    Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const ok = await post("partner_keys", {
    key,
    partner: partner.trim(),
    active: true,
  });
  return ok ? key : null;
}

/** Zapne/vypne partner kľúč */
export function setPartnerKeyActive(key: string, active: boolean): void {
  void patch("partner_keys", `key=eq.${encodeURIComponent(key)}`, { active });
}

// ─── Webhook subscriptions ──────────────────────────────────────────────────

export const WEBHOOK_EVENTS = [
  "reservation.created",
  "reservation.cancelled",
  "hotel.hold.created",
  "hotel.hold.cancelled",
  "hold.expired",
] as const;

export interface WebhookRow {
  partner: string;
  url: string;
  secret: string;
  events: string[];
  active: boolean;
  created_at: string;
}

/** Všetky webhook odbery (admin – vyžaduje prihláseného admina) */
export async function fetchWebhooks(): Promise<WebhookRow[]> {
  const rows = await get(
    "webhook_subscriptions",
    "select=*&order=created_at.desc",
    true
  );
  return (rows as WebhookRow[] | null) ?? [];
}

/** Vytvorí nový webhook odber. Vráti true pri úspechu. */
export async function createWebhook(
  partner: string,
  url: string,
  secret: string,
  events: string[]
): Promise<boolean> {
  if (!backendEnabled) return false;
  return post("webhook_subscriptions", {
    partner: partner.trim(),
    url: url.trim(),
    secret: secret.trim(),
    events,
    active: true,
  });
}

/** Zapne/vypne webhook odber (filtrované podľa unikátnej URL) */
export function setWebhookActive(url: string, active: boolean): void {
  void patch(
    "webhook_subscriptions",
    `url=eq.${encodeURIComponent(url)}`,
    { active }
  );
}

/** Zmaže webhook odber */
export function deleteWebhook(url: string): void {
  if (!backendEnabled) return;
  void fetch(
    `${SUPABASE_URL}/rest/v1/webhook_subscriptions?url=eq.${encodeURIComponent(url)}`,
    { method: "DELETE", headers: adminHeaders() }
  ).catch(() => {});
}


// ─── Real provider flight search and hold orders ────────────────────────────

export class ProviderApiError extends Error {
  code: string;
  status: number;
  details: Record<string, unknown>;

  constructor(code: string, status: number, details: Record<string, unknown> = {}) {
    super(code);
    this.name = "ProviderApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

async function providerJson(response: Response): Promise<Record<string, unknown>> {
  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
  if (!response.ok) {
    throw new ProviderApiError(
      String(payload.error ?? "provider_unavailable"),
      response.status,
      payload,
    );
  }
  return payload;
}

const FLIGHT_SEARCH_ENDPOINT = import.meta.env.DEV
  ? "/functions/v1/flight-search"
  : `${SUPABASE_URL}/functions/v1/flight-search`;
const PROVIDER_ORDER_ENDPOINT = import.meta.env.DEV
  ? "/functions/v1/provider-order"
  : `${SUPABASE_URL}/functions/v1/provider-order`;

/** Search actual airline offers. No local schedule or price fallback is allowed. */
export async function searchFlights(
  input: { from: string; to: string; date: string; pax: number },
  signal?: AbortSignal,
): Promise<Flight[]> {
  if (!backendEnabled) throw new ProviderApiError("provider_not_configured", 503);
  const response = await fetch(FLIGHT_SEARCH_ENDPOINT, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(input),
    signal,
  });
  const payload = await providerJson(response);
  if (!Array.isArray(payload.flights)) throw new ProviderApiError("invalid_provider_response", 502);
  return payload.flights as Flight[];
}

/** Authenticated partner hold. The server returns both our reference and airline PNR. */
export async function createProviderHold(
  flight: Flight,
  passengers: Passenger[],
  partnerKey: string,
): Promise<Reservation> {
  if (!backendEnabled || !partnerKey) throw new ProviderApiError("unauthorized", 401);
  const response = await fetch(PROVIDER_ORDER_ENDPOINT, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${partnerKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ flight, passengers }),
  });
  const payload = await providerJson(response);
  const reservation = payload.reservation as Reservation | undefined;
  if (!reservation || reservation.providerLive !== true ||
      !/^GRL[A-Z2-9]{5}$/.test(reservation.code) || !reservation.airlinePnr) {
    throw new ProviderApiError("invalid_provider_order", 502);
  }
  return reservation;
}
