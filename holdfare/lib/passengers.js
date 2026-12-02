const clean = (value, max) => String(value ?? "").trim().slice(0, max);
export function passengersFromBody(body) {
  const rows = new Map();
  for (const [key, value] of Object.entries(body ?? {})) {
    const match = key.match(/^pax\[(\d+)\]\[(firstName|lastName|nationality)\]$/);
    if (!match || Number(match[1]) > 8) continue;
    const row = rows.get(Number(match[1])) ?? {};
    row[match[2]] = clean(value, match[2] === "nationality" ? 2 : 60);
    rows.set(Number(match[1]), row);
  }
  return [...rows.entries()].sort(([a], [b]) => a - b).map(([, p], index) => ({
    firstName: clean(p.firstName, 60), lastName: clean(p.lastName, 60),
    nationality: clean(p.nationality, 2).toUpperCase(),
    email: index === 0 ? clean(body.email, 120) : "", phone: index === 0 ? clean(body.phone, 20) : "",
  }));
}
export function passengersFromOrder(p) {
  const stored = Array.isArray(p?.passengers) && p.passengers.length
    ? p.passengers
    : Array.isArray(p?.pax) && p.pax.length ? p.pax : null;
  const list = stored ?? [{ firstName: p?.firstName, lastName: p?.lastName, nationality: p?.nationality }];
  return list.map((passenger, index) => ({
    firstName: clean(passenger.firstName, 60),
    lastName: clean(passenger.lastName, 60),
    nationality: clean(passenger.nationality, 2).toUpperCase(),
    email: clean(index === 0 ? passenger.email || p?.email : passenger.email, 120),
    phone: clean(index === 0 ? passenger.phone || p?.phone : passenger.phone, 20),
  }));
}
