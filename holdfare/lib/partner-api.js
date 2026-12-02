// ─── holdfare.com – B2B Partner API (/api/v1) ────────────────────────────────
// Auth: hlavička X-Partner-Key (porovnanie v konštantnom čase). Veľkoobchodné
// ceny per partner (tabuľka partner_keys). Bez Stripe – partner platí faktúrou
// / predplatenými balíkmi, hold sa vytvorí okamžite.
// Idempotentnosť: voliteľná hlavička/pole Idempotency-Key.

import express, { Router } from "express";
import crypto from "node:crypto";
import { db, createOrder, getOrder, setOrderStatus, logEvent, logSentEmail, saveOrderHoldSnapshot } from "./db.js";
import * as gralmo from "./gralmo.js";
import { sendItinerary } from "./mail.js";
import { hotelPdf } from "./pdf-hotel.js";
import { mapPng } from "./map.js";
import { holdConfirmHtml, hotelConfirmHtml, refundHtml, referralHtml } from "./mail-html.js";
import { t, LANGS } from "./i18n.js";
import { makeHoldView } from "./hold-view.js";
import { buildVerificationUrl } from "./verification-link.js";
import { gralmoFlightNumber } from "./gralmo-flight-number.js";

const HELP_EMAIL = process.env.HELP_EMAIL ?? "help@holdfare.com";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PLAN_HOURS = { "72h": 72, "7d": 168, "21d": 504 };
const HPLAN_HOURS = { "7d": 168, "14d": 336, "31d": 744 };
const IATA_RE = /^[A-Z]{3}$/;

