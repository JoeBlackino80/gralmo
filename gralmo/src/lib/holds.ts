import { SUPABASE_URL, SUPABASE_ANON_KEY, backendEnabled } from "./config";
import { HOLD_OPTIONS, type Flight, type HoldHours, type Passenger, type Reservation } from "./booking";

const ENDPOINT = import.meta.env.DEV ? "/functions/v1/partner-holds" : `${SUPABASE_URL}/functions/v1/partner-holds`;

export class HoldApiError extends Error {
  code: string;
  status: number;
  constructor(code: string, status: number) {
    super(code);
    this.name = "HoldApiError";
    this.code = code;
    this.status = status;
  }
}

export function holdFee(hours: HoldHours, pax: number): number {
  return (HOLD_OPTIONS.find((o) => o.hours === hours)?.fee ?? 0) * pax;
}

export async function createInternalHold(
  flight: Flight,
  passengers: Passenger[],
  partnerKey: string,
  holdHours: HoldHours,
  externalOrderId: string,
): Promise<Reservation> {
  if (!backendEnabled || !partnerKey) throw new HoldApiError("unauthorized", 401);
  if (!flight.sourceOfferId) throw new HoldApiError("offer_unavailable", 409);

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${partnerKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      sourceOfferId: flight.sourceOfferId,
      externalOrderId,
      holdHours,
      passengers: passengers.map((p) => ({ ...p, nationality: "SK" })),
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) throw new HoldApiError(String(payload.error ?? "hold_failed"), response.status);

  const code = String(payload.code ?? payload.pnr ?? "").toUpperCase();
  if (!/^GRL[A-Z2-9]{5}$/.test(code)) throw new HoldApiError("invalid_hold", 502);

  const fee = holdFee(holdHours, passengers.length);
  return {
    code,
    flightId: flight.id,
    snapshot: flight,
    fare: "light",
    passengers,
    holdHours,
    holdFee: fee,
    total: Number(payload.total ?? 0) + fee,
    paid: false,
    createdAt: Date.now(),
    holdUntil: payload.holdUntil ? Date.parse(String(payload.holdUntil)) : null,
    status: "active",
    currency: String(payload.currency ?? flight.currency ?? "EUR"),
    recordType: "internal_hold",
  };
}
