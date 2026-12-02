// ─── holdfare.com – server (server-rendered HTML, nie SPA) ──────────────────
// Dôvod: AI asistenti (ChatGPT-User, GPTBot, PerplexityBot…) čítajú HTML
// tak, ako ho server pošle. Všetok kľúčový obsah je v šablónach, nie v JS.

import "node:fs";
import crypto from "node:crypto";
import express from "express";
import { createWriteStream, readFileSync, existsSync, appendFileSync } from "node:fs";
import path from "node:path";

// ─── Načítanie .env (bez závislostí) ─────────────────────────────────────────
const ENV_PATH = path.join(process.cwd(), ".env");
if (existsSync(ENV_PATH)) {
  for (const line of readFileSync(ENV_PATH, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
import { LANGS, RTL, STRINGS, COMPANY, PLANS, t } from "./lib/i18n.js";
import { COUNTRIES, COUNTRY_CODES } from "./lib/countries.js";
import { db, logEvent, getOrder, createOrder, setOrderStatus, orderStats, createPartnerRequest, recordAttributionEvent, attachOrderAttribution, saveOrderHoldSnapshot } from "./lib/db.js";
import { parseAttribution } from "./lib/attribution.js";
import * as gralmo from "./lib/gralmo.js";
import { stripe, verifyStripeWebhook, createCheckoutSession } from "./lib/stripe.js";
import { sendItinerary, notifyOwner } from "./lib/mail.js";
import { hotelPdf } from "./lib/pdf-hotel.js";
import { mapPng } from "./lib/map.js";
import { holdConfirmHtml, hotelConfirmHtml } from "./lib/mail-html.js";
import partnerApi, { partnerApiInfo } from "./lib/partner-api.js";
import { ARTICLES, ARTICLE_SLUGS } from "./lib/articles.js";
import { passengersFromOrder } from "./lib/passengers.js";
import { makeHoldView } from "./lib/hold-view.js";
import { buildVerificationUrl } from "./lib/verification-link.js";
import { gralmoFlightNumber } from "./lib/gralmo-flight-number.js";
import { resolveVerification, verificationInput } from "./lib/verification.js";
import {
  configureTrustProxy,
  isValidSearchDate,
  areValidHotelDates,
  sendSearchFailure,
  safeUpstreamStatus,
} from "./lib/request-policy.js";

const PORT = Number(process.env.PORT ?? 3000);
const NOINDEX = (process.env.NOINDEX ?? "true") === "true";
const HELP_EMAIL = process.env.HELP_EMAIL ?? "help@holdfare.com";

const app = express();
configureTrustProxy(app);
app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "views"));
app.disable("x-powered-by");

// ─── Prístupový log s redakciou tokenov (povinné – AI robotov nezachytí
//     žiadny analytics JS; jediný zdroj je log) ─────────────────────────────
const accessLog = createWriteStream(path.join(process.cwd(), "data", "access.log"), {
  flags: "a",
});
const REDACT = [/(token|key|secret|signature|sig)=([^&\s]+)/gi, /(\?|&)pnr=([^&\s]+)/gi];
function redact(u) {
  return u.replace(REDACT[0], "$1=REDACTED").replace(REDACT[1], "$1=REDACTED");
}
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const line = [
      new Date().toISOString(),
      req.ip,
      `"${req.method} ${redact(req.originalUrl)} HTTP/1.1"`,
      res.statusCode,
      `${Date.now() - start}ms`,
      `"${redact(String(req.headers["user-agent"] ?? "").slice(0, 160))}"`,
    ].join(" ");
    accessLog.write(line + "\n");
  });
  next();
});

// ─── Bezpečnostné hlavičky ───────────────────────────────────────────────────
app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.set(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; frame-ancestors 'none'"
  );
  // Počas stavby sa stránka neindexuje. PRED spustením NOINDEX=false a
  // overiť zvonku: curl -sI https://holdfare.com/ | grep -i robots
  if (NOINDEX) res.set("X-Robots-Tag", "noindex, nofollow");
  next();
});

app.use(express.static(path.join(process.cwd(), "public"), { maxAge: "1h" }));
app.use(express.urlencoded({ extended: true, limit: "20kb" }));

// ─── robots.txt – žiadny zákaz pre AI botov (GPTBot, OAI-SearchBot,
//     ChatGPT-User, PerplexityBot, ClaudeBot, Google-Extended, CCBot,
//     bingbot, Amazonbot). Cloudflare "block AI scrapers" nesmie byť zapnuté.
// Apple Pay domain verification (genericky Stripe subor, nie je viazany na ucet)
app.get("/.well-known/apple-developer-merchantid-domain-association", (req, res) => {
  res.type("text/plain").send(
    readFileSync(path.join(process.cwd(), "public", ".apple-association"), "utf8")
  );
});

app.get("/robots.txt", (req, res) => {
  res.type("text/plain").send(
    `User-agent: *\nAllow: /\n\nSitemap: https://holdfare.com/sitemap.xml\n`
  );
});

