import { buildOfferRequest, mapDuffelOffers, type DuffelOffer } from "../_shared/duffel.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, x-client-info, apikey, prefer",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...cors, "Content-Type": "application/json" },
});

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let body: { from?: unknown; to?: unknown; date?: unknown; pax?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  const from = String(body.from ?? "").trim().toUpperCase();
  const to = String(body.to ?? "").trim().toUpperCase();
  const date = String(body.date ?? "");
  const pax = Number(body.pax);
  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || from === to ||
      !validDate(date) || !Number.isInteger(pax) || pax < 1 || pax > 9) {
    return json({ error: "invalid_search" }, 400);
  }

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
    return json({ flights, live: liveMode, source: "duffel", sourceCheckedAt: checkedAt });
  } catch {
    return json({ error: "provider_unavailable" }, 502);
  }
});
