import { buildVerificationUrl } from "./verification-link.js";
const timeOf = (flight) => flight.departAt?.match(/T(\d{2}:\d{2})/)?.[1] ??
  (Number.isFinite(flight.departMinutes) ? `${String(Math.floor(flight.departMinutes / 60)).padStart(2, "0")}:${String(flight.departMinutes % 60).padStart(2, "0")}` : "—");
export function makeHoldView(hold, order, payload) {
  const f = hold.flight;
  if (!f?.from?.code || !f?.to?.code || !f.flightNo) throw new Error("gralmo_invalid_flight_snapshot");
  const passengers = Array.isArray(hold.passengers) && hold.passengers.length ? hold.passengers : [];
  if (!passengers.length) throw new Error("gralmo_invalid_passenger_snapshot");
  const minutes = Number(f.durationMinutes);
  // Čas vytvorenia holdu – rovnaký údaj, aký GRALMO ukladá do snapshotu
  // (holdUntil = createdAt + holdHours). Určuje prefix čísla letu GR/GRM.
  const untilMs = Date.parse(hold.holdUntil ?? "");
  const createdAt = Number.isFinite(untilMs) && Number.isFinite(Number(hold.holdHours))
    ? untilMs - Number(hold.holdHours) * 3600000
    : null;
  return {
    pnr: hold.pnr, from: f.from.code, to: f.to.code, fromCity: f.from.city || f.from.code, toCity: f.to.city || f.to.code,
    flightNo: f.flightNo, date: f.date, time: timeOf(f), createdAt,
    duration: Number.isFinite(minutes) ? `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m` : "—",
    airline: f.airline || "—", aircraft: f.aircraft || "—", stops: Number(f.stops || 0), via: f.via || "",
    name: passengers.map((p) => `${p.firstName} ${p.lastName}`.trim()).join(" / "), lastName: passengers[0].lastName,
    holdHours: hold.holdHours, holdUntil: hold.holdUntil, total: Number(hold.total).toFixed(2), currency: hold.currency || "EUR",
    verifyUrl: buildVerificationUrl(hold.pnr, passengers[0].lastName),
  };
}