app.get("/sitemap.xml", (req, res) => {
  const pages = ["", "/terms", "/privacy", "/verify", "/hotels", "/partners", "/guides", "/guides/what-is-hold", "/guides/verify-pnr", "/guides/visa-application", "/blog", "/blog/onward-travel-requirements", "/blog/schengen-visa-flight-reservation", "/blog/fake-reservation-scams"];
  const urls = [];
  for (const lang of LANGS)
    for (const p of pages) urls.push(`https://holdfare.com/${lang}${p}`);
  for (const a of ARTICLES) urls.push(`https://holdfare.com/en/blog/${a.slug}`);
  res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>`);
});

// IndexNow overovací súbor
const INDEXNOW_KEY = process.env.INDEXNOW_KEY ?? "";
app.get("/:key.txt", (req, res, next) => {
  if (INDEXNOW_KEY && req.params.key === INDEXNOW_KEY)
    return res.type("text/plain").send(INDEXNOW_KEY);
  next();
});

app.get("/healthz", (req, res) => res.json({ ok: true }));

// ─── Webhook prijímač od GRALMO ──────────────────────────────────────────────
// Overenie HMAC podpisu (X-GRALMO-Timestamp + X-GRALMO-Signature, max. 5 min
// staré, konštantný čas) ALEBO spoločného hesla v poli secret (konštantný čas).
// Udalosti idú do SQLite – NIKDY nie do súboru vo webovom koreni.
app.post(
  "/webhooks/gralmo",
  express.raw({ type: "application/json", limit: "64kb" }),
  (req, res) => {
    const raw = req.body.toString("utf8");
    const secret = process.env.GRALMO_WEBHOOK_SECRET ?? "";
    let ok = false;

    const ts = req.headers["x-gralmo-timestamp"];
    const sig = req.headers["x-gralmo-signature"];
    if (secret && ts && sig && Math.abs(Date.now() - Number(ts)) <= 5 * 60 * 1000) {
      const expected = crypto
        .createHmac("sha256", secret)
        .update(`${ts}.${raw}`)
        .digest("hex");
      const a = Buffer.from(expected);
      const b = Buffer.from(String(sig));
      if (a.length === b.length) ok = crypto.timingSafeEqual(a, b);
    }

    let payload = null;
    try {
      payload = JSON.parse(raw);
    } catch {
      return res.status(400).json({ ok: false, error: "json" });
    }
    if (!ok && secret && payload.secret) {
      const a = Buffer.from(secret.padEnd(64, "\0"));
      const b = Buffer.from(String(payload.secret).padEnd(64, "\0"));
      ok = crypto.timingSafeEqual(a, b);
    }
    if (!ok) return res.status(401).json({ ok: false, error: "unauthorized" });

    const event = String(payload.event ?? "unknown");
    logEvent("gralmo", event, payload, payload.pnr ?? null);
    res.json({ ok: true });
  }
);

// ─── Stripe webhook – overenie PODPISOM ──────────────────────────────────────
// checkout.session.completed → vytvorenie holdu cez GRALMO; pri zlyhaní
// stav failed a manuálne posúdenie. charge.refunded zaznamená externý refund.
app.post(
  "/webhooks/stripe",
  express.raw({ type: "application/json", limit: "64kb" }),
  async (req, res) => {
    const { ok, event, error } = verifyStripeWebhook(
      req.body.toString("utf8"),
      req.headers["stripe-signature"]
    );
    if (!ok) return res.status(400).json({ ok: false, error });
    logEvent("stripe", event.type, event, event.data?.object?.metadata?.orderId ?? null);
    try {
      if (event.type === "checkout.session.completed") {
        const s = event.data.object;
        const orderId = s.metadata?.orderId ?? s.client_reference_id;
        if (orderId) logFunnel("stripe_completed", { orderId, paid: s.payment_status === "paid", lang: s.metadata?.lang ?? null });
        if (orderId && s.payment_status === "paid") {
          const target = getOrder(orderId);
          logFunnel("paid", { orderId, type: target?.type ?? "flight", lang: s.metadata?.lang ?? null });
          const args = {
            paymentIntent: s.payment_intent,
            payerEmail: s.customer_details?.email ?? null,
          };
          if (target?.type === "hotel") await fulfillHotelOrder(orderId, args);
          else await fulfillOrder(orderId, args);
        }
      }
      if (event.type === "charge.refunded") {
        const orderId = event.data.object.metadata?.orderId;
        if (orderId) {
          const o = getOrder(orderId);
          if (o && o.status !== "refunded") {
            setOrderStatus(orderId, "refunded");
          }
        }
      }
    } catch (e) {
      console.error("[stripe webhook]", e);
      return res.status(500).json({ ok: false });
    }
    res.json({ ok: true });
  }
);

// ─── Proxy vyhľadávania letov (kľúč GRALMO ostáva na serveri) ───────────────
const searchLimiter = new Map(); // jednoduchý limiter: IP -> počet za minútu
app.get("/api/flights", async (req, res) => {
  const now = Date.now();
  const hits = searchLimiter.get(req.ip) ?? { n: 0, at: now };
  if (now - hits.at > 60_000) { hits.n = 0; hits.at = now; }
  if (++hits.n > 30) return res.status(429).json({ error: "rate_limited" });
  searchLimiter.set(req.ip, hits);

  const { from, to, date } = req.query;
  const pax = Number(req.query.pax ?? 1);
  if (!/^[A-Z]{3}$/i.test(from ?? "") || !/^[A-Z]{3}$/i.test(to ?? "") ||
      !isValidSearchDate(date) || !Number.isInteger(pax) || pax < 1 || pax > 9)
    return res.status(400).json({ error: "invalid_params" });
  try {
    const data = await gralmo.searchFlights(
      String(from).toUpperCase(), String(to).toUpperCase(), String(date), pax
    );
    res.json(data);
  } catch (e) {
    return sendSearchFailure(res, e, "flights");
  }
});

// ─── Proxy vyhľadávania hotelov (kľúč GRALMO ostáva na serveri) ─────────────
app.get("/api/hotels", async (req, res) => {
  const now = Date.now();
  const k = req.ip + ":h";
  const hits = searchLimiter.get(k) ?? { n: 0, at: now };
  if (now - hits.at > 60_000) { hits.n = 0; hits.at = now; }
  if (++hits.n > 30) return res.status(429).json({ error: "rate_limited" });
  searchLimiter.set(k, hits);

  const { city, checkin, checkout, guests } = req.query;
  if (!/^[A-Za-zÀ-ž' -]{2,60}$/.test(city ?? "") ||
      !areValidHotelDates(checkin, checkout) ||
      !/^[1-9]$/.test(guests ?? ""))
    return res.status(400).json({ error: "invalid_params" });
  try {
    const data = await gralmo.searchHotels(String(city).trim(), String(checkin), String(checkout), String(guests));
    res.json(data);
  } catch (e) {
    return sendSearchFailure(res, e, "hotels");
  }
});

// ─── Proxy autocomplete letísk (kľúč GRALMO ostáva na serveri) ───────────────
app.get("/api/airports", async (req, res) => {
  const now = Date.now();
  const k = req.ip + ":a";
  const hits = searchLimiter.get(k) ?? { n: 0, at: now };
  if (now - hits.at > 60_000) { hits.n = 0; hits.at = now; }
  if (++hits.n > 60) return res.status(429).json({ airports: [] });
  searchLimiter.set(k, hits);

  const q = String(req.query.q ?? "").trim().slice(0, 40);
  if (q.length < 2 || q.length > 40) return res.json({ airports: [] });
  try {
    const data = await gralmo.searchAirports(q);
    res.json({ airports: Array.isArray(data.airports) ? data.airports : [] });
  } catch {
    res.json({ airports: [] });
  }
});

// Suffix cesty ("" pre /en, "/hotels" pre /en/hotels ...) pre canonical/hreflang v EJS
app.use((req, res, next) => {
  const m = req.path.match(/^\/(en|es|fr|pt|ar)(\/.*)?$/);
  res.locals.pathSuffix = m ? (m[2] ?? "") : "";
  next();
});

// ─── Stránky (server-rendered, 5 jazykov, ar = RTL) ─────────────────────────
function page(res, view, lang, extra = {}) {
  const tr = t(lang);
  res.render(view, {
    lang,
    langs: LANGS,
    rtl: RTL.has(lang),
    tr,
    company: COMPANY,
    plans: PLANS,
    helpEmail: HELP_EMAIL,
    noindex: NOINDEX,
    countries: COUNTRIES,
    formTs: Date.now(),
    ...extra,
  });
}

app.get("/", (req, res) => res.redirect(302, "/en"));

app.get("/:lang", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  page(res, "home", req.params.lang, {
    hotelPlans: HOTEL_PLANS, packPrices: HPACK_PRICES,
  });
});

app.get("/:lang/terms", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  page(res, "terms", req.params.lang);
});

app.get("/:lang/privacy", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  page(res, "privacy", req.params.lang);
});

// Overenie PNR – reálna kontrola cez GRALMO API (letenka; ak zodpovedá
// hotelovému kódu H…, overí sa aj hotelový hold). Skratka z PDF je zachovaná.
app.get("/verify", (req, res) => {
  const query = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
  res.redirect(302, "/en/verify" + query);
});
async function verifyPage(req, res, next, source) {
  if (!LANGS.includes(req.params.lang)) return next();
  const form = verificationInput(source);
  const result = form.pnr && form.lastName ? await resolveVerification(form.pnr, form.lastName) : null;
  page(res, "verify", req.params.lang, { result, form });
}
app.get("/:lang/verify", (req, res, next) => verifyPage(req, res, next, req.query));
app.post("/:lang/verify", (req, res, next) => verifyPage(req, res, next, req.body));

// ─── Guides – návody (index + detail), 3 slugs × 5 jazykov ──────────────────
app.get("/:lang/guides", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  page(res, "guides", req.params.lang);
});

app.get("/:lang/guides/:slug", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  const tr = t(req.params.lang);
  const guide = tr.guides.items.find((g) => g.slug === req.params.slug);
  if (!guide) return next();
  page(res, "guide", req.params.lang, { guide });
});

// ─── Blog – články (index + detail) ──────────────────────────────────────────
app.get("/:lang/blog", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  page(res, "blog", req.params.lang, { articles: req.params.lang === "en" ? ARTICLES : [] });
});

app.get("/:lang/blog/:slug", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  // Anglické SEO články (krajiny, porovnania) – lib/articles.js
  if (req.params.lang === "en" && ARTICLE_SLUGS.has(req.params.slug)) {
    const article = ARTICLES.find((a) => a.slug === req.params.slug);
    return page(res, "article", "en", { article, pathSuffix: `/en/blog/${article.slug}` });
  }
  const tr = t(req.params.lang);
  const post = tr.blog.items.find((p) => p.slug === req.params.slug);
  if (!post) return next();
  page(res, "post", req.params.lang, { post });
});

// ─── Objednávkový flow ───────────────────────────────────────────────────────
// 1) GET  /:lang/order        – formulár (validácie aj na serveri)
// 2) POST /:lang/order        – validácia → objednávka v DB → Stripe Checkout
// 3) Stripe zaplatí → webhook checkout.session.completed → fulfillOrder
//    → GRALMO hold → e-mail s PDF; pri zlyhaní failed + manuálne posúdenie
// 4) GET  /:lang/order/done   – stav objednávky po návrate z platby

const PLAN_HOURS = { "72h": 72, "7d": 168, "21d": 504 };
const PLAN_CENTS = { "72h": 990, "7d": 1990, "21d": 4990 }; // cenník SERVERA, nie klienta
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ─── B2B partner kupóny (veľkoobchod z partnerskej kampane) ──────────────────
// Kód sa zadá vo formulári; ceny sú ploché bez ohľadu na plán:
//   letenkový hold €4,90 · samostatný hotel €1,90 · pack hotel k letenke €5,90
const PARTNER_CODES = (process.env.PARTNER_CODES ?? "HOLDFARE-B2B")
  .split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
const PARTNER_FLIGHT_CENTS = 490;
const PARTNER_HOTEL_CENTS = 190;
const PARTNER_PACK_CENTS = 590;
function partnerCode(b) {
  const c = String(b.coupon ?? "").toUpperCase().trim();
  return PARTNER_CODES.includes(c) ? c : null;
}

// ─── Pripomienkové kódy (-20 %) z e-mailu opustených objednávok ──────────────
// Partner kód má prednosť (wholesale €4,90 je výhodnejší než -20 %).
// Formát záznamu: "KOD" (predvolené % z REMIND_PERCENT) alebo "KOD=PERCENT"
// pre individuálnu zľavu (napr. kompenzácie: MOMO50=50).
const REMIND_PERCENT = Number(process.env.REMIND_PERCENT ?? 20);
const REMIND_CODES = new Map(
  (process.env.REMIND_CODES ?? "HOLDFARE-20")
    .split(",").map((s) => s.trim().toUpperCase()).filter(Boolean)
    .map((entry) => {
      const [code, pct] = entry.split("=");
      const p = Number(pct);
      return [code, Number.isFinite(p) && p > 0 && p < 100 ? p : REMIND_PERCENT];
    })
);
function remindCode(b) {
  const c = String(b.coupon ?? "").toUpperCase().trim();
  return REMIND_CODES.has(c) ? c : null;
}
function couponCents(cents, code) {
  const pct = code ? REMIND_CODES.get(code) : undefined;
  return pct != null ? Math.round((cents * (100 - pct)) / 100) : cents;
}

// ─── Anti-bot a limiter pre odoslané formuláre ───────────────────────────────
// Honeypot (pole "company" – pre ľudí neviditeľné) + časová pasca (formulár
// musí byť otvorený aspoň 1,2 s) + limit 12 odoslaní / 10 min z jednej IP.
const postLimiter = new Map();
function postLimited(ip) {
  const now = Date.now();
  const hits = postLimiter.get(ip) ?? { n: 0, at: now };
  if (now - hits.at > 10 * 60_000) { hits.n = 0; hits.at = now; }
  hits.n += 1;
  postLimiter.set(ip, hits);
  return hits.n > 12;
}
function botHit(body) {
  if (String(body.company ?? "") !== "") return true; // honeypot vyplnený
  const ts = Number(String(body.formts ?? "0").slice(0, 13));
  const age = Date.now() - ts;
  return !(age >= 1200 && age <= 24 * 3600 * 1000); // príliš rýchle / vymyslené
}
function botError(res, lang) {
  const tr = t(lang);
  return res.status(400).render("error", {
    lang, langs: LANGS, rtl: RTL.has(lang), tr, company: COMPANY, plans: PLANS,
    helpEmail: HELP_EMAIL, noindex: NOINDEX,
    title: "Form error",
    message: tr.ord.errBot,
  });
}

function validateOrder(b, tr) {
  const errs = [];
  const from = String(b.from ?? "").toUpperCase().trim();
  const to = String(b.to ?? "").toUpperCase().trim();
  const depart = String(b.depart ?? "").trim();
  const ret = String(b.ret ?? "").trim();
  const trip = b.trip === "round" ? "round" : "one";
  const plan = String(b.plan ?? "");
  const rawPax = (Array.isArray(b.pax) ? b.pax : []).slice(0, 9);
  const pax = [];
  let paxBad = false;
  for (const rp of rawPax) {
    const pfn = String(rp?.firstName ?? "").trim().slice(0, 60);
    const pln = String(rp?.lastName ?? "").trim().slice(0, 60);
    const pnt = String(rp?.nationality ?? "").toUpperCase().trim().slice(0, 2);
    if (!pfn && !pln && !pnt) continue; // prázdny voliteľný riadok
    if (!pfn || !pln || !COUNTRY_CODES.has(pnt)) { paxBad = true; continue; }
    pax.push({ firstName: pfn, lastName: pln, nationality: pnt });
  }
  const firstName = pax.length ? pax[0].firstName : String(b.firstName ?? "").trim().slice(0, 60);
  const lastName = pax.length ? pax[0].lastName : String(b.lastName ?? "").trim().slice(0, 60);
  const nationality = pax.length ? pax[0].nationality : String(b.nationality ?? "").toUpperCase().trim().slice(0, 2);
  const sourceOfferId = String(b.sourceOfferId ?? "").trim();
  const returnSourceOfferId = String(b.returnSourceOfferId ?? "").trim();
  const email = String(b.email ?? "").trim().slice(0, 120);
  const email2 = String(b.email2 ?? "").trim().slice(0, 120);
  const phone = String(b.phone ?? "").trim().slice(0, 20);
  const needBy = String(b.needBy ?? "").trim();
  const flightNo = String(b.flightNo ?? "").toUpperCase().trim();
  const price = Number(b.price);
  const fromCity = String(b.fromCity ?? "").trim().slice(0, 60);
  const toCity = String(b.toCity ?? "").trim().slice(0, 60);
  // Formulár používa stops/via/aircraft/airline/departTime/durationMinutes;
  // staršie flight* názvy ostávajú podporované pre existujúce platobné odkazy.
  const flightStops = String(b.flightStops ?? b.stops ?? "") === "1" ? 1 : 0;
  const flightVia = String(b.flightVia ?? b.via ?? "").toUpperCase().trim().slice(0, 3);
  const flightAircraft = String(b.flightAircraft ?? b.aircraft ?? "").trim().slice(0, 60);
  const flightAirline = String(b.flightAirline ?? b.airline ?? "").trim().slice(0, 90);
  const departRaw = String(b.flightDepart ?? b.departTime ?? "").trim();
  const timeMatch = departRaw.match(/^(\d{1,2}):(\d{2})$/);
  const flightDepart = timeMatch
    ? Number(timeMatch[1]) * 60 + Number(timeMatch[2])
    : (departRaw === "" ? NaN : Number(departRaw));
  const durRaw = String(b.flightDur ?? b.durationMinutes ?? "").trim();
  const flightDur = durRaw === "" ? NaN : Number(durRaw);

  // Spiatočný let musí byť skutočne vybraný pred platbou. Server ho ešte
  // overí proti GRALMO; tieto hodnoty slúžia na validáciu a chybový formulár.
  const returnFlightNo = String(b.returnFlightNo ?? "").toUpperCase().trim();
  const returnPrice = Number(b.returnPrice);
  const returnFlightStops = String(b.returnStops ?? "") === "1" ? 1 : 0;
  const returnFlightVia = String(b.returnVia ?? "").toUpperCase().trim().slice(0, 3);
  const returnFlightAircraft = String(b.returnAircraft ?? "").trim().slice(0, 60);
  const returnFlightAirline = String(b.returnAirline ?? "").trim().slice(0, 90);
  const returnDepartRaw = String(b.returnDepartTime ?? "").trim();
  const returnTimeMatch = returnDepartRaw.match(/^(\d{1,2}):(\d{2})$/);
  const returnFlightDepart = returnTimeMatch
    ? Number(returnTimeMatch[1]) * 60 + Number(returnTimeMatch[2])
    : (returnDepartRaw === "" ? NaN : Number(returnDepartRaw));
  const returnDurRaw = String(b.returnDurationMinutes ?? "").trim();
  const returnFlightDur = returnDurRaw === "" ? NaN : Number(returnDurRaw);

  // Voliteľný hotel v balíku s letenkou (polovičná cena, jedna platba)
  const hotelId = String(b.hotelId ?? "").trim();
  const hCity = String(b.hCity ?? "").trim().slice(0, 60);
  const hCheckin = String(b.hCheckin ?? "").trim();
  const hCheckout = String(b.hCheckout ?? "").trim();
  const hGuests = String(b.hGuests ?? "1");
  const hRooms = String(b.hRooms ?? "1");
  const hPlan = String(b.hPlan ?? "");
  const coupon = partnerCode(b);
  const remind = coupon ? null : remindCode(b);

  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) errs.push(tr.ord.errReq);
  else if (from === to) errs.push(tr.ord.errSame);
  if (!DATE_RE.test(depart)) errs.push(tr.ord.errDate ?? tr.ord.errReq);
  else {
    const dep = new Date(depart + "T00:00:00Z").getTime();
    const min = Date.now() + 24 * 3600 * 1000; // odlet príliš blízko (<24 h) → odmietneme PRED platbou
    const max = Date.now() + 330 * 24 * 3600 * 1000;
    if (dep < min || dep > max) errs.push(tr.ord.errClose);
    if (trip === "round") {
      if (!DATE_RE.test(ret)) errs.push(tr.ord.errDate ?? tr.ord.errReq);
      else if (new Date(ret + "T00:00:00Z").getTime() <= dep) errs.push(tr.ord.errReturn);
    }
  }
  if (!PLAN_HOURS[plan]) errs.push(tr.ord.errReq);
  if (!/^off_[A-Za-z0-9_-]{3,115}$/.test(sourceOfferId)) errs.push(tr.ord.errReq);
  if (trip === "round" && !/^off_[A-Za-z0-9_-]{3,115}$/.test(returnSourceOfferId)) errs.push(tr.ord.errReq);
  if (!firstName || !lastName) errs.push(tr.ord.errNames ?? tr.ord.errReq);
  if (!COUNTRY_CODES.has(nationality)) errs.push(tr.ord.errNationality ?? tr.ord.errReq);
  if (paxBad) errs.push(tr.ord.errNames ?? tr.ord.errReq);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errs.push(tr.ord.errEmail);
  if (email2 && email2 !== email) errs.push(tr.ord.errEmail2);
  // číslo letu: GRALMO (GR123) aj reálne aerolinky (EK364, TK485 / TG955)
  if (!/^[A-Z0-9]{2}\s?\d{1,4}(\s*\/\s*[A-Z0-9]{2}\s?\d{1,4})?$/.test(flightNo) || !Number.isFinite(price) || price < 1 || price > 100000)
    errs.push(tr.ord.errReq);
  if (needBy && !DATE_RE.test(needBy)) errs.push(tr.ord.errReq);
  if (!flightAirline || !flightAircraft) errs.push(tr.ord.errReq);
  if (!Number.isInteger(flightDepart) || flightDepart < 0 || flightDepart > 1439)
    errs.push(tr.ord.errReq);
  if (!Number.isInteger(flightDur) || flightDur < 1 || flightDur > 10080)
    errs.push(tr.ord.errReq);
  if (flightNo.includes("/") && flightStops !== 1) errs.push(tr.ord.errReq);
  if (flightStops && flightVia && !/^[A-Z]{3}$/.test(flightVia)) errs.push(tr.ord.errReq);
  if (trip === "round") {
    if (!/^[A-Z0-9]{2}\s?\d{1,4}(\s*\/\s*[A-Z0-9]{2}\s?\d{1,4})?$/.test(returnFlightNo) ||
        !Number.isFinite(returnPrice) || returnPrice < 1 || returnPrice > 100000)
      errs.push(tr.ord.errReq);
    if (!returnFlightAirline || !returnFlightAircraft) errs.push(tr.ord.errReq);
    if (!Number.isInteger(returnFlightDepart) || returnFlightDepart < 0 || returnFlightDepart > 1439)
      errs.push(tr.ord.errReq);
    if (!Number.isInteger(returnFlightDur) || returnFlightDur < 1 || returnFlightDur > 10080)
      errs.push(tr.ord.errReq);
    if (returnFlightNo.includes("/") && returnFlightStops !== 1) errs.push(tr.ord.errReq);
    if (returnFlightStops && returnFlightVia && !/^[A-Z]{3}$/.test(returnFlightVia)) errs.push(tr.ord.errReq);
  }
  if (hotelId) {
    if (!hCity || !/^[A-Za-zÀ-ž' -]{2,60}$/.test(hCity)) errs.push(tr.ord.errReq);
    if (!DATE_RE.test(hCheckin) || !DATE_RE.test(hCheckout) ||
        new Date(hCheckout + "T00:00:00Z").getTime() <= new Date(hCheckin + "T00:00:00Z").getTime())
      errs.push(tr.ht.errDates);
    if (!/^[1-9]$/.test(hGuests) || !/^[1-4]$/.test(hRooms)) errs.push(tr.ord.errReq);
    if (!HPLAN_HOURS[hPlan]) errs.push(tr.ord.errReq);
  }

  return {
    errs: [...new Set(errs)],
    data: { trip, from, to, depart, ret: trip === "round" ? ret : "", plan,
            sourceOfferId, returnSourceOfferId,
            firstName, lastName, nationality, email, email2, phone, needBy, flightNo, price, fromCity, toCity,
            flightStops, flightVia, flightAircraft, flightAirline,
            flightDepart: Number.isNaN(flightDepart) ? "" : flightDepart,
            flightDur: Number.isNaN(flightDur) ? "" : flightDur,
            returnFlightNo, returnPrice: Number.isFinite(returnPrice) ? returnPrice : "",
            returnFlightStops, returnFlightVia, returnFlightAircraft, returnFlightAirline,
            returnFlightDepart: Number.isNaN(returnFlightDepart) ? "" : returnFlightDepart,
            returnFlightDur: Number.isNaN(returnFlightDur) ? "" : returnFlightDur,
            pax,
            coupon: coupon ?? remind ?? null,
            partnerCoupon: coupon,
            hotelId, hCity, hCheckin, hCheckout, hGuests, hRooms, hPlan },
  };
}

app.get("/:lang/order", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  if (req.query.cancelled) logFunnel("return_cancel", { lang: req.params.lang, type: "order" });
  const pre = String(req.query.plan ?? "");
  const q = req.query;
  const from = String(q.from ?? "").toUpperCase().trim().slice(0, 3);
  const to = String(q.to ?? "").toUpperCase().trim().slice(0, 3);
  const form = {};
  if (/^[A-Z]{3}$/.test(from)) form.from = from;
  if (/^[A-Z]{3}$/.test(to)) form.to = to;
  if (DATE_RE.test(String(q.depart ?? ""))) form.depart = String(q.depart);
  if (DATE_RE.test(String(q.ret ?? ""))) { form.ret = String(q.ret); form.trip = "round"; }
  const couponQ = String(q.coupon ?? "").trim().slice(0, 40);
  if (couponQ) form.coupon = couponQ;
  page(res, "order", req.params.lang, {
    form,
    selectedPlan: PLAN_HOURS[pre] ? pre : "72h",
    errors: [],
    hotelPlans: HOTEL_PLANS,
    packPrices: HPACK_PRICES,
  });
});

// ─── Záznam validačných chýb objednávkového formulára ────────────────────────
// Ktoré polia zlyhali (žiadne osobné údaje) – diagnostika, prečo ľudia neprejdú.
const FORM_ERR_LOG = "/opt/holdfare/data/form-errors.jsonl";
function logFormError(req, lang, errs) {
  try {
    const b = req.body ?? {};
    appendFileSync(FORM_ERR_LOG, JSON.stringify({
      ts: new Date().toISOString(), lang, ip: req.ip, errs,
      hasFromTo: /^[A-Z]{3}$/i.test(String(b.from ?? "")) && /^[A-Z]{3}$/i.test(String(b.to ?? "")),
      hasFlight: !!String(b.flightNo ?? "").trim(),
      hasPrice: Number.isFinite(Number(b.price)) && Number(b.price) > 0,
      emailMatch: !!String(b.email ?? "") && (!String(b.email2 ?? "") || String(b.email) === String(b.email2 ?? "")),
      hasNames: (!!String(b.firstName ?? "").trim() && !!String(b.lastName ?? "").trim()) || (Array.isArray(b.pax) && !!String(b.pax[0]?.firstName ?? "").trim() && !!String(b.pax[0]?.lastName ?? "").trim()),
      hasNationality: !!String(b.nationality ?? "").trim(),
      depart: String(b.depart ?? ""), ret: String(b.ret ?? ""), trip: String(b.trip ?? ""),
    }) + "\n");
  } catch {}
}

// ─── Funnel log – kde ľudia vypadávajú medzi formulárom a platbou ──────────
const FUNNEL_LOG = "/opt/holdfare/data/funnel.jsonl";
function logFunnel(event, info = {}) {
  try {
    appendFileSync(FUNNEL_LOG, JSON.stringify({ ts: new Date().toISOString(), event, ...info }) + "\n");
  } catch {}
}

// ─── Verejná kontrola rezervácie (gralmo.com/verify, tretie strany) ────────
// Proxy na GRALMO backend – partner kľúč ostáva na serveri. GET, rate limit 30/min/IP.
const pnrLookupHits = new Map();
app.get("/api/pnr-lookup", async (req, res) => {
  try {
    const now = Date.now();
    const h = pnrLookupHits.get(req.ip) ?? { count: 0, reset: now + 60_000 };
    if (h.reset < now) { h.count = 0; h.reset = now + 60_000; }
    h.count += 1;
    pnrLookupHits.set(req.ip, h);
    if (h.count > 30) return res.status(429).json({ error: "rate_limited" });

    const pnr = String(req.query.pnr ?? "").toUpperCase().trim().slice(0, 12);
    const lastName = String(req.query.lastName ?? "").trim().slice(0, 60);
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (!/^[A-Z0-9]{6,12}$/.test(pnr) || !lastName) return res.status(400).json({ error: "invalid" });

    let flight = null, hotel = null;
    try { flight = await gralmo.verifyPnr(pnr, lastName); } catch { flight = null; }
    if (!flight) { try { hotel = await gralmo.verifyHotelHold(pnr, lastName); } catch { hotel = null; } }
    if (!flight && !hotel) return res.status(404).json({ error: "not_found" });

    if (flight) {
      return res.json({ kind: "flight", pnr: flight.pnr, status: flight.status, holdUntil: flight.holdUntil ?? null, pax: flight.pax ?? null, createdAt: flight.createdAt ?? null });
    }
    return res.json({ kind: "hotel", code: hotel.code ?? pnr, status: hotel.status, holdUntil: hotel.holdUntil ?? null, hotel: hotel.name ?? null, city: hotel.city ?? null });
  } catch {
    return res.status(500).json({ error: "server_error" });
  }
});

// ─── Anonymné sledovanie interakcií s objednávkovým formulárom ───────────────
// Žiadne cookies, žiadne hodnôt polí – len udalosti (otvoril, písal do poľa X,
// klikol odoslať, odišiel). Prečo ľudia neodošlú objednávku, bez hádkania.
const INTERACTION_LOG = "/opt/holdfare/data/interactions.jsonl";
const trackHits = new Map();
app.post("/api/track", express.json({ limit: "4kb" }), (req, res) => {
  try {
    const now = Date.now();
    const h = trackHits.get(req.ip) ?? { count: 0, reset: now + 60_000 };
    if (h.reset < now) { h.count = 0; h.reset = now + 60_000; }
    h.count += 1;
    trackHits.set(req.ip, h);
    if (h.count > 120) return res.status(429).end();
    const clean = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 40);
    const ev = clean(req.body?.ev);
    if (!ev) return res.status(400).end();
    const field = clean(req.body?.field);
    appendFileSync(INTERACTION_LOG, JSON.stringify({
      ts: new Date().toISOString(), ev, field: field || null,
      lang: String(req.body?.lang ?? "").slice(0, 5), ip: req.ip,
    }) + "\n");
  } catch { /* sledovanie nesmie nikdy rozbaviť stránku */ }
  res.json({ ok: true });
});

// Anonymný first-party prehľad zdrojov. Rate-limit a striktná validácia sú
// oddelené od objednávok; chyba merania nikdy neovplyvní rezerváciu.
const attributionHits = new Map();
app.post("/api/attribution", express.json({ limit: "4kb" }), (req, res) => {
  const now = Date.now();
  const hit = attributionHits.get(req.ip) ?? { count: 0, reset: now + 60_000 };
  if (hit.reset < now) { hit.count = 0; hit.reset = now + 60_000; }
  hit.count += 1;
  attributionHits.set(req.ip, hit);
  if (hit.count > 60) return res.status(429).end();

  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      !body.first || typeof body.first !== "object" ||
      !body.last || typeof body.last !== "object") return res.status(400).end();
  const parsed = parseAttribution(body);
  if (!parsed.visitorId) return res.status(400).end();
  try { recordAttributionEvent(parsed); } catch { /* meranie je best-effort */ }
  res.status(204).end();
});

app.post("/:lang/order", async (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  const lang = req.params.lang;
  const tr = t(lang);
  if (postLimited(req.ip) || botHit(req.body)) return botError(res, lang);
  const { errs, data } = validateOrder(req.body, tr);
  if (errs.length) {
    logFormError(req, lang, errs);
    return page(res, "order", lang, {
      form: req.body, selectedPlan: data.plan || "72h", errors: errs,
      hotelPlans: HOTEL_PLANS, packPrices: HPACK_PRICES,
    });
  }
  const orderId = "hf_" + crypto.randomBytes(9).toString("hex");
  const passengerCount = Math.max(1, data.pax.length);

  // Pred vytvorením Stripe platby znova overíme presne vybranú ponuku. Skryté
  // polia formulára nie sú zdrojom pravdy o cene, čase ani dopravcovi.
  let outboundFlight = null, outboundError = null;
  try {
    const found = await gralmo.getFlightOffer(data.sourceOfferId, passengerCount);
    outboundFlight = found.flight ?? null;
  } catch (e) { outboundError = e; }
  if (!outboundFlight) {
    logFunnel("outbound_offer_unavailable", { upstreamStatus: safeUpstreamStatus(outboundError) });
    return page(res, "order", lang, {
      form: req.body, selectedPlan: data.plan, errors: [tr.ord.noFlights],
      hotelPlans: HOTEL_PLANS, packPrices: HPACK_PRICES,
    });
  }
  Object.assign(data, {
    flightNo: outboundFlight.flightNo,
    price: Number(outboundFlight.priceLight),
    fromCity: outboundFlight.from?.city ?? data.fromCity,
    toCity: outboundFlight.to?.city ?? data.toCity,
    flightAirline: outboundFlight.airline || "",
    flightAircraft: outboundFlight.aircraft || "",
    flightStops: outboundFlight.stops ? 1 : 0,
    flightVia: outboundFlight.via || "",
    flightDepart: Number(outboundFlight.departMinutes),
    flightDur: Number(outboundFlight.durationMinutes),
  });

  // Voliteľný hotel v balíku – autoritatívne údaje z GRALMO, cena = polovica
  let hotel = null, hotelCents = 0, hNights = 0, hotelError = null;
  if (data.hotelId) {
    try {
      const found = await gralmo.searchHotels(data.hCity, data.hCheckin, data.hCheckout, data.hGuests);
      hotel = (found.hotels ?? []).find(
        (x) => String(x.id) === String(data.hotelId) && x.available !== false
      );
    } catch (e) {
      hotelError = e;
      hotel = null;
    }
    if (!hotel) {
      logFunnel("package_hotel_unavailable", { upstreamStatus: safeUpstreamStatus(hotelError) });
      return page(res, "order", lang, {
        form: req.body, selectedPlan: data.plan, errors: [tr.ht.errCity],
        hotelPlans: HOTEL_PLANS, packPrices: HPACK_PRICES,
      });
    }
    hotelCents = data.partnerCoupon ? PARTNER_PACK_CENTS : couponCents(HPACK_CENTS[data.hPlan], data.coupon);
    hNights = Math.round(
      (new Date(data.hCheckout + "T00:00:00Z").getTime() - new Date(data.hCheckin + "T00:00:00Z").getTime()) / 86400000
    );
  }

  // Spiatočný let overíme pred vytvorením platby. Skryté polia nie sú
  // autoritatívne: do objednávky uložíme presný let vrátený GRALMO API.
  let returnFlight = null, returnError = null;
  if (data.trip === "round") {
    try {
      const found = await gralmo.getFlightOffer(data.returnSourceOfferId, passengerCount);
      const f = found.flight ?? null;
      if (f) {
        returnFlight = {
          sourceOfferId: f.sourceOfferId,
          flightNo: f.flightNo, priceLight: Number(f.priceLight),
          airline: f.airline || "", aircraft: f.aircraft || "",
          stops: f.stops ? 1 : 0, via: f.via || "",
          departMinutes: Number(f.departMinutes), durationMinutes: Number(f.durationMinutes),
        };
      }
    } catch (e) { returnError = e; }
    if (!returnFlight) {
      logFunnel("return_offer_unavailable", { upstreamStatus: safeUpstreamStatus(returnError) });
      return page(res, "order", lang, {
        form: req.body, selectedPlan: data.plan, errors: [tr.ord.noFlights],
        hotelPlans: HOTEL_PLANS, packPrices: HPACK_PRICES,
      });
    }
  }

  const flightCents = data.partnerCoupon ? PARTNER_FLIGHT_CENTS : couponCents(PLAN_CENTS[data.plan], data.coupon);
  createOrder(orderId, data.plan, flightCents + hotelCents, {
    ...data,
    returnFlight,
    hotel: hotel ? {
      id: hotel.id, name: hotel.name, city: hotel.city, stars: hotel.stars,
      lat: hotel.lat ?? null, lon: hotel.lon ?? null,
      address: hotel.address ?? "", phone: hotel.phone ?? "",
      website: hotel.website ?? "", pricePerNight: hotel.pricePerNight ?? null,
    } : null,
    hPlan: hotel ? data.hPlan : null,
    hNights,
    hotelCents,
  });
  try { attachOrderAttribution(orderId, parseAttribution(req.body.attribution)); } catch { /* objednávka pokračuje */ }
  logFunnel("submit_ok", { lang, type: hotel ? "package" : "flight", plan: data.plan, cents: flightCents + hotelCents, orderId });
  const s = stripe();
  if (!s) {
    // Vývojový režim bez Stripe – objednávka ostáva 'created', platba sa doplní
    return res.status(503).render("error", {
      lang, langs: LANGS, rtl: RTL.has(lang), tr, company: COMPANY, plans: PLANS,
      helpEmail: HELP_EMAIL, noindex: NOINDEX,
      title: "Payments not configured",
      message: "Card payments are not configured on this server yet. Write to " + HELP_EMAIL + ".",
    });
  }
  try {
    const items = [{
      amountCents: flightCents,
      name: `Flight reservation hold – ${tr.plans.items[data.plan].name}`,
    }];
    if (hotel) {
      items.push({
        amountCents: hotelCents,
        name: `Hotel reservation hold ${Math.round(HPLAN_HOURS[data.hPlan] / 24)} days – package (half price)`,
        description: `${hotel.name}, ${hotel.city} · ${data.hCheckin} → ${data.hCheckout}`,
      });
    }
    const session = await createCheckoutSession({ orderId, items, lang });
    setOrderStatus(orderId, "created", { stripe_session: session.id });
    logFunnel("stripe_session", { lang, type: hotel ? "package" : "flight", plan: data.plan, cents: flightCents + hotelCents, orderId });
    res.redirect(303, session.url);
  } catch (e) {
    logFunnel("stripe_session_fail", { lang, type: hotel ? "package" : "flight", orderId });
    console.error("[order] Stripe session zlyhala:", e);
    res.status(502).render("error", {
      lang, langs: LANGS, rtl: RTL.has(lang), tr, company: COMPANY, plans: PLANS,
      helpEmail: HELP_EMAIL, noindex: NOINDEX,
      title: "Payment error",
      message: "The payment gateway did not respond. No money was taken. Write to " + HELP_EMAIL + ".",
    });
  }
});

app.get("/:lang/order/done", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  const order = getOrder(String(req.query.id ?? ""));
  if (!order) return next();
  logFunnel("return_success", { lang: req.params.lang, type: order.type ?? "flight", orderId: order.id });
  page(res, "order-done", req.params.lang, { order });
});

// ─── Claim link z postúpenej (partner-ref) objednávky ───────────────────────
// Zákazník klikol na odkaz v e-maili od partnera. Stripe session sa vytvorí
// až teraz – v schránke teda nikdy neleží expirovaný platobný link.
app.get("/:lang/claim", async (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  const lang = req.params.lang;
  const tr = t(lang);
  const claimFail = (title, message) => res.status(410).render("error", {
    lang, langs: LANGS, rtl: RTL.has(lang), tr, company: COMPANY, plans: PLANS,
    helpEmail: HELP_EMAIL, noindex: true, title, message,
  });
  const token = String(req.query.token ?? "").trim().slice(0, 80);
  if (!token) return claimFail("Invalid link", "The payment link is incomplete. Write to " + HELP_EMAIL + ".");
  const order = db.prepare(
    `SELECT * FROM orders WHERE json_extract(payload, '$.claimToken') = ?`
  ).get(token);
  if (!order || !String(order.source ?? "").startsWith("partner-ref:"))
    return claimFail("Invalid link", "We could not find this payment request. Write to " + HELP_EMAIL + ".");
  if (order.status === "held" || order.status === "paid") {
    const done = order.type === "hotel"
      ? `/${lang}/hotels/done?id=${order.id}`
      : `/${lang}/order/done?id=${order.id}`;
    return res.redirect(303, done);
  }
  if (order.status !== "created")
    return claimFail("Expired", "This payment request is no longer active. Write to " + HELP_EMAIL + " and we will help.");
  logFunnel("claim_click", { lang, type: order.type, orderId: order.id });
  const s = stripe();
  if (!s) return claimFail("Payments not configured", "Write to " + HELP_EMAIL + ".");
  const p = JSON.parse(order.payload);
  try {
    let session;
    if (order.type === "hotel") {
      session = await createCheckoutSession({
        orderId: order.id,
        amountCents: Number(order.amount_cents),
        lang,
        planName: `Hotel hold ${Math.round(HPLAN_HOURS[order.plan] / 24)} days`,
        successPath: `/${lang}/hotels/done`,
        cancelPath: `/${lang}/claim?token=${token}`,
      });
    } else {
      const hotelCents = Number(p.hotelCents ?? 0);
      const items = [{
        amountCents: Number(order.amount_cents) - hotelCents,
        name: `Flight reservation hold – ${tr.plans.items[order.plan]?.name ?? order.plan}`,
      }];
      if (p.hotel && p.hPlan) {
        items.push({
          amountCents: hotelCents,
          name: `Hotel reservation hold ${Math.round(HPLAN_HOURS[p.hPlan] / 24)} days – package (half price)`,
          description: `${p.hotel.name}, ${p.hotel.city} · ${p.hCheckin} → ${p.hCheckout}`,
        });
      }
      session = await createCheckoutSession({ orderId: order.id, items, lang });
    }
    setOrderStatus(order.id, "created", { stripe_session: session.id });
    logFunnel("claim_session", { lang, type: order.type, orderId: order.id });
    res.redirect(303, session.url);
  } catch (e) {
    console.error("[claim] Stripe session zlyhala:", e);
    claimFail("Payment error", "The payment gateway did not respond. No money was taken. Write to " + HELP_EMAIL + ".");
  }
});

// ─── Hotelový hold flow ──────────────────────────────────────────────────────
// 1) GET  /:lang/hotels       – vyhľadanie hotela + formulár hosta a plánu
// 2) POST /:lang/hotels       – validácia → overenie hotela proti GRALMO
//    (ceny z API, nie z hidden fieldov) → objednávka v DB → Stripe Checkout
// 3) Stripe zaplatí → webhook → fulfillHotelOrder → GRALMO hold → PDF e-mail
// 4) GET  /:lang/hotels/done  – stav: 'created' = platba prijatá, hold sa
//    vytvára · 'held' = kód a detaily. Žiadny IBAN – výlučne Stripe.

const HPLAN_HOURS = { "7d": 168, "14d": 336, "31d": 744 };
const HPLAN_CENTS = { "7d": 790, "14d": 2190, "31d": 3590 }; // cenník SERVERA
const HPACK_CENTS = { "7d": 395, "14d": 1095, "31d": 1795 }; // pack = polovica ceny plánu
const HOTEL_PLANS = [
  { key: "7d", price: "7,90" },
  { key: "14d", price: "21,90" },
  { key: "31d", price: "35,90" },
];
// Zobrazované pack ceny (polovica) – musia sedieť s HPACK_CENTS
const HPACK_PRICES = { "7d": "3,95", "14d": "10,95", "31d": "17,95" };

function hotelForm(res, lang, form, errors) {
  page(res, "hotels", lang, { form, errors, hotelPlans: HOTEL_PLANS, packPrices: HPACK_PRICES });
}

app.get("/:lang/hotels", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  if (req.query.cancelled) logFunnel("return_cancel", { lang: req.params.lang, type: "hotel" });
  const q = req.query;
  const form = {};
  const city = String(q.city ?? "").trim().slice(0, 60);
  const pnr = String(q.pnr ?? "").toUpperCase().trim().slice(0, 8);
  if (city) form.city = city;
  if (DATE_RE.test(String(q.checkin ?? ""))) form.checkin = String(q.checkin);
  if (DATE_RE.test(String(q.checkout ?? ""))) form.checkout = String(q.checkout);
  if (/^[1-9]$/.test(String(q.guests ?? ""))) form.guests = String(q.guests);
  if (/^[1-4]$/.test(String(q.rooms ?? ""))) form.rooms = String(q.rooms);
  if (/^[A-Z0-9]{6}$/.test(pnr)) form.flightPnr = pnr;
  hotelForm(res, req.params.lang, form, []);
});

app.post("/:lang/hotels", async (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  const lang = req.params.lang;
  const tr = t(lang);
  const b = req.body;
  if (postLimited(req.ip) || botHit(b)) return botError(res, lang);

  const city = String(b.city ?? "").trim().slice(0, 60);
  const checkin = String(b.checkin ?? "").trim();
  const checkout = String(b.checkout ?? "").trim();
  const guests = String(b.guests ?? "1");
  const rooms = String(b.rooms ?? "1");
  const plan = String(b.plan ?? "");
  const rawPax = (Array.isArray(b.pax) ? b.pax : []).slice(0, 9);
  const pax = [];
  let paxBad = false;
  for (const rp of rawPax) {
    const pfn = String(rp?.firstName ?? "").trim().slice(0, 60);
    const pln = String(rp?.lastName ?? "").trim().slice(0, 60);
    const pnt = String(rp?.nationality ?? "").toUpperCase().trim().slice(0, 2);
    if (!pfn && !pln && !pnt) continue; // prázdny voliteľný riadok
    if (!pfn || !pln || !COUNTRY_CODES.has(pnt)) { paxBad = true; continue; }
    pax.push({ firstName: pfn, lastName: pln, nationality: pnt });
  }
  const firstName = pax.length ? pax[0].firstName : String(b.firstName ?? "").trim().slice(0, 60);
  const lastName = pax.length ? pax[0].lastName : String(b.lastName ?? "").trim().slice(0, 60);
  const nationality = pax.length ? pax[0].nationality : String(b.nationality ?? "").toUpperCase().trim().slice(0, 2);
  const email = String(b.email ?? "").trim().slice(0, 120);
  const email2 = String(b.email2 ?? "").trim().slice(0, 120);
  const phone = String(b.phone ?? "").trim().slice(0, 20);
  const flightPnr = String(b.flightPnr ?? "").toUpperCase().trim().slice(0, 8);
  const pc = partnerCode(b);
  const coupon = pc ?? remindCode(b); // partner kód má prednosť

  const errs = [];
  if (!city || !/^[A-Za-zÀ-ž' -]{2,60}$/.test(city)) errs.push(tr.ht.errReq);
  if (!DATE_RE.test(checkin) || !DATE_RE.test(checkout) ||
      new Date(checkout + "T00:00:00Z").getTime() <= new Date(checkin + "T00:00:00Z").getTime())
    errs.push(tr.ht.errDates);
  if (!/^[1-9]$/.test(guests) || !/^[1-4]$/.test(rooms)) errs.push(tr.ht.errReq);
  if (!HPLAN_HOURS[plan]) errs.push(tr.ht.errReq);
  if (!firstName || !lastName) errs.push(tr.ht.errReq);
  if (!COUNTRY_CODES.has(nationality)) errs.push(tr.ht.errReq);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errs.push(tr.ht.errEmail);
  if (email2 && email2 !== email) errs.push(tr.ht.errEmail2);
  if (flightPnr && !/^[A-Z0-9]{6}$/.test(flightPnr)) errs.push(tr.ht.errPnr);

  const form = { city, checkin, checkout, guests, rooms, plan, firstName, lastName, nationality, email, email2, phone, flightPnr, coupon: coupon ?? "" };
  if (errs.length) return hotelForm(res, lang, form, [...new Set(errs)]);

  // Autoritatívne údaje o hoteli z GRALMO (hidden fieldy sa nedôverujú)
  let hotel;
  try {
    const found = await gralmo.searchHotels(city, checkin, checkout, guests);
    hotel = (found.hotels ?? []).find(
      (h) => String(h.id) === String(b.hotelId) && h.available !== false
    );
  } catch {
    hotel = null;
  }
  if (!hotel) return hotelForm(res, lang, form, [tr.ht.errCity]);

  const fullCents = pc ? PARTNER_HOTEL_CENTS : couponCents(HPLAN_CENTS[plan], coupon);
  const feeCents = flightPnr
    ? (pc ? PARTNER_PACK_CENTS : couponCents(HPACK_CENTS[plan], coupon))
    : fullCents;

  // Pack: PNR letenkového holdu sa overí ešte pred platbou
  if (flightPnr) {
    try {
      await gralmo.verifyPnr(flightPnr, lastName);
    } catch {
      return hotelForm(res, lang, form, [tr.ht.errPnr]);
    }
  }

  const nights = Math.round(
    (new Date(checkout + "T00:00:00Z").getTime() - new Date(checkin + "T00:00:00Z").getTime()) / 86400000
  );
  const orderId = "hh_" + crypto.randomBytes(9).toString("hex");
  createOrder(orderId, plan, feeCents, {
    type: "hotel", lang, coupon,
    hotel: {
      id: hotel.id, name: hotel.name, city: hotel.city, stars: hotel.stars,
      lat: hotel.lat ?? null, lon: hotel.lon ?? null,
      address: hotel.address ?? "", phone: hotel.phone ?? "",
      website: hotel.website ?? "", pricePerNight: hotel.pricePerNight ?? null,
    },
    checkin, checkout, rooms: Number(rooms), guests: Number(guests), nights,
    firstName, lastName, nationality, email, phone, flightPnr: flightPnr || null,
  });
  try { attachOrderAttribution(orderId, parseAttribution(b.attribution)); } catch { /* objednávka pokračuje */ }
  logFunnel("submit_ok", { lang, type: flightPnr ? "package" : "hotel", plan, cents: feeCents, orderId });

  const s = stripe();
  if (!s) {
    return res.status(503).render("error", {
      lang, langs: LANGS, rtl: RTL.has(lang), tr, company: COMPANY, plans: PLANS,
      helpEmail: HELP_EMAIL, noindex: NOINDEX,
      title: "Payments not configured",
      message: "Card payments are not configured on this server yet. Write to " + HELP_EMAIL + ".",
    });
  }
  try {
    const session = await createCheckoutSession({
      orderId,
      amountCents: feeCents,
      lang,
      planName: `Hotel hold ${Math.round(HPLAN_HOURS[plan] / 24)} days${flightPnr ? " + flight package" : ""}`,
      successPath: `/${lang}/hotels/done`,
      cancelPath: `/${lang}/hotels?cancelled=1`,
    });
    setOrderStatus(orderId, "created", { stripe_session: session.id });
    logFunnel("stripe_session", { lang, type: flightPnr ? "package" : "hotel", plan, cents: feeCents, orderId });
    res.redirect(303, session.url);
  } catch (e) {
    logFunnel("stripe_session_fail", { lang, type: flightPnr ? "package" : "hotel", orderId });
    console.error("[hotels] Stripe session zlyhala:", e);
    res.status(502).render("error", {
      lang, langs: LANGS, rtl: RTL.has(lang), tr, company: COMPANY, plans: PLANS,
      helpEmail: HELP_EMAIL, noindex: NOINDEX,
      title: "Payment error",
      message: "The payment gateway did not respond. No money was taken. Write to " + HELP_EMAIL + ".",
    });
  }
});

app.get("/:lang/hotels/done", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  const order = getOrder(String(req.query.id ?? ""));
  logFunnel("return_success", { lang: req.params.lang, type: "hotel", orderId: order?.id ?? null });
  if (!order || order.type !== "hotel") return next();
  if (order.status !== "held" && order.status !== "created") return next();
  const p = JSON.parse(order.payload);
  const fullCents = HPLAN_CENTS[order.plan];
  const feeCents = Number(order.amount_cents);
  page(res, "hotel-done", req.params.lang, {
    hold: {
      code: order.pnr ?? "",
      pending: order.status === "created",
      hotelName: p.hotel.name,
      hotelCity: p.hotel.city,
      checkin: p.checkin,
      checkout: p.checkout,
      rooms: p.rooms,
      holdUntil: p.holdUntil ?? null,
      price: (feeCents / 100).toFixed(2),
      fullPrice: (fullCents / 100).toFixed(2),
      pack: Boolean(p.flightPnr),
    },
  });
});

// ─── GRALMO retry – prechodný výpadok nesmie znamenať automatický refund ────
// 3 pokusy (okamžite, +4 s, +15 s). Až potom sa hold vydá za zlyhaný.
async function gralmoRetry(fn, tries = 3, delays = [4000, 15000]) {
  let last;
  for (let i = 0; i < tries; i++) {
    try { return await fn(); }
    catch (e) {
      last = e;
      if (i < tries - 1) {
        console.warn(`[gralmo] pokus ${i + 1}/${tries} zlyhal (${e.message}) – opakujem za ${delays[i] / 1000} s`);
        await new Promise((r) => setTimeout(r, delays[i]));
      }
    }
  }
  throw last;
}

/**
 * Vytvorenie holdu po zaplatení. Idempotentné – opakovaný webhook nič
 * nerozbije. Pri zlyhaní GRALMO stav failed, notifikácie a manuálne posúdenie.
 */
async function fulfillOrder(orderId, { paymentIntent, payerEmail }) {
  const order = getOrder(orderId);
  if (!order || order.status !== "created") return; // už vybavené / zrušené
  const p = JSON.parse(order.payload);
  const tr = t("en");
  // Bezpecna konverzia minut: prazdny retazec / neplatna hodnota -> null (Number("") je 0!)
  const toMin = (v) => {
    const s = String(v ?? "").trim();
    if (s === "") return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  };
  // Staršie objednávky môžu mať neúplné údaje. Dopĺňame ich iba z presne
  // zodpovedajúceho čísla letu – nikdy z prvého leta v zozname.
  const hasStopMismatch = () =>
    (String(p.flightNo ?? "").includes("/") && Number(p.flightStops) !== 1) ||
    (Number(p.flightStops) === 1 && !/^[A-Z]{3}$/.test(String(p.flightVia ?? "")));
  if (toMin(p.flightDepart) == null || toMin(p.flightDur) == null ||
      !p.flightAirline || !p.flightAircraft || hasStopMismatch()) {
    try {
      const sched = await gralmoRetry(() => gralmo.searchFlights(p.from, p.to, p.depart), 2);
      const list = Array.isArray(sched?.flights) ? sched.flights : [];
      const f = list.find((x) => String(x.flightNo ?? "") === String(p.flightNo ?? "")) ?? null;
      if (f) {
        if (toMin(p.flightDepart) == null && Number.isFinite(Number(f.departMinutes))) p.flightDepart = Number(f.departMinutes);
        if (toMin(p.flightDur) == null && Number.isFinite(Number(f.durationMinutes))) p.flightDur = Number(f.durationMinutes);
        if (!p.flightAirline && f.airline) p.flightAirline = f.airline;
        if (!p.flightAircraft && f.aircraft) p.flightAircraft = f.aircraft;
        if (f.stops != null && Number(p.flightStops) !== Number(f.stops)) p.flightStops = Number(f.stops) === 1 ? 1 : 0;
        if (f.via && (!p.flightVia || Number(p.flightStops) === 1)) p.flightVia = String(f.via).toUpperCase();
      }
    } catch (e) {
      console.error("[fulfill] doplnenie udajov letu zlyhalo:", e.message);
    }
  }
  try {
    const departMinutes = toMin(p.flightDepart);
    const durationMinutes = toMin(p.flightDur);
    if (!p.flightAirline || !p.flightAircraft ||
        !Number.isInteger(departMinutes) || departMinutes < 0 || departMinutes > 1439 ||
        !Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 10080 ||
        hasStopMismatch()) {
      throw new Error("incomplete_or_inconsistent_flight_data");
    }
    const passengers = passengersFromOrder(p);
    const paxList = passengers;
    const paxLine = paxList.length > 1 ? " · " + paxList.length + " passengers: " + paxList.map((px) => px.firstName + " " + px.lastName).join(", ") : "";
    const cancelCreatedHold = async (created, label) => {
      if (!created?.pnr) return;
      try {
        await gralmoRetry(() => gralmo.cancelHold(created.pnr, p.lastName), 2);
      } catch (cancelError) {
        console.error(`[fulfill] ${orderId} nepodarilo sa zrušiť ${label} hold ${created.pnr}:`, cancelError.message);
      }
    };
    const hold = await gralmoRetry(() => gralmo.createHold({
      sourceOfferId: p.sourceOfferId,
      externalOrderId: orderId,
      hours: PLAN_HOURS[order.plan],
      passengers,
    }), 3);
    let view;
    try {
      const verified = await gralmoRetry(() => gralmo.verifyPnr(hold.pnr, p.lastName), 2);
      gralmo.assertPaxCount(verified, passengers.length);
      view = makeHoldView(hold, order, p);
    } catch (e) {
      await cancelCreatedHold(hold, "odletový");
      throw e;
    }

    // Návrat je samostatný hold z presne vybratej ponuky s vlastným
    // deterministickým ID, aby opakovaný webhook nevytvoril duplicitu.
    let retHold = null, retFlight = null, retView = null;
    if (p.trip === "round" && DATE_RE.test(String(p.ret ?? ""))) {
      try {
        retFlight = p.returnFlight ?? null;
        if (!retFlight?.sourceOfferId) {
          const sched = await gralmoRetry(() => gralmo.searchFlights(p.to, p.from, p.ret, passengers.length), 2);
          const candidates = Array.isArray(sched?.flights) ? sched.flights : [];
          retFlight = candidates.find((f) => String(f.flightNo ?? "") === String(retFlight?.flightNo ?? "")) ?? null;
        }
        if (!retFlight?.sourceOfferId) throw new Error("return_flight_not_available");
        const returnExternalOrderId = "hf_" + crypto.createHash("sha256").update(orderId + ":return").digest("hex").slice(0, 18);
        retHold = await gralmoRetry(() => gralmo.createHold({
          sourceOfferId: retFlight.sourceOfferId,
          externalOrderId: returnExternalOrderId,
          hours: PLAN_HOURS[order.plan],
          passengers,
        }), 3);
        const verifiedReturn = await gralmoRetry(() => gralmo.verifyPnr(retHold.pnr, p.lastName), 2);
        gralmo.assertPaxCount(verifiedReturn, passengers.length);
        retView = makeHoldView(retHold, order, p);
        console.log(`[fulfill] ${orderId} návratový hold ${retHold.pnr} (${p.to} → ${p.from}, ${p.ret})`);
      } catch (e) {
        console.error(`[fulfill] ${orderId} návratový hold ZLYHAL (${p.to} → ${p.from}, ${p.ret}):`, e.message);
        await cancelCreatedHold(retHold, "návratový");
        await cancelCreatedHold(hold, "odletový");
        throw e;
      }
    }

    try {
      saveOrderHoldSnapshot(orderId, hold);
      if (retHold) {
        retHold.leg = "return";
        saveOrderHoldSnapshot(orderId, retHold);
      }
    } catch (e) {
      await cancelCreatedHold(retHold, "návratový");
      await cancelCreatedHold(hold, "odletový");
      throw e;
    }

    // Voliteľný hotel v balíku – vytvorí sa hneď po lete, referencia = PNR letu.
    // Pri zlyhaní hotela letenka ostáva; hotelová časť ide na manuálne posúdenie.
    let hotelInfo = null, hotelFail = null, hotelAttachments = [];
    if (p.hotel && p.hPlan) {
      try {
        let hotel = null;
        try {
          const found = await gralmo.searchHotels(p.hotel.city, p.hCheckin, p.hCheckout, p.hGuests);
          hotel = (found.hotels ?? []).find(
            (x) => String(x.id) === String(p.hotel.id) && x.available !== false
          );
        } catch {
          hotel = null;
        }
        if (!hotel) hotel = p.hotel; // fallback na overený snapshot z objednávky
        const hh = await gralmoRetry(() => gralmo.createHotelHold({
          hotel, checkin: p.hCheckin, checkout: p.hCheckout,
          rooms: Number(p.hRooms), holdHours: HPLAN_HOURS[p.hPlan],
          guests: passengers,
          flightPnr: hold.pnr,
        }), 3);
        const code = hh.code ?? hh.pnr ?? hh.hold?.code;
        const holdUntil = hh.holdUntil ?? hh.hold?.holdUntil;
        if (!code || !holdUntil) throw new Error("gralmo_empty_response");
        hotelInfo = { code, holdUntil, hotel };
        try {
          const map = hotel.lat != null && hotel.lon != null
            ? await mapPng(Number(hotel.lat), Number(hotel.lon))
            : null;
          const pdf = await hotelPdf({
            code, hotelName: hotel.name, stars: hotel.stars, city: hotel.city,
            address: hotel.address ?? `${hotel.city}`,
            phone: hotel.phone || "", website: hotel.website || "",
            mapPng: map,
            checkin: p.hCheckin, checkout: p.hCheckout, nights: p.hNights,
            rooms: Number(p.hRooms), guests: Number(p.hGuests),
            rate: hotel.pricePerNight ?? null,
            total: hotel.pricePerNight != null ? hotel.pricePerNight * p.hNights : null,
            guest: `${p.firstName} ${p.lastName}`,
            holdHours: Math.round(HPLAN_HOURS[p.hPlan] / 24), holdUntil,
            fee: Number(p.hotelCents) / 100,
          });
          hotelAttachments.push({
            filename: `holdfare-hotel-${code}.pdf`,
            content: pdf,
            contentType: "application/pdf",
          });
        } catch (e) {
          console.error("[fulfill] hotel PDF sa nepodarilo vygenerovať:", e.message);
        }
      } catch (e) {
        hotelFail = e;
        console.error(`[fulfill] ${orderId} hotel v balíku zlyhal:`, e.message);
        logEvent("holdfare", "manual_review_required", {
          orderId, reason: "package_hotel_failed", error: e.message,
          hotelCents: Number(p.hotelCents) || null,
        }, orderId);
        await notifyOwner(
          `HoldFare MANUAL REVIEW ${orderId}: package hotel`,
          `Flight hold ${hold.pnr} is valid. Hotel creation failed: ${e.message}\nHotel fee: €${(Number(p.hotelCents) / 100).toFixed(2)}\nNo automatic refund has been issued.`
        );
      }
    }

    setOrderStatus(orderId, "held", {
      pnr: hold.pnr, stripe_payment: paymentIntent,
      hotel_code: hotelInfo ? hotelInfo.code : null,
      return_pnr: retHold ? retHold.pnr : null,
    });

    const hotelText = hotelInfo
      ? `\n\nHotel hold: ${hotelInfo.code}\n${hotelInfo.hotel.name}, ${hotelInfo.hotel.city} (${"★".repeat(hotelInfo.hotel.stars)})\n${p.hCheckin} → ${p.hCheckout} · held for ${HPLAN_HOURS[p.hPlan]} hours until ${hotelInfo.holdUntil}.\nHotel package fee: €${(Number(p.hotelCents) / 100).toFixed(2)} (half price, paid together with the flight). The hotel confirmation PDF is attached.`
      : hotelFail
        ? `\n\nUnfortunately the hotel hold could not be created automatically. No automatic refund has been issued. The paid hotel fee of €${(Number(p.hotelCents) / 100).toFixed(2)} is pending manual review; your flight hold remains fully valid. Our team will contact you.`
        : "";
    const hotelHtml = hotelInfo
      ? `<hr><h3>Hotel hold</h3><p>Reference: <strong>${hotelInfo.code}</strong><br>${hotelInfo.hotel.name}, ${hotelInfo.hotel.city} (${"★".repeat(hotelInfo.hotel.stars)})<br>${p.hCheckin} → ${p.hCheckout} · held until ${hotelInfo.holdUntil}<br>Package fee: €${(Number(p.hotelCents) / 100).toFixed(2)} (half price) – hotel PDF attached.</p>`
      : hotelFail
        ? `<hr><p><strong>Hotel hold:</strong> could not be created automatically. <strong>No automatic refund has been issued.</strong> The paid hotel fee of €${(Number(p.hotelCents) / 100).toFixed(2)} is pending manual review; your flight hold remains fully valid. Our team will contact you.</p>`
        : "";

    const viewFlightNo = gralmoFlightNumber(view.pnr, view.createdAt);
    const retFlightNo = retView ? gralmoFlightNumber(retView.pnr, retView.createdAt) : "";
    const retText = retView
      ? `\n\nReturn flight: ${retView.from} → ${retView.to} · ${retView.date} · GRALMO Air flight ${retFlightNo}\nReturn booking reference: ${retView.pnr}\nVerify return: ${retView.verifyUrl}`
      : "";

    // Upsell: hotel hold pre víza (iba keď si klient hotel nekúpil)
    const hotelUpsell = (!hotelInfo && !hotelFail && !p.hotel)
      ? `\n\nNeed a hotel reservation for your visa file too? A verifiable hotel hold at your destination costs from €7.90 and is accepted by consulates as proof of accommodation: https://holdfare.com/en/hotels`
      : "";
    const hotelUpsellHtml = (!hotelInfo && !hotelFail && !p.hotel)
      ? `<hr><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 6px;"><tr><td style="padding:12px 16px;background:#eff6ff;border:1.5px solid #dbeafe;border-left:6px solid #2563eb;border-radius:10px;font-size:13px;color:#0f172a;">Need a <strong>hotel reservation</strong> for your visa file too? A verifiable hotel hold at your destination costs from <strong>€7.90</strong> and is accepted by consulates as proof of accommodation. <a href="https://holdfare.com/en/hotels" style="color:#1d4ed8;font-weight:700;">Get a hotel hold →</a></td></tr></table>`
      : "";

    const retHtml = retView
      ? `<hr><h3>Return flight</h3><p>${retView.fromCity} (${retView.from}) &rarr; ${retView.toCity} (${retView.to})<br>GRALMO Air · Flight ${retFlightNo} · ${retView.date}<br>Return booking reference: <strong>${retView.pnr}</strong> – verifiable the same way.</p>`
      : "";

    await sendItinerary({
      to: p.email,
      cc: payerEmail && payerEmail.toLowerCase() !== p.email.toLowerCase() ? [payerEmail] : [],
      subject: hotelInfo
        ? `HoldFare: flight ${view.pnr}${retView ? " + return " + retView.pnr : ""} + hotel ${hotelInfo.code} held`
        : `HoldFare: reservation held – ${view.pnr}${retView ? " (round trip, return " + retView.pnr + ")" : ""} (${view.from} → ${view.to})`,
      text: `Hello ${p.firstName},\n\nyour reservation is held. Booking reference: ${view.pnr}\n${view.from} → ${view.to} · ${view.date} · GRALMO Air flight ${viewFlightNo}${paxLine}\nDeparture: ${view.time} · duration: ${view.duration} · ${view.aircraft}\nHeld for ${view.holdHours} hours until ${view.holdUntil}.\nVerify online: ${view.verifyUrl}\nThe PDF itinerary is attached.${retText}${hotelText}${hotelUpsell}\n\nPharmavita Bohemia s.r.o. – ${HELP_EMAIL}`,
      html: holdConfirmHtml({
        ...view,
        firstName: p.firstName,
        helpEmail: HELP_EMAIL,
        ret: retView,
      }) + retHtml + hotelHtml + hotelUpsellHtml,
      reservation: {
        ...view,
        return: retView ? { ...retView } : null,
      },
      attachments: hotelAttachments,
    });
    console.log(`[fulfill] ${orderId} → held, PNR ${hold.pnr}${retHold ? " + return " + retHold.pnr : ""}${hotelInfo ? " + hotel " + hotelInfo.code : ""}${hotelFail ? " (hotel manual review)" : ""}`);
  } catch (e) {
    console.error(`[fulfill] ${orderId} GRALMO zlyhal:`, e.message);
    setOrderStatus(orderId, "failed", { stripe_payment: paymentIntent });
    logEvent("holdfare", "manual_review_required", {
      orderId, reason: "flight_fulfillment_failed", error: e.message,
      paymentIntent, amountCents: Number(order.amount_cents),
    }, orderId);
    await notifyOwner(
      `HoldFare MANUAL REVIEW ${orderId}: flight`,
      `Flight fulfillment failed: ${e.message}\nAmount: €${(Number(order.amount_cents) / 100).toFixed(2)}\nPaymentIntent: ${paymentIntent}\nNo automatic refund has been issued.`
    );
    const subject = "HoldFare: reservation pending manual review";
    const text = `Hello ${p.firstName},\n\nwe received your payment of €${(Number(order.amount_cents) / 100).toFixed(2)}, but the airline reservation for ${p.from} → ${p.to} on ${p.depart} could not be created automatically.\nNo automatic refund has been issued. Your order is pending manual review and our team will contact you.\n\nPharmavita Bohemia s.r.o. – ${HELP_EMAIL}`;
    await sendItinerary({
      to: p.email,
      cc: payerEmail && payerEmail.toLowerCase() !== p.email.toLowerCase() ? [payerEmail] : [],
      subject, text,
      html: `<p>We received your payment, but the reservation could not be created automatically.</p><p><strong>No automatic refund has been issued.</strong> Your order is pending manual review and our team will contact you.</p><p>Support: <a href="mailto:${HELP_EMAIL}">${HELP_EMAIL}</a></p>`,
    });
  }
}

