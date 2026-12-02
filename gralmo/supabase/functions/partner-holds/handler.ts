import { mapDuffelOffers, type DuffelOffer } from "../_shared/duffel.ts";
import { hashInternalHoldRequest, internalHoldResponse, makeInternalHoldSnapshot, parseInternalHoldInput } from "../_shared/internal-holds.ts";

export interface PartnerHoldDeps {
  env: { get(key: string): string | undefined };
  fetchFn: typeof fetch;
  now: () => number;
  reference: () => string;
}
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, x-client-info, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { ...cors, "Content-Type": "application/json" } });

export async function handlePartnerHold(req: Request, deps: PartnerHoldDeps): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const url = deps.env.get("SUPABASE_URL"); const service = deps.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !service) return json({ error: "database_not_configured" }, 503);
  const db = (path: string, init: RequestInit = {}) => deps.fetchFn(`${url}/rest/v1/${path}`, { ...init, headers: {
    apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", Prefer: "return=minimal", ...(init.headers ?? {}),
  } });
  const key = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!key) return json({ error: "unauthorized" }, 401);
  const auth = await db(`partner_keys?key=eq.${encodeURIComponent(key)}&active=eq.true&select=partner&limit=1`, { headers: { Accept: "application/vnd.pgrst.object+json" } });
  const partner = auth.ok ? String((await auth.json().catch(() => null))?.partner ?? "") : "";
  if (!partner) return json({ error: "unauthorized" }, 401);

  let input;
  try { input = parseInternalHoldInput(await req.json()); }
  catch (error) { return json({ error: error instanceof Error ? error.message : "invalid_hold" }, 400); }
  const requestHash = await hashInternalHoldRequest(input);
  const lookup = `reservations?partner=eq.${encodeURIComponent(partner)}&external_order_id=eq.${encodeURIComponent(input.externalOrderId)}&select=*&limit=1`;
  const existingResponse = await db(lookup, { headers: { Accept: "application/vnd.pgrst.object+json" } });
  if (!existingResponse.ok && existingResponse.status !== 406) return json({ error: "db_error" }, 500);
  const existing = existingResponse.ok ? await existingResponse.json().catch(() => null) : null;
  if (existing) {
    if (existing.request_hash !== requestHash) return json({ error: "idempotency_conflict" }, 409);
    return json(internalHoldResponse(existing.snapshot));
  }
  const token = deps.env.get("DUFFEL_ACCESS_TOKEN");
  if (!token) return json({ error: "provider_not_configured" }, 503);
  if (deps.env.get("DUFFEL_MODE") !== "live") return json({ error: "live_provider_required" }, 503);

  let flight;
  try {
    const response = await deps.fetchFn(`https://api.duffel.com/air/offers/${encodeURIComponent(input.sourceOfferId)}`, {
      headers: { Accept: "application/json", "Duffel-Version": "v2", Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000),
    });
    const payload = await response.json().catch(() => null) as { data?: DuffelOffer } | null;
    if (!response.ok || !payload?.data) return json({ error: "offer_unavailable" }, 409);
    const checkedAt = new Date(deps.now()).toISOString();
    flight = mapDuffelOffers([payload.data], { pax: input.passengers.length, liveMode: true, checkedAt })[0];
  } catch { return json({ error: "provider_unavailable" }, 502); }
  if (!flight?.bookable) return json({ error: "offer_unavailable" }, 409);

  const createdAt = deps.now();
  for (let attempt = 0; attempt < 5; attempt++) {
    const snapshot = makeInternalHoldSnapshot({ input, flight, reference: deps.reference(), createdAt });
    const row = {
      code: snapshot.code, last_name: input.passengers[0].lastName, snapshot, fare: "light", pax: input.passengers.length,
      total: snapshot.total, hold_hours: input.holdHours, hold_until: new Date(snapshot.holdUntil).toISOString(),
      status: "active", paid: true, created_at: new Date(createdAt).toISOString(),
      record_type: "internal_hold", partner, external_order_id: input.externalOrderId, request_hash: requestHash,
    };
    const insert = await db("reservations", { method: "POST", body: JSON.stringify(row) });
    if (insert.ok) return json(internalHoldResponse(snapshot));
    const racedResponse = await db(lookup, { headers: { Accept: "application/vnd.pgrst.object+json" } });
    const raced = racedResponse.ok ? await racedResponse.json().catch(() => null) : null;
    if (raced) {
      if (raced.request_hash !== requestHash) return json({ error: "idempotency_conflict" }, 409);
      return json(internalHoldResponse(raced.snapshot));
    }
  }
  return json({ error: "db_error" }, 500);
}
