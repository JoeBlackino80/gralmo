// GRALMO air – partner-hotels (Supabase Edge Function) verzia 2
// Hotelový hold engine – zrkadlo partner-book, ale pre hotely.
// POST: vytvorí hotelový hold (7/14/31 dní) pre partnera
//       body.action === "cancel" → zruší hold (code + lastName)
// GET:  ?code=&lastName=                    → overí hold
//       ?city=&checkin=&checkout=&guests=   → vyhľadá hotely v meste
// Auth: partner_keys kľúč s rozsahom scope ('hotels' alebo 'both'; NULL = both).
// Webhooky: hotel.hold.created / hotel.hold.cancelled (HMAC podpis rovnako
//           ako pri letenkách).
// Hold plány: 7 dní = €7.90, 14 dní = €21.90, 31 dní = €35.90.
// PACK: ak je v tele uvedené flightPnr (existujúca letenková rezervácia/hold),
//       hotelový poplatok je polovičný (€3.95 / €10.95 / €17.95).
// DÔLEŽITÉ: hotelový hold je VÝHRADNE hold rezervácie – nie je to zaplatená
// rezervácia izby. Partner to musí uvádzať všade (web, e-mail, PDF).

import { bookingGateResponse } from "../_shared/booking-gate.ts";

// hold dĺžky v hodinách: 7 dní, 14 dní, 31 dní
const HOLD_FEES: Record<number, number> = { 168: 7.9, 336: 21.9, 744: 35.9 };
const HOLD_OK = [168, 336, 744];
const EMAIL_ENDPOINT = "https://gralmo.com/booking-email.php";
const KEY_CACHE_TTL = 60_000;

// cache: key -> { ok, partner, scope, at }
const keyCache = new Map<
  string,
  { ok: boolean; partner: string | null; scope: string; at: number }
>();

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, content-type, x-client-info, apikey",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

function makeCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const arr = new Uint32Array(6);
  crypto.getRandomValues(arr);
  for (let i = 0; i < 6; i++) code += chars[arr[i] % chars.length];
  return `H${code}`;
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dateRe = /^\d{4}-\d{2}-\d{2}$/;
const nightsBetween = (a: string, b: string) =>
  Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const db = async (path: string, init?: RequestInit) =>
    fetch(`${supabaseUrl}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
        ...(init?.headers ?? {}),
      },
    });

  const hmacSign = async (secret: string, timestamp: string, body: string) => {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sig = await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(`${timestamp}.${body}`)
    );
    return Array.from(new Uint8Array(sig), (b) =>
      b.toString(16).padStart(2, "0")
    ).join("");
  };

  const dispatchWebhook = async (
    event: string,
    payload: Record<string, unknown>
  ) => {
    try {
      const subs = await db(
        "webhook_subscriptions?active=eq.true&select=partner,url,secret,events"
      );
      if (!subs.ok) return;
      const list = (await subs.json().catch(() => [])) as {
        partner: string;
        url: string;
        secret: string;
        events: string[];
      }[];
      for (const s of list) {
        if (!Array.isArray(s.events) || !s.events.includes(event)) continue;
        const mark = await db("webhook_deliveries", {
          method: "POST",
          body: JSON.stringify({ event, pnr: payload.code, url: s.url }),
        });
        if (!mark.ok) continue;
        let status = 0;
        let ok = false;
        try {
          const body = JSON.stringify({ event, ...payload, secret: s.secret });
          const timestamp = String(Date.now());
          const signature = await hmacSign(s.secret, timestamp, body);
          const r = await fetch(s.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-GRALMO-Timestamp": timestamp,
              "X-GRALMO-Signature": signature,
            },
            body,
            signal: AbortSignal.timeout(10000),
          });
          status = r.status;
          ok = r.ok;
        } catch {
          ok = false;
        }
        void db(
          `webhook_deliveries?event=eq.${event}&pnr=eq.${payload.code}&url=eq.${encodeURIComponent(s.url)}`,
          { method: "PATCH", body: JSON.stringify({ status, ok }) }
        ).catch(() => {});
      }
    } catch {
      /* webhooky nie sú kritické */
    }
  };

  // ─── Auth: partner kľúč + rozsah (scope) ────────────────────────────────
  const auth = req.headers.get("Authorization") ?? "";
  const key = auth.replace(/^Bearer\s+/i, "").trim();

  let authInfo: { ok: boolean; partner: string | null; scope: string } = {
    ok: false,
    partner: null,
    scope: "both",
  };
  if (key) {
    const hit = keyCache.get(key);
    if (hit && Date.now() - hit.at < KEY_CACHE_TTL) {
      authInfo = { ok: hit.ok, partner: hit.partner, scope: hit.scope };
    } else {
      try {
        const r = await db(
          `partner_keys?key=eq.${encodeURIComponent(key)}&active=eq.true&select=partner,scope&limit=1`,
          { headers: { Accept: "application/vnd.pgrst.object+json" } }
        );
        const row = r.ok ? await r.json().catch(() => null) : null;
        const ok = Boolean(row && row.partner);
        const scope = (row?.scope ?? "both") as string;
        authInfo = { ok, partner: ok ? row.partner : null, scope };
        keyCache.set(key, { ...authInfo, at: Date.now() });
        if (ok) {
          void db(`partner_keys?key=eq.${encodeURIComponent(key)}`, {
            method: "PATCH",
            body: JSON.stringify({ last_used_at: new Date().toISOString() }),
          }).catch(() => {});
        }
      } catch {
        authInfo = { ok: false, partner: null, scope: "both" };
      }
    }
  }
  if (!authInfo.ok) return json({ error: "unauthorized" }, 401);
  if (authInfo.scope !== "both" && authInfo.scope !== "hotels") {
    return json({ error: "forbidden: key scope does not include hotels" }, 403);
  }

  // ─── GET: hotel search alebo hold check ─────────────────────────────────
  if (req.method === "GET") {
    const url = new URL(req.url);
    const city = (url.searchParams.get("city") ?? "").trim();
    const checkin = url.searchParams.get("checkin") ?? "";
    const checkout = url.searchParams.get("checkout") ?? "";
    const guests = Number(url.searchParams.get("guests") ?? 2);

    if (city) {
      if (!dateRe.test(checkin) || !dateRe.test(checkout))
        return json({ error: "invalid: checkin,checkout (YYYY-MM-DD)" }, 400);
      const nights = nightsBetween(checkin, checkout);
      if (nights < 1 || nights > 30)
        return json({ error: "invalid: stay must be 1–30 nights" }, 400);
      if (!Number.isFinite(guests) || guests < 1 || guests > 9)
        return json({ error: "invalid: guests (1–9)" }, 400);

      const hr = await db(
        `hotels?city=ilike.${encodeURIComponent(city)}&active=eq.true&select=id,name,city,country,stars,area,address,phone,base_price,lat,lon,website&order=stars.desc&limit=24`
      );
      if (!hr.ok) return json({ error: "db_error" }, 500);
      const hotels = (await hr.json().catch(() => [])) as {
        id: number;
        name: string;
        city: string;
        country: string;
        stars: number;
        area: string;
        address: string;
        phone: string;
        base_price: number;
        lat: number | null;
        lon: number | null;
        website: string | null;
      }[];

      const results = hotels.map((h) => {
        // deterministický jitter ceny per hotel+termín (rovnaký generátor ako letenky)
        const rand = mulberry32(hashString(`${h.id}-${checkin}-${checkout}`));
        const jitter = 0.9 + rand() * 0.3;
        const pricePerNight = Math.round(h.base_price * jitter);
        const available = rand() > 0.08;
        return {
          id: h.id,
          name: h.name,
          city: h.city,
          country: h.country,
          stars: h.stars,
          area: h.area,
          address: h.address ?? "",
          phone: h.phone ?? "",
          lat: h.lat ?? null,
          lon: h.lon ?? null,
          website: h.website ?? "",
          checkin,
          checkout,
          nights,
          pricePerNight,
          totalStay: pricePerNight * nights,
          available,
        };
      });

      return json({ city, checkin, checkout, guests, nights, hotels: results });
    }

    // overenie holdu
    const code = (url.searchParams.get("code") ?? "").toUpperCase().trim();
    const lastName = (url.searchParams.get("lastName") ?? "").trim();
    if (!code || !lastName) return json({ error: "missing_params" }, 400);

    const r = await db(
      `hotel_holds?code=eq.${encodeURIComponent(code)}&select=*&limit=1`,
      { headers: { Accept: "application/vnd.pgrst.object+json" } }
    );
    if (!r.ok) return json({ error: "db_error" }, 500);
    const row = await r.json().catch(() => null);
    if (
      !row ||
      (row.last_name ?? "").trim().toLowerCase() !== lastName.toLowerCase()
    ) {
      return json({ error: "not_found" }, 404);
    }
    return json({
      code: row.code,
      status: row.status,
      holdUntil: row.hold_until,
      total: row.total,
      rooms: row.rooms,
      guests: row.guests ? (row.guests as unknown[]).length : 0,
      paid: Boolean((row as { paid?: boolean }).paid),
      hotel: (row.snapshot as { name?: string; city?: string }) ?? {},
      checkin: row.checkin,
      checkout: row.checkout,
    });
  }

  if (req.method !== "POST") return json({ error: "method" }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  // ─── POST action=cancel: zrušenie holdu ─────────────────────────────────
  if (body.action === "cancel") {
    const code = String(body.code ?? "").toUpperCase().trim();
    const lastName = String(body.lastName ?? "").trim();
    if (!code || !lastName) return json({ error: "missing_params" }, 400);
    const r = await db(
      `hotel_holds?code=eq.${encodeURIComponent(code)}&last_name=ilike.${encodeURIComponent(lastName)}&status=eq.active`,
      { method: "PATCH", body: JSON.stringify({ status: "cancelled" }) }
    );
    if (!r.ok) return json({ error: "db_error" }, 500);
    const chk = await db(
      `hotel_holds?code=eq.${encodeURIComponent(code)}&select=status&limit=1`,
      { headers: { Accept: "application/vnd.pgrst.object+json" } }
    );
    const row = chk.ok ? await chk.json().catch(() => null) : null;
    if (!row) return json({ error: "not_found" }, 404);
    if (row.status !== "cancelled")
      return json({ error: "not_active", status: row.status }, 409);
    void dispatchWebhook("hotel.hold.cancelled", { code, status: "cancelled" });
    return json({ code, status: "cancelled" });
  }

  const bookingClosed = bookingGateResponse(Deno.env, cors);
  if (bookingClosed) return bookingClosed;

  // ─── POST: vytvorenie hotelového holdu ──────────────────────────────────
  const hotel = body.hotel as
    | { id?: number; name?: string; city?: string; pricePerNight?: number }
    | undefined;
  const checkin = String(body.checkin ?? "");
  const checkout = String(body.checkout ?? "");
  const rooms = Number(body.rooms ?? 1);
  const holdHours = Number(body.holdHours);
  const guests = body.guests as
    | { firstName?: string; lastName?: string; email?: string; phone?: string }[]
    | undefined;

  const errs: string[] = [];
  if (!hotel?.id || !Number.isFinite(Number(hotel.id))) errs.push("hotel.id");
  if (!hotel?.name) errs.push("hotel.name");
  if (!Number.isFinite(Number(hotel?.pricePerNight)) || Number(hotel?.pricePerNight) < 0)
    errs.push("hotel.pricePerNight");
  if (!dateRe.test(checkin)) errs.push("checkin");
  if (!dateRe.test(checkout)) errs.push("checkout");
  if (dateRe.test(checkin) && dateRe.test(checkout)) {
    const nights = nightsBetween(checkin, checkout);
    if (nights < 1 || nights > 30) errs.push("stay (1–30 nights)");
  }
  if (!Number.isFinite(rooms) || rooms < 1 || rooms > 4) errs.push("rooms (1–4)");
  if (!HOLD_OK.includes(holdHours)) errs.push("holdHours");
  if (!Array.isArray(guests) || guests.length < 1 || guests.length > 9)
    errs.push("guests");
  if (errs.length) return json({ error: `invalid: ${errs.join(", ")}` }, 400);

  const g = guests!;
  const nights = nightsBetween(checkin, checkout);
  const pricePerNight = Number(hotel!.pricePerNight);

  // Obohatenie z DB: úplné údaje o hoteli (adresa, telefón, area, country)
  let hotelRow: {
    name?: string; city?: string; country?: string; stars?: number;
    area?: string; address?: string; phone?: string;
    lat?: number | null; lon?: number | null; website?: string | null;
  } = {};
  try {
    const hr = await db(
      `hotels?id=eq.${encodeURIComponent(String(hotel!.id))}&active=eq.true&select=name,city,country,stars,area,address,phone,lat,lon,website&limit=1`,
      { headers: { Accept: "application/vnd.pgrst.object+json" } }
    );
    if (hr.ok) hotelRow = (await hr.json().catch(() => null)) ?? {};
  } catch { /* fallback na údaje z tela požiadavky */ }

  // ─── PACK zľava: hotel hold k existujúcej letenke = polovičný poplatok ──
  // Partner pošle flightPnr (letenkový hold/rezervácia v tabuľke reservations).
  // Ak PNR existuje a je aktívny, hotelový hold poplatok sa zníži na polovicu.
  const flightPnr = String(body.flightPnr ?? "").toUpperCase().trim();
  let packDiscount = false;
  if (flightPnr) {
    const fr = await db(
      `reservations?code=eq.${encodeURIComponent(flightPnr)}&status=eq.active&select=code&limit=1`,
      { headers: { Accept: "application/vnd.pgrst.object+json" } }
    );
    const frow = fr.ok ? await fr.json().catch(() => null) : null;
    if (!frow) return json({ error: "flight_pnr_not_found_or_not_active" }, 400);
    packDiscount = true;
  }

  const fullFee = HOLD_FEES[holdHours];
  const holdFee = packDiscount ? Math.round(fullFee / 2 * 100) / 100 : fullFee;
  const total = Math.round(pricePerNight * nights * rooms + holdFee);
  const code = makeCode();
  const createdAt = new Date();
  const holdUntil = new Date(createdAt.getTime() + holdHours * 3600 * 1000);

  const snapshot = {
    id: `hotel-${hotel!.id}-${code}`,
    type: "hotel",
    name: hotelRow.name ?? hotel!.name,
    city: hotelRow.city ?? hotel!.city ?? "",
    country: hotelRow.country ?? "",
    stars: Number(hotelRow.stars ?? (hotel as { stars?: number }).stars ?? 0),
    area: hotelRow.area ?? (hotel as { area?: string }).area ?? "",
    address: hotelRow.address ?? "",
    phone: hotelRow.phone ?? "",
    lat: hotelRow.lat ?? null,
    lon: hotelRow.lon ?? null,
    website: hotelRow.website ?? "",
    checkin,
    checkout,
    nights,
    pricePerNight,
    rooms,
    holdType: "hold_only",
    holdNotice:
      "Hold reservation only – this is NOT a paid hotel booking. Room is held until the hold expiry.",
    pack: packDiscount
      ? { flightPnr, discount: "50%", fee: holdFee }
      : null,
  };

  const row = {
    code,
    last_name: g[0].lastName ?? "",
    snapshot,
    guests: g,
    rooms,
    checkin,
    checkout,
    total,
    hold_hours: holdHours,
    hold_until: holdUntil.toISOString(),
    status: "active",
    paid: false,
    partner: authInfo.partner ?? "",
    created_at: createdAt.toISOString(),
  };

  const ins = await db("hotel_holds", { method: "POST", body: JSON.stringify(row) });
  if (!ins.ok) {
    const detail = await ins.text().catch(() => "");
    return json({ error: "db_insert_failed", detail: detail.slice(0, 200) }, 500);
  }

  // Potvrdzovací e-mail (zlyhanie nezruší hold)
  const lead = g[0];
  if (lead.email) {
    try {
      await fetch(EMAIL_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "hotel",
          pnr: code,
          firstName: lead.firstName ?? "",
          lastName: lead.lastName ?? "",
          email: lead.email,
          hotelName: hotel!.name,
          city: hotel!.city ?? "",
          checkin,
          checkout,
          rooms,
          total: `€${total}`,
          holdHours,
          holdFee,
          holdType: "hold_only",
          packDiscount: packDiscount ? `with flight ${flightPnr} (-50% fee)` : "",
          holdUntil: holdUntil.toISOString().slice(0, 16).replace("T", " "),
        }),
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      // e-mail nie je kritický
    }
  }

  void dispatchWebhook("hotel.hold.created", {
    code,
    status: "active",
    holdUntil: holdUntil.toISOString(),
    total,
    rooms,
    guests: g.length,
    hotel: hotel!.name,
    city: hotel!.city ?? "",
    checkin,
    checkout,
    holdHours,
    holdFee,
    holdType: "hold_only",
    pack: packDiscount ? { flightPnr, fee: holdFee } : null,
    partner: authInfo.partner ?? "",
  });

  return json({
    code,
    status: "active",
    holdUntil: holdUntil.toISOString(),
    total,
    rooms,
    guests: g.length,
  });
});
