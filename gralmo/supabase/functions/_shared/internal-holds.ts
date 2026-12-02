import type { Flight } from "../../../src/lib/booking.ts";

export const INTERNAL_HOLD_HOURS = [72, 168, 504] as const;
export interface HoldPassenger { firstName: string; lastName: string; email: string; phone: string; nationality: string }
export interface InternalHoldInput { sourceOfferId: string; externalOrderId: string; holdHours: 72 | 168 | 504; passengers: HoldPassenger[] }

function text(value: unknown, max: number) { return String(value ?? "").trim().slice(0, max); }
function validEmail(value: string) { return !value || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value); }

export function parseInternalHoldInput(raw: unknown): InternalHoldInput {
  if (!raw || typeof raw !== "object") throw new Error("invalid_hold");
  const b = raw as Record<string, unknown>;
  const sourceOfferId = text(b.sourceOfferId, 120);
  const externalOrderId = text(b.externalOrderId, 32);
  const holdHours = Number(b.holdHours);
  if (!/^off_[A-Za-z0-9_-]{3,115}$/.test(sourceOfferId)) throw new Error("invalid_offer");
  if (!/^hf_[0-9a-f]{18}$/.test(externalOrderId)) throw new Error("invalid_external_order");
  if (!INTERNAL_HOLD_HOURS.includes(holdHours as 72 | 168 | 504)) throw new Error("invalid_hold_hours");
  if (!Array.isArray(b.passengers) || b.passengers.length < 1 || b.passengers.length > 9) throw new Error("passengers_required");
  const passengers = b.passengers.map((value, index) => {
    const p = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
    const out = {
      firstName: text(p.firstName, 60), lastName: text(p.lastName, 60),
      email: text(p.email, 120), phone: text(p.phone, 20), nationality: text(p.nationality, 2).toUpperCase(),
    };
    if (!out.firstName || !out.lastName) throw new Error("passenger_name_required");
    if (!/^[A-Z]{2}$/.test(out.nationality)) throw new Error("passenger_nationality_invalid");
    if ((index === 0 && !out.email) || !validEmail(out.email)) throw new Error("passenger_email_invalid");
    return out;
  });
  return { sourceOfferId, externalOrderId, holdHours: holdHours as 72 | 168 | 504, passengers };
}

export async function hashInternalHoldRequest(input: InternalHoldInput): Promise<string> {
  const canonical = JSON.stringify({
    sourceOfferId: input.sourceOfferId, externalOrderId: input.externalOrderId, holdHours: input.holdHours,
    passengers: input.passengers.map((p) => ({ firstName: p.firstName, lastName: p.lastName, email: p.email, phone: p.phone, nationality: p.nationality })),
  });
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, "0")).join("");
}

export function makeInternalHoldSnapshot(context: { input: InternalHoldInput; flight: Flight; reference: string; createdAt: number }) {
  const { input, flight, reference, createdAt } = context;
  return {
    code: reference, recordType: "internal_hold" as const, flightId: flight.id, snapshot: flight,
    fare: "light" as const, passengers: input.passengers, holdHours: input.holdHours, holdFee: 0,
    total: Number((flight.priceLight * input.passengers.length).toFixed(2)), currency: flight.currency || "EUR",
    paid: true, createdAt, holdUntil: createdAt + input.holdHours * 3600000, status: "active" as const,
  };
}
export type InternalHoldSnapshot = ReturnType<typeof makeInternalHoldSnapshot>;

export function internalHoldResponse(snapshot: InternalHoldSnapshot) {
  return {
    pnr: snapshot.code, code: snapshot.code, recordType: snapshot.recordType, status: snapshot.status,
    holdHours: snapshot.holdHours, holdUntil: new Date(snapshot.holdUntil).toISOString(),
    total: snapshot.total, currency: snapshot.currency, pax: snapshot.passengers.length,
    flight: snapshot.snapshot, passengers: snapshot.passengers,
  };
}
