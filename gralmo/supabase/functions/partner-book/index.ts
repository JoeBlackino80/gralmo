// GRALMO air – authenticated partner compatibility endpoint.
// Airport autocomplete and historical reference lookup stay here.
// Current offers come only from Duffel; new airline orders use provider-order.

import AIRPORTS, { type AirportRow } from "./data/airports.ts";
import { buildOfferRequest, mapDuffelOffers, type DuffelOffer } from "../_shared/duffel.ts";
import { bookingGateResponse } from "../_shared/booking-gate.ts";

const KEY_CACHE_TTL = 60_000;
const keyCache = new Map<string, { ok: boolean; at: number }>();

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, x-client-info, apikey",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...cors, "Content-Type": "application/json" },
});

const AIRPORT_IDX = new Map<string, AirportRow>();
for (const airport of AIRPORTS) AIRPORT_IDX.set(airport[0], airport);

function airportOut(row: AirportRow) {
  return {
    code: row[0],
    city: row[1],
    name: row[2],
    country: row[3],
    lat: row[4],
    lon: row[5],
  };
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "database_not_configured" }, 503);
  const db = async (path: string, init?: RequestInit) => fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
      ...(init?.headers ?? {}),
    },
  });

  const key = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  let keyOk = false;
  if (key) {
    const hit = keyCache.get(key);
    if (hit && Date.now() - hit.at < KEY_CACHE_TTL) {
      keyOk = hit.ok;
    } else {
      try {
        const response = await db(
          `partner_keys?key=eq.${encodeURIComponent(key)}&active=eq.true&select=partner&limit=1`,
          { headers: { Accept: "application/vnd.pgrst.object+json" } },
        );
        const row = response.ok ? await response.json().catch(() => null) : null;
        keyOk = Boolean(row?.partner);
        keyCache.set(key, { ok: keyOk, at: Date.now() });
        if (keyOk) {
          void db(`partner_keys?key=eq.${encodeURIComponent(key)}`, {
            method: "PATCH",
            body: JSON.stringify({ last_used_at: new Date().toISOString() }),
          }).catch(() => {});
        }
      } catch {
        keyOk = false;
      }
    }
  }
  if (!keyOk) return json({ error: "unauthorized" }, 401);

  if (req.method === "GET") {
    const url = new URL(req.url);
    const q = (url.searchParams.get("q") ?? "").trim();
    if (q) {
      const clean = q.replace(/[%_,()]/g, "").slice(0, 40);
      if (clean.length < 2) return json({ airports: [] });
      const low = clean.toLowerCase();
      const out: { code: string; city: string; name: string; country: string }[] = [];
      let exact = -1;
      for (const airport of AIRPORTS) {
        const code = airport[0].toLowerCase();
        const city = airport[1].toLowerCase();
        const name = airport[2].toLowerCase();
        const rank = code === low ? 0 : code.startsWith(low) ? 1 : city.startsWith(low) ? 2 :
          city.includes(low) || name.includes(low) ? 3 : -1;
        if (rank < 0) continue;
        const item = { code: airport[0], city: airport[1], name: airport[2], country: airport[3] };
        if (rank === 0) {
          out.unshift(item);
          exact++;
        } else if (rank === 1 && out.length < 8) {
          out.splice(exact + 1, 0, item);
        } else if (out.length < 24) {
          out.push(item);
        }
        if (out.length >= 24) break;
      }
      return json({ airports: out.slice(0, 8) });
    }

    const offerId = (url.searchParams.get("offerId") ?? "").trim();
    if (offerId) {
      const pax = Number(url.searchParams.get("pax") ?? 1);
      if (!/^off_[A-Za-z0-9_-]{3,115}$/.test(offerId) || !Number.isInteger(pax) || pax < 1 || pax > 9) {
        return json({ error: "invalid_offer" }, 400);
      }
      const token = Deno.env.get("DUFFEL_ACCESS_TOKEN");
      if (!token) return json({ error: "provider_not_configured" }, 503);
      const liveMode = Deno.env.get("DUFFEL_MODE") === "live";
      const checkedAt = new Date().toISOString();
      try {
        const response = await fetch(`https://api.duffel.com/air/offers/${encodeURIComponent(offerId)}`, {
          headers: {
            Accept: "application/json",
            "Accept-Encoding": "gzip",
            "Duffel-Version": "v2",
            Authorization: `Bearer ${token}`,
          },
          signal: AbortSignal.timeout(15000),
        });
        const payload = await response.json().catch(() => null) as { data?: DuffelOffer } | null;
        if (!response.ok || !payload?.data) return json({ error: "offer_unavailable" }, 409);
        const flight = mapDuffelOffers([payload.data], { pax, liveMode, checkedAt })[0];
        if (!flight?.bookable) return json({ error: "offer_unavailable" }, 409);
        return json({ flight, live: liveMode, source: "duffel", sourceCheckedAt: checkedAt });
      } catch {
        return json({ error: "provider_unavailable" }, 502);
      }
    }

    const from = (url.searchParams.get("from") ?? "").toUpperCase().trim();
    const to = (url.searchParams.get("to") ?? "").toUpperCase().trim();
    const date = url.searchParams.get("date") ?? "";
    const pax = Number(url.searchParams.get("pax") ?? 1);
    if (from || to || date) {
      if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || from === to)
        return json({ error: "invalid: from,to (IATA)" }, 400);
      if (!validDate(date)) return json({ error: "invalid: date" }, 400);
      if (!Number.isInteger(pax) || pax < 1 || pax > 9) return json({ error: "invalid: pax" }, 400);
      const fromRow = AIRPORT_IDX.get(from);
      const toRow = AIRPORT_IDX.get(to);
      if (!fromRow || !toRow) return json({ error: "airport_not_served" }, 404);

      const token = Deno.env.get("DUFFEL_ACCESS_TOKEN");
      if (!token) return json({ error: "provider_not_configured" }, 503);
      const liveMode = Deno.env.get("DUFFEL_MODE") === "live";
      const checkedAt = new Date().toISOString();
      try {
        const response = await fetch(
          "https://api.duffel.com/air/offer_requests?return_offers=true&supplier_timeout=10000",
          {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Accept-Encoding": "gzip",
              "Content-Type": "application/json",
              "Duffel-Version": "v2",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(buildOfferRequest({ from, to, date, pax })),
            signal: AbortSignal.timeout(20000),
          },
        );
        const payload = await response.json().catch(() => null) as {
          data?: { offers?: DuffelOffer[] };
        } | null;
        if (!response.ok) return json({ error: "provider_request_failed" }, 502);
        const flights = mapDuffelOffers(payload?.data?.offers ?? [], { pax, liveMode, checkedAt });
        return json({
          from: airportOut(fromRow),
          to: airportOut(toRow),
          date,
          flights,
          live: liveMode,
          source: "duffel",
          sourceCheckedAt: checkedAt,
        });
      } catch {
        return json({ error: "provider_unavailable" }, 502);
      }
    }

    const reference = (url.searchParams.get("pnr") ?? "").toUpperCase().trim();
    const lastName = (url.searchParams.get("lastName") ?? "").trim();
    if (!reference || !lastName) return json({ error: "missing_params" }, 400);
    const response = await db(
      `reservations?code=eq.${encodeURIComponent(reference)}&select=*&limit=1`,
      { headers: { Accept: "application/vnd.pgrst.object+json" } },
    );
    if (!response.ok) return json({ error: "db_error" }, 500);
    const row = await response.json().catch(() => null);
    if (!row || String(row.last_name ?? "").trim().toLowerCase() !== lastName.toLowerCase()) {
      return json({ error: "not_found" }, 404);
    }
    const stored = row.snapshot && typeof row.snapshot === "object" ? row.snapshot : {};
    const verifiedFlight = stored.snapshot && typeof stored.snapshot === "object" ? stored.snapshot : stored;
    const verifiedPassengers = Array.isArray(stored.passengers) ? stored.passengers : undefined;
    return json({
      pnr: row.code,
      airlinePnr: stored.airlinePnr ?? null,
      providerOrderId: stored.providerOrderId ?? null,
      recordType: stored.recordType ?? row.record_type ?? null,
      status: row.status,
      holdUntil: row.hold_until,
      createdAt: stored.createdAt ?? row.created_at ?? null,
      total: row.total,
      currency: stored.currency ?? "EUR",
      pax: row.pax,
      paid: Boolean(row.paid),
      flight: verifiedFlight,
      passengers: verifiedPassengers,
    });
  }

  if (req.method !== "POST") return json({ error: "method" }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  // Legacy local cancellation is retained only for historical non-provider rows.
  if (body.action === "cancel") {
    const reference = String(body.pnr ?? "").toUpperCase().trim();
    const lastName = String(body.lastName ?? "").trim();
    if (!reference || !lastName) return json({ error: "missing_params" }, 400);
    const current = await db(
      `reservations?code=eq.${encodeURIComponent(reference)}&last_name=ilike.${encodeURIComponent(lastName)}&select=status,snapshot&limit=1`,
      { headers: { Accept: "application/vnd.pgrst.object+json" } },
    );
    const row = current.ok ? await current.json().catch(() => null) : null;
    if (!row) return json({ error: "not_found" }, 404);
    if (row.status !== "active") return json({ error: "not_active", status: row.status }, 409);
    if (row.snapshot?.providerOrderId) return json({ error: "provider_cancellation_required" }, 409);
    const updated = await db(
      `reservations?code=eq.${encodeURIComponent(reference)}&last_name=ilike.${encodeURIComponent(lastName)}&status=eq.active`,
      { method: "PATCH", body: JSON.stringify({ status: "cancelled" }) },
    );
    if (!updated.ok) return json({ error: "db_error" }, 500);
    return json({ pnr: reference, status: "cancelled" });
  }

  const bookingClosed = bookingGateResponse(Deno.env, cors);
  if (bookingClosed) return bookingClosed;

  // A client-provided schedule or fare is never enough to create an airline order.
  // The selected offer must be re-fetched and validated by provider-order.
  const flight = body.flight as { sourceOfferId?: string } | undefined;
  if (flight?.sourceOfferId) {
    return json({
      error: "provider_offer_required",
      orderEndpoint: "/functions/v1/provider-order",
    }, 409);
  }
  return json({ error: "provider_offer_required" }, 409);
});
