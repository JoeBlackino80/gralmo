// GRALMO data contracts and local reservation cache.
// New flight offers come exclusively from a server-side provider integration.

export interface Airport {
  code: string;
  city: string;
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
}

export interface ProviderPassenger {
  id: string;
  type: string;
}

export interface Flight {
  id: string;
  flightNo: string;
  from: Airport;
  to: Airport;
  date: string;
  departMinutes: number;
  durationMinutes: number;
  aircraft: string;
  stops: number;
  priceLight: number;
  priceStandard: number;
  priceFlex: number;
  sourceOfferId?: string;
  source?: "duffel";
  airline?: string;
  operatingCarrierCode?: string;
  departAt?: string;
  arriveAt?: string;
  aircraftCode?: string;
  availableFares?: FareClass[];
  currency?: string;
  live?: boolean;
  bookable?: boolean;
  holdEligible?: boolean;
  paymentRequiredBy?: string | null;
  offerExpiresAt?: string | null;
  sourceCheckedAt?: string;
  providerPassengers?: ProviderPassenger[];
}

/** Legacy field retained only so historical reservation snapshots remain readable. */
export type FareClass = "light" | "standard" | "flex";

export interface Passenger {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  bornOn?: string;
  title?: "mr" | "ms";
  gender?: "m" | "f";
}

export interface Reservation {
  /** Internal GRALMO order reference; not the operating carrier's PNR. */
  code: string;
  airlinePnr?: string;
  provider?: "duffel";
  providerOrderId?: string;
  providerLive?: boolean;
  /** internal_hold = GRL hold bez airline PNR. */
  recordType?: "internal_hold";
  currency?: string;
  flightId: string;
  snapshot: Flight;
  fare: FareClass;
  passengers: Passenger[];
  holdHours: number;
  holdFee: number;
  total: number;
  paid?: boolean;
  attribution?: import("./analytics").Attribution;
  createdAt: number;
  holdUntil: number | null;
  status: "active" | "cancelled";
}

import { AIRPORT_DATA } from "./airports";
export const AIRPORTS: Airport[] = AIRPORT_DATA;

export const POPULAR_DESTINATIONS = [
  { code: "JFK", tint: "from-sky-500 to-indigo-700", img: "/dest/jfk.jpg" },
  { code: "DXB", tint: "from-amber-500 to-rose-600", img: "/dest/dxb.jpg" },
  { code: "HND", tint: "from-fuchsia-500 to-purple-700", img: "/dest/hnd.jpg" },
  { code: "SIN", tint: "from-emerald-500 to-teal-700", img: "/dest/sin.jpg" },
  { code: "KEF", tint: "from-cyan-500 to-blue-700", img: "/dest/kef.jpg" },
  { code: "CPT", tint: "from-orange-500 to-red-600", img: "/dest/cpt.jpg" },
];

/** Public sales stay closed until the required registration is approved. */
export const BOOKING_OPEN = false;

export interface FleetAircraft {
  type: string;
  count: number;
  seats: number;
  rangeKm: number;
  roleKey: "role350" | "role787" | "role330" | "role777";
  img: string;
}

// Existing presentation data. It is not used to construct provider flight offers.
export const FLEET: FleetAircraft[] = [
  { type: "Airbus A350-900", count: 8, seats: 314, rangeKm: 15000, roleKey: "role350", img: "/fleet/a350.jpg" },
  { type: "Boeing 787-9 Dreamliner", count: 6, seats: 296, rangeKm: 14100, roleKey: "role787", img: "/fleet/b787.jpg" },
  { type: "Airbus A330-900neo", count: 5, seats: 287, rangeKm: 13300, roleKey: "role330", img: "/fleet/a330.jpg" },
  { type: "Boeing 777-300ER", count: 5, seats: 396, rangeKm: 13650, roleKey: "role777", img: "/fleet/b777.jpg" },
];

export function fmtTime(minutes: number): string {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function fmtDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Local arrival time supplied by the provider, with legacy-snapshot fallback. */
export function arrivalMinutes(f: Flight): number {
  const match = f.arriveAt?.match(/T(\d{2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : f.departMinutes + f.durationMinutes;
}

import { syncReservationCancel } from "./api";

const STORE_KEY = "gralmo-air-reservations";

export function loadReservations(): Reservation[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveReservations(list: Reservation[]) {
  localStorage.setItem(STORE_KEY, JSON.stringify(list));
}

/** Cache only a reservation returned and verified by the provider backend. */
export function storeReservation(reservation: Reservation): void {
  const list = loadReservations().filter((item) => item?.code !== reservation.code);
  list.push(reservation);
  saveReservations(list);
}

export function findReservation(code: string): Reservation | undefined {
  const norm = code.trim().toUpperCase();
  return loadReservations().find(
    (r) =>
      typeof r?.code === "string" &&
      r.code.toUpperCase() === norm &&
      Array.isArray(r.passengers) &&
      r.snapshot &&
      typeof r.snapshot === "object"
  );
}

/** Legacy cancellation path for historical local reservations. */
export function cancelReservation(code: string, lastName?: string): void {
  const list = loadReservations();
  const reservation = list.find((item) => item.code === code);
  if (reservation) {
    reservation.status = "cancelled";
    saveReservations(list);
    syncReservationCancel(code, lastName ?? reservation.passengers[0]?.lastName ?? "");
  }
}

export function isExpired(r: Reservation): boolean {
  return r.status === "active" && r.holdUntil !== null && Date.now() > r.holdUntil;
}

export function remaining(r: Reservation) {
  if (r.holdUntil === null) return { d: 0, h: 0, m: 0, sec: 0, ms: 0 };
  const ms = Math.max(0, r.holdUntil - Date.now());
  const s = Math.floor(ms / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    sec: s % 60,
    ms,
  };
}

export const HOLD_OPTIONS = [
  { hours: 72, fee: 0, tier: "H72" },
  { hours: 168, fee: 12, tier: "H7" },
  { hours: 504, fee: 25, tier: "H21" },
] as const;

export type HoldHours = 72 | 168 | 504;
export type HoldChoice = 0 | HoldHours;