db.exec(`
  CREATE TABLE IF NOT EXISTS partner_keys (
    key TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    contact_email TEXT,
    flight_cents INTEGER NOT NULL DEFAULT 490,
    hotel_cents INTEGER NOT NULL DEFAULT 190,
    pack_cents INTEGER NOT NULL DEFAULT 590,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// ─── Auth + jednoduchý rate limit ────────────────────────────────────────────
const hits = new Map(); // key -> { count, reset }
function rateLimited(key) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) {
    hits.set(key, { count: 1, reset: now + 60_000 });
    return false;
  }
  h.count += 1;
  return h.count > 30; // 30 req/min na kľúč
}

function auth(req, res, next) {
  const sent = String(req.headers["x-partner-key"] ?? "");
  if (!sent) return res.status(401).json({ error: "missing_api_key", message: "Send the X-Partner-Key header." });
  if (rateLimited(sent)) return res.status(429).json({ error: "rate_limited" });
  const rows = db.prepare(`SELECT * FROM partner_keys WHERE active = 1`).all();
  const partner = rows.find((r) => {
    const a = Buffer.from(String(r.key));
    const b = Buffer.from(sent);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  });
  if (!partner) return res.status(401).json({ error: "invalid_api_key" });
  req.partner = partner;
  next();
}

const router = Router();
router.use(express.json({ limit: "32kb" }));
router.use(auth);

// ─── Validácia vstupu ────────────────────────────────────────────────────────
function cleanPassengers(raw) {
  const list = Array.isArray(raw) ? raw.slice(0, 9) : [];
  const out = [];
  for (const p of list) {
    const firstName = String(p.firstName ?? "").trim().slice(0, 60);
    const lastName = String(p.lastName ?? "").trim().slice(0, 60);
    const nationality = String(p.nationality ?? "").toUpperCase().trim().slice(0, 2);
    const email = String(p.email ?? "").trim().slice(0, 120);
    if (!firstName || !lastName) return { error: "passenger_name_required" };
    if (!/^[A-Z]{2}$/.test(nationality)) return { error: "passenger_nationality_invalid" };
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "passenger_email_invalid" };
    out.push({
      firstName, lastName, nationality,
      email: email || undefined,
      phone: String(p.phone ?? "").trim().slice(0, 20) || undefined,
    });
  }
  if (!out.length) return { error: "passengers_required" };
  return { passengers: out };
}

function validFutureDate(d, minDays = 1, maxDays = 330) {
  if (!DATE_RE.test(d)) return false;
  const t = new Date(d + "T00:00:00Z").getTime();
  const now = Date.now();
  return t >= now + (minDays - 1) * 86400000 && t <= now + maxDays * 86400000;
}

// ─── GET /api/v1 – verejný popis API (bez kľúča) ─────────────────────────────
export function partnerApiInfo(req, res) {
  res.json({
    name: "HoldFare Partner API",
    version: "1",
    auth: "X-Partner-Key header",
    endpoints: {
      "POST /api/v1/holds": "Create a flight / hotel / pack hold at wholesale price. Returns PNR immediately.",
      "GET  /api/v1/holds/:pnr": "Check status of a hold created via this API.",
    },
    plans: { flight: Object.keys(PLAN_HOURS), hotel: Object.keys(HPLAN_HOURS) },
    docs: "https://holdfare.com/partners",
  });
}

// ─── POST /api/v1/holds ──────────────────────────────────────────────────────
router.post("/holds", async (req, res) => {
  const b = req.body ?? {};
  const type = String(b.type ?? "flight");
  const plan = String(b.plan ?? "72h");
  const hPlan = String(b.hPlan ?? "7d");
  const idem = String(req.headers["idempotency-key"] ?? b.idempotencyKey ?? "").trim().slice(0, 80);

  // Idempotentnosť: rovnaký kľúč → rovnaká odpoveď, nič sa nevytvorí znova
  if (idem) {
    const prev = db.prepare(
      `SELECT id FROM orders WHERE source = ? AND json_extract(payload,'$.idempotencyKey') = ? ORDER BY created_at DESC LIMIT 1`
    ).get(`partner:${req.partner.name}`, idem);
    if (prev) {
      const o = getOrder(prev.id);
      return res.status(200).json(orderJson(o));
    }
  }

  if (type !== "flight" && type !== "hotel" && type !== "pack")
    return res.status(400).json({ error: "invalid_type", allowed: ["flight", "hotel", "pack"] });

  const { passengers, error: paxErr } = cleanPassengers(b.passengers);
  if (paxErr) return res.status(400).json({ error: paxErr });
  const contactEmail = String(b.contactEmail ?? passengers[0].email ?? "").trim().slice(0, 120);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contactEmail))
    return res.status(400).json({ error: "contact_email_required" });
  if (!passengers[0].email) passengers[0].email = contactEmail;

  const orderId = (type === "hotel" ? "hh_" : "hf_") + crypto.randomBytes(9).toString("hex");
  const base = {
    type, partner: req.partner.name, lang: "en", idempotencyKey: idem || null,
    firstName: passengers[0].firstName, lastName: passengers[0].lastName,
    nationality: passengers[0].nationality, email: contactEmail,
    phone: passengers[0].phone ?? "",
  };

  try {
    if (type === "flight" || type === "pack") {
      if (!PLAN_HOURS[plan]) return res.status(400).json({ error: "invalid_plan", allowed: Object.keys(PLAN_HOURS) });
      const from = String(b.from ?? "").toUpperCase().trim().slice(0, 3);
      const to = String(b.to ?? "").toUpperCase().trim().slice(0, 3);
      const depart = String(b.depart ?? "").trim();
      if (!IATA_RE.test(from) || !IATA_RE.test(to) || from === to)
        return res.status(400).json({ error: "invalid_route", message: "from/to must be IATA codes, different." });
      if (!validFutureDate(depart))
        return res.status(400).json({ error: "invalid_date", message: "depart must be YYYY-MM-DD, +1 to +330 days." });

      let flight;
      try {
        const found = await gralmo.searchFlights(from, to, depart, passengers.length);
        const flights = found.flights ?? [];
        const want = String(b.flightNo ?? "").toUpperCase().trim();
        flight = (want ? flights.find((f) => f.flightNo === want) : null) ?? flights[0] ?? null;
      } catch {
        flight = null;
      }
      if (!flight) return res.status(404).json({ error: "flight_not_found", message: "No GRALMO Air flight on this route/date." });

      const hotelPart = await resolveHotel(b, type === "pack");
      if (hotelPart?.error) return res.status(400).json({ error: hotelPart.error });

      const amount = type === "pack" ? req.partner.pack_cents : req.partner.flight_cents;
      createOrder(orderId, plan, amount, {
        ...base, from, to, depart,
        fromCity: flight.from?.city ?? from, toCity: flight.to?.city ?? to,
        sourceOfferId: flight.sourceOfferId,
        flightNo: flight.flightNo, price: flight.priceLight,
        flightAirline: flight.airline ?? "", flightAircraft: flight.aircraft ?? "",
        flightStops: flight.stops ? 1 : 0, flightVia: flight.via ?? "",
        flightDepart: flight.departMinutes, flightDur: flight.durationMinutes,
        passengers, coupon: null, source: `partner:${req.partner.name}`,
        hotel: hotelPart?.hotel ?? null, hPlan: hotelPart?.hPlan ?? null,
        hCheckin: hotelPart?.checkin ?? null, hCheckout: hotelPart?.checkout ?? null,
        hRooms: hotelPart?.rooms ?? null, hGuests: hotelPart?.guests ?? null,
        hNights: hotelPart?.nights ?? 0, hotelCents: hotelPart ? amount : 0,
      });
      const order = getOrder(orderId);
      await fulfillPartner(order, req.partner, passengers);
      return res.status(201).json(orderJson(getOrder(orderId)));
    }

    // ─── hotel only ──────────────────────────────────────────────────────────
    if (!HPLAN_HOURS[hPlan]) return res.status(400).json({ error: "invalid_hplan", allowed: Object.keys(HPLAN_HOURS) });
    const hotelPart = await resolveHotel(b, true);
    if (hotelPart?.error) return res.status(400).json({ error: hotelPart.error });
    if (!hotelPart) return res.status(400).json({ error: "hotel_required" });
    const amount = req.partner.hotel_cents;
    createOrder(orderId, hPlan, amount, {
      ...base, plan: hPlan,
      hotel: hotelPart.hotel, checkin: hotelPart.checkin, checkout: hotelPart.checkout,
      rooms: hotelPart.rooms, guests: hotelPart.guests, nights: hotelPart.nights,
      firstName: passengers[0].firstName, lastName: passengers[0].lastName,
      nationality: passengers[0].nationality, email: contactEmail,
      phone: passengers[0].phone ?? "", source: `partner:${req.partner.name}`,
    });
    const order = getOrder(orderId);
    await fulfillPartner(order, req.partner, passengers);
    return res.status(201).json(orderJson(getOrder(orderId)));
  } catch (e) {
    console.error(`[partner] ${orderId} zlyhalo:`, e.message);
    logEvent("partner", "fulfill_failed", { order: orderId, partner: req.partner.name, error: e.message });
    try { setOrderStatus(orderId, "failed"); } catch { /* objednávka možno neexistuje */ }
    return res.status(502).json({ error: "hold_failed", message: "The airline could not create the hold. Nothing was charged; contact " + HELP_EMAIL + "." });
  }
});

async function resolveHotel(b, required) {
  if (!required && !(b.hotel && (b.hotel.city || b.hotelId))) return null;
  const city = String(b.hotel?.city ?? b.hCity ?? "").trim().slice(0, 60);
  const checkin = String(b.hotel?.checkin ?? b.hCheckin ?? "").trim();
  const checkout = String(b.hotel?.checkout ?? b.hCheckout ?? "").trim();
  const guests = Number(b.hotel?.guests ?? b.hGuests ?? 1);
  const rooms = Number(b.hotel?.rooms ?? b.hRooms ?? 1);
  if (!/^[A-Za-zÀ-ž' -]{2,60}$/.test(city)) return { error: "invalid_hotel_city" };
  if (!DATE_RE.test(checkin) || !DATE_RE.test(checkout) ||
      new Date(checkout + "T00:00:00Z").getTime() <= new Date(checkin + "T00:00:00Z").getTime())
    return { error: "invalid_hotel_dates" };
  if (!(guests >= 1 && guests <= 9) || !(rooms >= 1 && rooms <= 4))
    return { error: "invalid_hotel_occupancy" };
  let hotel;
  try {
    const found = await gralmo.searchHotels(city, checkin, checkout, String(guests));
    const want = String(b.hotel?.id ?? b.hotelId ?? "").trim();
    hotel = (want ? (found.hotels ?? []).find((h) => String(h.id) === want && h.available !== false) : null)
      ?? (found.hotels ?? []).find((h) => h.available !== false) ?? null;
  } catch {
    hotel = null;
  }
  if (!hotel) return { error: "hotel_not_found" };
  return {
    hotel: {
      id: hotel.id, name: hotel.name, city: hotel.city, stars: hotel.stars,
      lat: hotel.lat ?? null, lon: hotel.lon ?? null,
      address: hotel.address ?? "", phone: hotel.phone ?? "",
      website: hotel.website ?? "", pricePerNight: hotel.pricePerNight ?? null,
    },
    checkin, checkout, rooms, guests,
    nights: Math.round((new Date(checkout + "T00:00:00Z") - new Date(checkin + "T00:00:00Z")) / 86400000),
  };
}

// ─── Naplnenie holdu (bez Stripe – partner fakturuje) ────────────────────────
async function fulfillPartner(order, partner, passengers) {
  const p = JSON.parse(order.payload);
  const first = passengers[0];
  let hold = null, hotelInfo = null, hotelAttachment = null;

  let view = null;
  if (p.type !== "hotel") {
    hold = await gralmo.createHold({
      sourceOfferId: p.sourceOfferId,
      externalOrderId: order.id,
      hours: PLAN_HOURS[order.plan] ?? 72,
      passengers,
    });
    view = makeHoldView(hold, order, p);
    saveOrderHoldSnapshot(order.id, hold);
  }

  if (p.type !== "flight") {
    const hh = await gralmo.createHotelHold({
      hotel: p.hotel, checkin: p.checkin ?? p.hCheckin, checkout: p.checkout ?? p.hCheckout,
      rooms: Number(p.rooms ?? p.hRooms ?? 1),
      holdHours: HPLAN_HOURS[order.plan] ?? 168,
      guests: passengers, flightPnr: hold?.pnr ?? null,
    });
    const code = hh.code ?? hh.pnr ?? hh.hold?.code;
    const holdUntil = hh.holdUntil ?? hh.hold?.holdUntil;
    if (!code || !holdUntil) throw new Error("gralmo_empty_response");
    hotelInfo = { code, holdUntil, hotel: p.hotel };
    try {
      const map = p.hotel.lat != null && p.hotel.lon != null
        ? await mapPng(Number(p.hotel.lat), Number(p.hotel.lon)) : null;
      const pdf = await hotelPdf({
        code, hotelName: p.hotel.name, stars: p.hotel.stars, city: p.hotel.city,
        address: p.hotel.address ?? `${p.hotel.city}`,
        phone: p.hotel.phone || "", website: p.hotel.website || "", mapPng: map,
        checkin: p.checkin ?? p.hCheckin, checkout: p.checkout ?? p.hCheckout,
        nights: Number(p.nights ?? p.hNights ?? 1),
        rooms: Number(p.rooms ?? p.hRooms ?? 1), guests: Number(p.guests ?? p.hGuests ?? 1),
        rate: p.hotel.pricePerNight ?? null,
        total: p.hotel.pricePerNight != null ? p.hotel.pricePerNight * Number(p.nights ?? p.hNights ?? 1) : null,
        guest: `${first.firstName} ${first.lastName}`,
        holdHours: Math.round((HPLAN_HOURS[order.plan] ?? 168) / 24), holdUntil,
        fee: Number(order.amount_cents) / 100,
      });
      hotelAttachment = {
        filename: `holdfare-hotel-${code}.pdf`,
        content: pdf, contentType: "application/pdf",
      };
    } catch (e) {
      console.error("[partner] hotel PDF zlyhal:", e.message);
    }
  }

  setOrderStatus(order.id, "held", {
    pnr: hold?.pnr ?? null,
    hotel_code: hotelInfo ? hotelInfo.code : null,
    type: p.type === "pack" ? "flight" : p.type,
  });

  const flightText = hold
    ? `\n\nFlight hold: ${view.pnr}\n${view.from} → ${view.to} · ${view.date} · GRALMO Air flight ${gralmoFlightNumber(view.pnr, view.createdAt)}\nDeparture: ${view.time} · duration: ${view.duration} · ${view.aircraft}\nHeld for ${view.holdHours} hours until ${view.holdUntil}.\nVerify: ${view.verifyUrl}`
    : "";
  const hotelText = hotelInfo
    ? `\n\nHotel hold: ${hotelInfo.code}\n${hotelInfo.hotel.name}, ${hotelInfo.hotel.city} (${"★".repeat(hotelInfo.hotel.stars)})\n${p.checkin ?? p.hCheckin} → ${p.checkout ?? p.hCheckout} · held until ${hotelInfo.holdUntil}.`
    : "";

  await sendItinerary({
    to: p.email,
    subject: hold
      ? `HoldFare: reservation held – ${view.pnr} (${view.from} → ${view.to})`
      : `HoldFare: hotel held – ${hotelInfo.code} (${hotelInfo.hotel.city})`,
    text: `Hello ${first.firstName},\n\nyour reservation is held.${flightText}${hotelText}\n\nBooked via partner ${partner.name}.\nPharmavita Bohemia s.r.o. – ${HELP_EMAIL}`,
    html: (hold
      ? holdConfirmHtml({
          ...view,
          firstName: first.firstName,
          helpEmail: HELP_EMAIL,
        })
      : hotelConfirmHtml({
          firstName: first.firstName, lastName: first.lastName, code: hotelInfo.code,
          hotelName: hotelInfo.hotel.name, hotelCity: hotelInfo.hotel.city,
          stars: hotelInfo.hotel.stars,
          checkin: p.checkin ?? p.hCheckin, checkout: p.checkout ?? p.hCheckout,
          rooms: Number(p.rooms ?? p.hRooms ?? 1),
          holdHours: Math.round((HPLAN_HOURS[order.plan] ?? 168) / 24),
          holdUntil: hotelInfo.holdUntil,
          amount: (Number(order.amount_cents) / 100).toFixed(2),
          fullAmount: null, pack: p.type === "pack", helpEmail: HELP_EMAIL,
        })),
    reservation: view ?? undefined,
    attachments: hotelAttachment ? [hotelAttachment] : [],
  });
  console.log(`[partner] ${order.id} (${partner.name}) → held${hold ? " PNR " + hold.pnr : ""}${hotelInfo ? " + hotel " + hotelInfo.code : ""}`);
}

// ─── GET /api/v1/holds/:pnr ──────────────────────────────────────────────────
router.get("/holds/:pnr", (req, res) => {
  const pnr = String(req.params.pnr ?? "").toUpperCase().trim().slice(0, 12);
  const order = db.prepare(
    `SELECT * FROM orders WHERE (pnr = ? OR hotel_code = ?) AND source = ? ORDER BY created_at DESC LIMIT 1`
  ).get(pnr, pnr, `partner:${req.partner.name}`);
  if (!order) return res.status(404).json({ error: "not_found" });
  res.json(orderJson(order));
});

function orderJson(order) {
  if (!order) return { error: "not_found" };
  let p = {};
  try { p = JSON.parse(order.payload); } catch { /* ponech prázdne */ }
  return {
    id: order.id,
    pnr: order.pnr ?? null,
    hotel_code: order.hotel_code ?? null,
    type: p.type ?? "flight",
    status: order.status,
    plan: order.plan,
    amount_cents: order.amount_cents,
    currency: order.currency,
    route: p.from && p.to ? { from: p.from, to: p.to, depart: p.depart, flightNo: p.flightNo } : undefined,
    hotel: p.hotel ? { name: p.hotel.name, city: p.hotel.city, stars: p.hotel.stars } : undefined,
    hold_until: p.holdUntil ?? null,
    passengers: Array.isArray(p.passengers)
      ? p.passengers.map((x) => ({ firstName: x.firstName, lastName: x.lastName, nationality: x.nationality }))
      : undefined,
    created_at: order.created_at,
    verify_url: p.hold?.pnr
      ? buildVerificationUrl(p.hold.pnr, p.hold.passengers?.[0]?.lastName ?? p.lastName)
      : undefined,
  };
}

// ─── Maloobchodné ceny pre referral (zákazník platí kartou) – museia sedieť ──
// s PLAN_CENTS / HPLAN_CENTS / HPACK_CENTS v server.js.
const RETAIL_FLIGHT_CENTS = { "72h": 990, "7d": 1990, "21d": 4990 };
const RETAIL_HOTEL_CENTS = { "7d": 790, "14d": 2190, "31d": 3590 };
const RETAIL_PACK_HOTEL_CENTS = { "7d": 395, "14d": 1095, "31d": 1795 };

const publicBase = () => (process.env.PUBLIC_URL ?? "https://holdfare.com").replace(/\/+$/, "");

function claimUrl(payload) {
  const lang = LANGS.includes(payload.lang) ? payload.lang : "en";
  return `${publicBase()}/${lang}/claim?token=${payload.claimToken}`;
}

// ─── POST /api/v1/referrals – postúpená objednávka; zákazník platí sám kartou
// Partner (napr. ValidFlight) postúpi objednávku, ktorú nevie vybaviť. HoldFare
// odošle zákazníkovi e-mail v jeho jazyku s claim linkom; kliknutím sa naživo
// vytvorí Stripe pokladňa – nikdy nie je v schránke expirovaný platobný link.
router.post("/referrals", async (req, res) => {
  const b = req.body ?? {};
  const type = String(b.type ?? "flight");
  const plan = String(b.plan ?? "72h");
  const hPlan = String(b.hPlan ?? "7d");
  const idem = String(req.headers["idempotency-key"] ?? b.idempotencyKey ?? "").trim().slice(0, 80);
  if (type !== "flight" && type !== "hotel" && type !== "pack")
    return res.status(400).json({ error: "invalid_type", allowed: ["flight", "hotel", "pack"] });

  // Idempotentnosť: rovnaký kľúč → rovnaká odpoveď, žiadna duplicitná objednávka
  if (idem) {
    const prev = db.prepare(
      `SELECT id FROM orders WHERE source = ? AND json_extract(payload,'$.idempotencyKey') = ? ORDER BY created_at DESC LIMIT 1`
    ).get(`partner-ref:${req.partner.name}`, idem);
    if (prev) {
      const o = getOrder(prev.id);
      let p = {};
      try { p = JSON.parse(o.payload); } catch { /* nechaj prázdne */ }
      return res.status(200).json({ id: o.id, claim_url: claimUrl(p), status: o.status, duplicated: true });
    }
  }

  const { passengers, error: paxErr } = cleanPassengers(b.passengers);
  if (paxErr) return res.status(400).json({ error: paxErr });
  const contactEmail = String(b.contactEmail ?? passengers[0].email ?? "").trim().slice(0, 120);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contactEmail))
    return res.status(400).json({ error: "contact_email_required" });
  const lang = LANGS.includes(String(b.lang)) ? String(b.lang) : "en";
  const first = passengers[0];
  const orderId = (type === "hotel" ? "hh_" : "hf_") + crypto.randomBytes(9).toString("hex");
  const claimToken = crypto.randomBytes(24).toString("hex");
  const note = String(b.note ?? "").trim().slice(0, 500);
  const requestedAirline = String(b.airline ?? "").trim().slice(0, 40);

  try {
    let flightInfo = null, hotelPart = null, amount = 0;
    if (type !== "hotel") {
      if (!PLAN_HOURS[plan]) return res.status(400).json({ error: "invalid_plan", allowed: Object.keys(PLAN_HOURS) });
      const from = String(b.from ?? "").toUpperCase().trim().slice(0, 3);
      const to = String(b.to ?? "").toUpperCase().trim().slice(0, 3);
      const depart = String(b.depart ?? "").trim();
      if (!IATA_RE.test(from) || !IATA_RE.test(to) || from === to)
        return res.status(400).json({ error: "invalid_route", message: "from/to must be IATA codes, different." });
      if (!validFutureDate(depart))
        return res.status(400).json({ error: "invalid_date", message: "depart must be YYYY-MM-DD, +1 to +330 days." });
      let flight;
      try {
        const found = await gralmo.searchFlights(from, to, depart, passengers.length);
        const flights = found.flights ?? [];
        const want = String(b.flightNo ?? "").toUpperCase().trim();
        flight = (want ? flights.find((f) => f.flightNo === want) : null) ?? flights[0] ?? null;
      } catch { flight = null; }
      if (!flight) return res.status(404).json({ error: "flight_not_found", message: "No GRALMO Air flight on this route/date." });
      flightInfo = { flight, from, to, depart };
      amount += RETAIL_FLIGHT_CENTS[plan];
    }
    if (type !== "flight") {
      if (!HPLAN_HOURS[hPlan]) return res.status(400).json({ error: "invalid_hplan", allowed: Object.keys(HPLAN_HOURS) });
      hotelPart = await resolveHotel(b, true);
      if (hotelPart?.error) return res.status(400).json({ error: hotelPart.error });
      amount += type === "pack" ? RETAIL_PACK_HOTEL_CENTS[hPlan] : RETAIL_HOTEL_CENTS[hPlan];
    }

    // Payload v tvare bežnej webovej objednávky – po zaplatení webhookom prejde
    // štandardným fulfillOrder / fulfillHotelOrder bez akýchkoľvek zmien.
    const payload = {
      referral: true, partner: req.partner.name, lang, note,
      requestedAirline: requestedAirline || null,
      idempotencyKey: idem || null, claimToken,
      trip: "one", plan, ret: "",
      hPlan: type === "flight" ? null : hPlan,
      firstName: first.firstName, lastName: first.lastName,
      nationality: first.nationality, email: contactEmail, email2: contactEmail,
      phone: first.phone ?? "", needBy: "", coupon: null, partnerCoupon: null,
      passengers, source: `partner-ref:${req.partner.name}`,
    };
    if (flightInfo) {
      const { flight, from, to, depart } = flightInfo;
      payload.from = from; payload.to = to; payload.depart = depart;
      payload.sourceOfferId = flight.sourceOfferId;
      payload.fromCity = flight.from?.city ?? from;
      payload.toCity = flight.to?.city ?? to;
      payload.flightNo = flight.flightNo;
      payload.price = flight.priceLight;
      payload.flightAirline = flight.airline ?? "";
      payload.flightAircraft = flight.aircraft ?? "";
      payload.flightStops = flight.stops ? 1 : 0;
      payload.flightVia = flight.via ?? "";
      payload.flightDepart = flight.departMinutes;
      payload.flightDur = flight.durationMinutes;
    }
    if (hotelPart) {
      payload.hotel = hotelPart.hotel;
      payload.hCity = hotelPart.city;
      payload.hCheckin = hotelPart.checkin;
      payload.hCheckout = hotelPart.checkout;
      payload.hGuests = hotelPart.guests;
      payload.hRooms = hotelPart.rooms;
      payload.hNights = hotelPart.nights;
      payload.hotelCents = type === "pack" ? RETAIL_PACK_HOTEL_CENTS[hPlan] : RETAIL_HOTEL_CENTS[hPlan];
      if (type === "hotel") {
        payload.checkin = hotelPart.checkin;
        payload.checkout = hotelPart.checkout;
        payload.rooms = hotelPart.rooms;
        payload.guests = hotelPart.guests;
        payload.nights = hotelPart.nights;
        payload.flightPnr = String(b.flightPnr ?? "").toUpperCase().trim().slice(0, 8) || null;
      }
    }

    createOrder(orderId, type === "hotel" ? hPlan : plan, amount, payload);
    if (type === "hotel") setOrderStatus(orderId, "created", { type: "hotel" });

    const order = getOrder(orderId);
    await sendReferralEmail(order, req.partner);
    logEvent("partner", "referral_created", { order: orderId, partner: req.partner.name, type, lang, amount }, null);
    console.log(`[partner] referral ${orderId} (${req.partner.name}) → ${type}, e-mail → ${contactEmail}`);
    return res.status(201).json({
      id: orderId, status: "created", claim_url: claimUrl(payload),
      email: contactEmail, lang, amount_cents: amount,
    });
  } catch (e) {
    console.error(`[partner] referral ${orderId} zlyhala:`, e.message);
    logEvent("partner", "referral_failed", { order: orderId, partner: req.partner.name, error: e.message });
    try { setOrderStatus(orderId, "failed"); } catch { /* objednávka možno neexistuje */ }
    return res.status(502).json({ error: "referral_failed", message: "Could not hand the order over. " + String(e.message ?? e) });
  }
});

async function sendReferralEmail(order, partner) {
  const p = JSON.parse(order.payload);
  const lang = LANGS.includes(p.lang) ? p.lang : "en";
  const tr = t(lang);
  const r = tr.referral;
  const first = (Array.isArray(p.passengers) && p.passengers[0]) || p;
  const name = String(first.firstName ?? "").trim();
  const amount = (Number(order.amount_cents) / 100).toFixed(2);
  const planLabel = tr.plans?.items?.[order.plan]?.name ?? tr.ht?.plans?.[order.plan]?.name ?? order.plan;
  const link = claimUrl(p);
  const lines = [];
  if (p.from && p.to) {
    const flightLine = r.flightLine.replace("{from}", p.from).replace("{to}", p.to).replace("{date}", p.depart);
    lines.push(p.requestedAirline ? flightLine + " · " + p.requestedAirline : flightLine);
  }
  if (p.hotel)
    lines.push(r.hotelLine
      .replace("{name}", p.hotel.name).replace("{city}", p.hotel.city)
      .replace("{checkin}", p.hCheckin ?? p.checkin ?? "").replace("{checkout}", p.hCheckout ?? p.checkout ?? ""));
  const intro = r.intro.replace("{partner}", partner.name);
  const feeLine = r.feeLine.replace("{amount}", amount).replace("{plan}", planLabel);
  const text = [
    `${r.hello} ${name},`, "",
    intro, "",
    ...lines, feeLine, "",
    `${r.cta}: ${link}`, "",
    r.small, "",
    r.optout.replace("{email}", HELP_EMAIL), "",
    `Pharmavita Bohemia s.r.o. – ${HELP_EMAIL}`,
  ].join("\n");
  const html = referralHtml({
    r, name, partner: partner.name, lines, feeLine, link, helpEmail: HELP_EMAIL, rtl: lang === "ar",
  });
  await sendItinerary({ to: p.email, subject: r.subject, text, html });
}

export default router;