/**
 * Hotelový hold po zaplatení – zopakuje dostupnosť hotela, vytvorí hold
 * cez GRALMO, odošle PDF. Pri zlyhaní stav failed a manuálne posúdenie.
 */
async function fulfillHotelOrder(orderId, { paymentIntent, payerEmail }) {
  const order = getOrder(orderId);
  if (!order || order.status !== "created" || order.type !== "hotel") return;
  const p = JSON.parse(order.payload);
  const h = p.hotel;
  const tr = t(p.lang ?? "en");
  const amount = (Number(order.amount_cents) / 100).toFixed(2);
  try {
    // Opätovná kontrola dostupnosti – medzi objednávkou a platbou mohlo ubehnúť
    let hotel = null;
    try {
      const found = await gralmo.searchHotels(h.city ?? p.hotelCity, p.checkin, p.checkout, p.guests);
      hotel = (found.hotels ?? []).find(
        (x) => String(x.id) === String(h.id) && x.available !== false
      );
    } catch {
      hotel = null;
    }
    if (!hotel) hotel = h; // fallback na overený snapshot z objednávky
    const hold = await gralmoRetry(() => gralmo.createHotelHold({
      hotel, checkin: p.checkin, checkout: p.checkout,
      rooms: Number(p.rooms), holdHours: HPLAN_HOURS[order.plan],
      guests: [{ firstName: p.firstName, lastName: p.lastName, email: p.email, phone: p.phone, nationality: p.nationality }],
      flightPnr: p.flightPnr || undefined,
    }), 3);
    const code = hold.code ?? hold.pnr ?? hold.hold?.code;
    const holdUntil = hold.holdUntil ?? hold.hold?.holdUntil;
    if (!code || !holdUntil) throw new Error("gralmo_empty_response");
    setOrderStatus(orderId, "held", { pnr: code, type: "hotel", stripe_payment: paymentIntent });

    let hotelAttachments = [];
    try {
      const map = hotel.lat != null && hotel.lon != null
        ? await mapPng(Number(hotel.lat), Number(hotel.lon))
        : null;
      const pdf = await hotelPdf({
        code, hotelName: hotel.name, stars: hotel.stars, city: hotel.city,
        address: hotel.address ?? `${hotel.city}`,
        phone: hotel.phone || "",
        website: hotel.website || "",
        mapPng: map,
        checkin: p.checkin, checkout: p.checkout, nights: p.nights,
        rooms: Number(p.rooms), guests: Number(p.guests),
        rate: hotel.pricePerNight ?? null,
        total: hotel.pricePerNight != null ? hotel.pricePerNight * p.nights : null,
        guest: `${p.firstName} ${p.lastName}`,
        holdHours: Math.round(HPLAN_HOURS[order.plan] / 24), holdUntil,
        fee: Number(order.amount_cents) / 100,
      });
      hotelAttachments.push({
        filename: `holdfare-hotel-${code}.pdf`,
        content: pdf,
        contentType: "application/pdf",
      });
    } catch (e) {
      console.error("[fulfill-hotel] PDF sa nepodarilo vygenerovať:", e.message);
    }
    await sendItinerary({
      to: p.email,
      cc: payerEmail && payerEmail.toLowerCase() !== p.email.toLowerCase() ? [payerEmail] : [],
      subject: `HoldFare: hotel hold ${code} – ${hotel.name}, ${hotel.city}`,
      text: `Hello ${p.firstName},\n\nyour hotel hold is confirmed. Reference: ${code}\n${hotel.name}, ${hotel.city} (${"★".repeat(hotel.stars)})\n${p.checkin} → ${p.checkout} · ${p.rooms} room(s)\nHeld for ${HPLAN_HOURS[order.plan]} hours until ${holdUntil}.\n\nService fee: €${amount}${p.flightPnr ? ` (package with flight ${p.flightPnr}, half price)` : ""} – paid by card.\n\nThis is a hold reservation only, not a paid booking – the room is held in your name until the hold expiry and released afterwards.\n\nVerify any time at ${buildVerificationUrl(code, p.lastName)}\n\nPharmavita Bohemia s.r.o. – ${HELP_EMAIL}`,
      html: hotelConfirmHtml({
        firstName: p.firstName, lastName: p.lastName, code, hotelName: hotel.name, hotelCity: hotel.city, stars: hotel.stars,
        checkin: p.checkin, checkout: p.checkout, rooms: Number(p.rooms),
        holdHours: HPLAN_HOURS[order.plan], holdUntil,
        amount, fullAmount: (HPLAN_CENTS[order.plan] / 100).toFixed(2),
        pack: Boolean(p.flightPnr), helpEmail: HELP_EMAIL,
      }),
      attachments: hotelAttachments,
    });
    console.log(`[fulfill-hotel] ${orderId} → held, kód ${code}${p.flightPnr ? " (pack)" : ""}`);
  } catch (e) {
    console.error(`[fulfill-hotel] ${orderId} GRALMO zlyhal:`, e.message);
    setOrderStatus(orderId, "failed", { stripe_payment: paymentIntent });
    logEvent("holdfare", "manual_review_required", {
      orderId, reason: "hotel_fulfillment_failed", error: e.message,
      paymentIntent, amountCents: Number(order.amount_cents),
    }, orderId);
    await notifyOwner(
      `HoldFare MANUAL REVIEW ${orderId}: hotel`,
      `Hotel fulfillment failed: ${e.message}\nAmount: €${amount}\nPaymentIntent: ${paymentIntent}\nNo automatic refund has been issued.`
    );
    await sendItinerary({
      to: p.email,
      cc: payerEmail && payerEmail.toLowerCase() !== p.email.toLowerCase() ? [payerEmail] : [],
      subject: "HoldFare: hotel reservation pending manual review",
      text: `Hello ${p.firstName},\n\nwe received your payment of €${amount}, but the hotel hold for ${h.name}, ${h.city} (${p.checkin} → ${p.checkout}) could not be created automatically.\nNo automatic refund has been issued. Your order is pending manual review and our team will contact you.\n\nPharmavita Bohemia s.r.o. – ${HELP_EMAIL}`,
      html: `<p>We received your payment, but the hotel reservation could not be created automatically.</p><p><strong>No automatic refund has been issued.</strong> Your order is pending manual review and our team will contact you.</p><p>Support: <a href="mailto:${HELP_EMAIL}">${HELP_EMAIL}</a></p>`,
    });
  }
}

