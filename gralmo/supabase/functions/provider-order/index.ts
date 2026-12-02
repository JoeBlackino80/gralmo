import { mapDuffelOffers, type DuffelOffer } from "../_shared/duffel.ts";
import { bookingGateResponse } from "../_shared/booking-gate.ts";
import {
  buildProviderOrderRequest,
  makeGralmoReference,
  reservationFromProviderOrder,
  type ProviderOrder,
} from "../../../src/lib/provider-booking.ts";
import type { Flight, Passenger } from "../../../src/lib/booking.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, x-client-info, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...cors, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const bookingClosed = bookingGateResponse(Deno.env, cors);
  if (bookingClosed) return bookingClosed;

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
  if (!key) return json({ error: "unauthorized" }, 401);
  let partner = "";
  try {
    const response = await db(
      `partner_keys?key=eq.${encodeURIComponent(key)}&active=eq.true&select=partner&limit=1`,
      { headers: { Accept: "application/vnd.pgrst.object+json" } },
    );
    const row = response.ok ? await response.json().catch(() => null) : null;
    partner = String(row?.partner ?? "");
  } catch {
    partner = "";
  }
  if (!partner) return json({ error: "unauthorized" }, 401);
  void db(`partner_keys?key=eq.${encodeURIComponent(key)}`, {
    method: "PATCH",
    body: JSON.stringify({ last_used_at: new Date().toISOString() }),
  }).catch(() => {});

  const token = Deno.env.get("DUFFEL_ACCESS_TOKEN");
  if (!token) return json({ error: "provider_not_configured" }, 503);
  if (Deno.env.get("DUFFEL_MODE") !== "live") {
    return json({ error: "live_provider_required" }, 503);
  }

  let body: { flight?: Flight; passengers?: Passenger[] };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  const offerId = String(body.flight?.sourceOfferId ?? "");
  const passengers = Array.isArray(body.passengers) ? body.passengers : [];
  if (!offerId || passengers.length < 1 || passengers.length > 9) {
    return json({ error: "invalid_order" }, 400);
  }

  const providerHeaders = {
    Accept: "application/json",
    "Accept-Encoding": "gzip",
    "Content-Type": "application/json",
    "Duffel-Version": "v2",
    Authorization: `Bearer ${token}`,
  };

  let providerFlight: ReturnType<typeof mapDuffelOffers>[number];
  try {
    // Re-fetch by ID. None of the client-supplied fare, schedule or live flags are trusted.
    const response = await fetch(`https://api.duffel.com/air/offers/${encodeURIComponent(offerId)}`, {
      headers: providerHeaders,
      signal: AbortSignal.timeout(15000),
    });
    const payload = await response.json().catch(() => null) as { data?: DuffelOffer } | null;
    if (!response.ok || !payload?.data) return json({ error: "offer_unavailable" }, 409);
    const checkedAt = new Date().toISOString();
    const offers = mapDuffelOffers([payload.data], { pax: passengers.length, liveMode: true, checkedAt });
    if (!offers[0]) return json({ error: "offer_unavailable" }, 409);
    providerFlight = offers[0];
  } catch {
    return json({ error: "provider_unavailable" }, 502);
  }

  if (!providerFlight.bookable) return json({ error: "offer_expired_or_test_mode" }, 409);
  if (!providerFlight.holdEligible) return json({ error: "hold_not_supported" }, 409);

  let orderRequest: ReturnType<typeof buildProviderOrderRequest>;
  try {
    orderRequest = buildProviderOrderRequest(providerFlight, passengers, "hold");
  } catch {
    return json({ error: "invalid_passengers" }, 400);
  }

  let order: ProviderOrder | undefined;
  try {
    const response = await fetch("https://api.duffel.com/air/orders", {
      method: "POST",
      headers: providerHeaders,
      body: JSON.stringify(orderRequest),
      signal: AbortSignal.timeout(25000),
    });
    const payload = await response.json().catch(() => null) as { data?: ProviderOrder } | null;
    if (!response.ok) return json({ error: "provider_order_failed" }, 502);
    order = payload?.data;
  } catch {
    return json({ error: "provider_order_failed" }, 502);
  }

  const reference = makeGralmoReference();
  const createdAt = Date.now();
  let reservation;
  try {
    reservation = reservationFromProviderOrder(order ?? {}, {
      flight: providerFlight,
      passengers,
      reference,
      createdAt,
    });
  } catch {
    return json({
      error: "order_created_mapping_failed",
      reference,
      providerOrderId: order?.id ?? null,
    }, 502);
  }

  const row = {
    code: reservation.code,
    last_name: passengers[0].lastName.trim(),
    snapshot: reservation,
    fare: "light",
    pax: passengers.length,
    total: reservation.total,
    hold_hours: reservation.holdHours,
    hold_until: reservation.holdUntil ? new Date(reservation.holdUntil).toISOString() : null,
    status: reservation.status,
    paid: reservation.paid === true,
    created_at: new Date(createdAt).toISOString(),
  };
  const insert = await db("reservations", { method: "POST", body: JSON.stringify(row) });
  if (!insert.ok) {
    return json({
      error: "order_created_storage_failed",
      reference: reservation.code,
      providerOrderId: reservation.providerOrderId,
      airlinePnr: reservation.airlinePnr,
    }, 500);
  }

  return json({ reservation });
});