// ─── Admin prehľad predaja (chránený tokenom, noindex) ──────────────────────
// Prístup: /admin?key=<ADMIN_TOKEN>. Heslá/PNR sa v prehľade nezobrazujú –
// len stavy, sumy a kódy objednávok.
app.get("/admin", (req, res) => {
  const token = process.env.ADMIN_TOKEN ?? "";
  const presented = String(req.query.key ?? "");
  const ok = token && presented &&
    crypto.timingSafeEqual(
      Buffer.from(presented.padEnd(64).slice(0, 64)),
      Buffer.from(token.padEnd(64).slice(0, 64))
    );
  if (!ok) {
    res.set("WWW-Authenticate", 'Bearer realm="admin"');
    return res.status(401).json({ error: "unauthorized" });
  }
  const s = orderStats();
  const eur = (c) => `€${(c / 100).toFixed(2)}`;
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const statCard = (label, r) => `
    <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px 18px;min-width:150px">
      <div style="font-size:11px;letter-spacing:1.5px;color:#5b6472">${label}</div>
      <div style="font-size:22px;font-weight:800;color:#0f172a;margin-top:4px">${r.orders} obj.</div>
      <div style="font-size:14px;color:#0a7a5c;font-weight:700">${eur(r.held_cents)} held</div>
      ${r.refunded_cents ? `<div style="font-size:12px;color:#b91c1c">${eur(r.refunded_cents)} refund</div>` : ""}
    </div>`;
  const statusColor = { held: "#0a7a5c", created: "#b45309", refunded: "#b91c1c", failed: "#b91c1c", cancelled: "#5b6472" };
  const rows = s.recent.map((o) => `
    <tr>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;font-family:monospace;font-size:12px">${esc(o.id.slice(0, 12))}…</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5">${esc(o.type ?? "flight")}${o.hotel_code ? " +hotel" : ""}</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5">${esc(o.plan)}</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;text-align:right">${eur(o.amount_cents)}</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;color:${statusColor[o.status] ?? "#0f172a"};font-weight:700">${esc(o.status)}</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;font-family:monospace;font-size:12px">${esc(o.pnr ?? o.hotel_code ?? "—")}</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;color:#5b6472;font-size:12px">${esc(o.created_at)}</td>
    </tr>`).join("");
  const typeRows = s.byType.map((r) => `
    <tr><td style="padding:6px 10px;border-top:1px solid #eef1f5">${esc(r.type ?? "flight")}</td>
        <td style="padding:6px 10px;border-top:1px solid #eef1f5">${esc(r.status)}</td>
        <td style="padding:6px 10px;border-top:1px solid #eef1f5;text-align:right">${r.c}</td>
        <td style="padding:6px 10px;border-top:1px solid #eef1f5;text-align:right">${eur(r.cents)}</td></tr>`).join("");
  const sourceTable = (label, sourceRows) => `
    <h2>Zdroje – ${label}</h2>
    <div style="overflow-x:auto"><table><tr><th>Zdroj</th><th style="text-align:right">Návštevníci</th><th style="text-align:right">Objednávky</th><th style="text-align:right">Holdy</th><th style="text-align:right">Tržba z holdov</th><th style="text-align:right">Konverzia</th></tr>
    ${sourceRows.length ? sourceRows.map((r) => `<tr>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;font-weight:700">${esc(r.source)}</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;text-align:right">${r.visitors}</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;text-align:right">${r.orders}</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;text-align:right">${r.held}</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;text-align:right">${eur(r.held_cents)}</td>
      <td style="padding:8px 10px;border-top:1px solid #eef1f5;text-align:right">${r.visitors ? `${Number(r.conversion).toFixed(1)} %` : "—"}</td>
    </tr>`).join("") : `<tr><td colspan="6" style="padding:12px 10px;border-top:1px solid #eef1f5;color:#5b6472">Zatiaľ bez údajov</td></tr>`}</table></div>`;
  res.send(`<!DOCTYPE html><html lang="sk"><head><meta charset="utf-8">
<meta name="robots" content="noindex,nofollow"><title>HoldFare – prehľad predaja</title>
<style>body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;background:#f6f8fb;color:#0f172a;margin:0;padding:28px}
h1{font-size:20px;margin:0 0 4px}h2{font-size:14px;margin:26px 0 10px;color:#334155}
.muted{color:#5b6472;font-size:13px}.cards{display:flex;gap:14px;flex-wrap:wrap}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;font-size:13px}
th{background:#f1f5f9;text-align:left;padding:8px 10px;font-size:11px;letter-spacing:1px;color:#5b6472}</style></head><body>
<h1>HoldFare – prehľad predaja</h1>
<p class="muted">Aktualizované ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC</p>
<h2>Tržba</h2>
<div class="cards">
  ${statCard("DNES", s.today)}${statCard("7 DNÍ", s.week)}${statCard("30 DNÍ", s.month)}${statCard("CELKOM", s.all)}
</div>
${sourceTable("DNES", s.sources.today)}
${sourceTable("7 DNÍ", s.sources.week)}
${sourceTable("30 DNÍ", s.sources.month)}
<h2>Podľa typu a stavu</h2>
<table><tr><th>Typ</th><th>Stav</th><th style="text-align:right">Počet</th><th style="text-align:right">Suma</th></tr>${typeRows}</table>
<h2>Posledných ${s.recent.length} objednávok</h2>
<table><tr><th>ID</th><th>Typ</th><th>Plán</th><th style="text-align:right">Suma</th><th>Stav</th><th>PNR</th><th>Vytvorená</th></tr>${rows}</table>
</body></html>`);
});

// ─── B2B partner program — prihláška agentúry ────────────────────────────────
app.get("/:lang/partners", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  page(res, "partners", req.params.lang, { form: {}, errors: [], done: false });
});

app.post("/:lang/partners", (req, res, next) => {
  if (!LANGS.includes(req.params.lang)) return next();
  const lang = req.params.lang;
  const tr = t(lang);
  if (postLimited(req.ip) || botHit(req.body)) return botError(res, lang);
  const b = req.body;
  const form = {
    agency: String(b.agency ?? "").trim().slice(0, 120),
    country: String(b.country ?? "").trim().slice(0, 60),
    website: String(b.website ?? "").trim().slice(0, 160),
    contact: String(b.contact ?? "").trim().slice(0, 80),
    email: String(b.email ?? "").trim().slice(0, 120),
    phone: String(b.phone ?? "").trim().slice(0, 24),
    volume: String(b.volume ?? "").trim().slice(0, 10),
    usecase: String(b.usecase ?? "").trim().slice(0, 10),
    message: String(b.message ?? "").trim().slice(0, 2000),
  };
  const errs = [];
  if (!form.agency || !form.country || !form.contact) errs.push(tr.ord.errReq);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errs.push(tr.ord.errEmail);
  if (!["1-10", "10-50", "50-200", "200+"].includes(form.volume)) errs.push(tr.ord.errReq);
  if (form.website && !/^https?:\/\/\S+$/.test(form.website)) errs.push(tr.ord.errReq);
  if (errs.length)
    return page(res, "partners", lang, { form, errors: [...new Set(errs)], done: false });
  try {
    createPartnerRequest(form);
  } catch (e) {
    console.error("[partners] uloženie zlyhalo:", e.message);
    return page(res, "partners", lang, { form, errors: [tr.ord.errReq], done: false });
  }
  console.log(`[partners] nová žiadosť: ${form.agency} <${form.email}> (${form.country}), objem ${form.volume}`);
  page(res, "partners", lang, { form: {}, errors: [], done: true });
});

// ─── B2B Partner API (/api/v1, auth X-Partner-Key) ──────────────────────────
app.get("/api/v1", partnerApiInfo);
app.use("/api/v1", partnerApi);

app.use((req, res) => {
  res.status(404).render("error", {
    lang: "en", langs: LANGS, rtl: false, tr: t("en"),
    company: COMPANY, plans: PLANS, helpEmail: HELP_EMAIL, noindex: NOINDEX,
    title: "Not found", message: "The page you asked for does not exist.",
  });
});

app.listen(PORT, () => {
  console.log(`holdfare.com listening on :${PORT} (noindex=${NOINDEX})`);
  console.log(
    "gralmo configured:",
    Boolean(process.env.GRALMO_API_URL && process.env.GRALMO_PARTNER_KEY)
  );
});
