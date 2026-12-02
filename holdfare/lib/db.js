// ─── holdfare.com – SQLite úložisko (node:sqlite, Node >= 22.5) ────────────
// Súbor data/holdfare.db – NIKDY nie je vo webovom koreni servírovaný
// (server servíruje len public/ a views/). Zálohy rieši ops mimo tohto disku.

import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(path.join(DATA_DIR, "holdfare.db"));

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS webhook_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL,               -- 'gralmo' | 'stripe'
    event TEXT NOT NULL,
    payload TEXT NOT NULL,              -- surový JSON
    pnr TEXT,
    received_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,                -- náš interný kód objednávky
    pnr TEXT,                           -- PNR z GRALMO (až po vytvorení holdu)
    status TEXT NOT NULL DEFAULT 'created', -- created|paid|held|failed|refunded|cancelled
    plan TEXT NOT NULL,                 -- 48h|5d|10d
    amount_cents INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'eur',
    payload TEXT NOT NULL,              -- údaje z formulára (JSON)
    stripe_session TEXT,
    stripe_payment TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_events_pnr ON webhook_events(pnr);
  CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

  CREATE TABLE IF NOT EXISTS sent_emails (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    "to" TEXT NOT NULL,
    subject TEXT NOT NULL,
    text TEXT,
    html TEXT,
    pnr TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_sent_to ON sent_emails("to");

  CREATE TABLE IF NOT EXISTS partner_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    agency TEXT NOT NULL,
    country TEXT NOT NULL,
    website TEXT,
    contact TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    volume TEXT,
    usecase TEXT,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'new',     -- new|contacted|approved|rejected
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_partner_email ON partner_requests(email);
`);

// Migrácia: typ objednávky (flight|hotel) – existujúce DB z predchádzajúcej fázy
try {
  db.exec(`ALTER TABLE orders ADD COLUMN type TEXT NOT NULL DEFAULT 'flight'`);
} catch { /* stĺpec už existuje */ }

// Migrácie: zdroj návštevy (first-touch) a čas odoslanej pripomienky
try { db.exec(`ALTER TABLE orders ADD COLUMN source TEXT`); } catch { /* už existuje */ }
try { db.exec(`ALTER TABLE orders ADD COLUMN reminded_at TEXT`); } catch { /* už existuje */ }
try { db.exec(`ALTER TABLE orders ADD COLUMN attribution_json TEXT`); } catch { /* už existuje */ }

// Anonymné first-party udalosti. Obsahujú iba náhodné UUID a validované
// first/last-touch údaje; žiadnu IP adresu, identitu cestujúceho alebo PNR.
db.exec(`
  CREATE TABLE IF NOT EXISTS attribution_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_id TEXT,
    source TEXT NOT NULL DEFAULT 'unknown',
    first_json TEXT NOT NULL,
    last_json TEXT NOT NULL,
    landing TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_attribution_created ON attribution_events(created_at);
  CREATE INDEX IF NOT EXISTS idx_attribution_source ON attribution_events(source);
`);

// Migrácia: kód hotelového holdu pri kombinovanej objednávke (letenka + hotel)
try {
  db.exec(`ALTER TABLE orders ADD COLUMN hotel_code TEXT`);
} catch { /* stĺpec už existuje */ }

export function logEvent(source, event, payload, pnr = null) {
  db.prepare(
    `INSERT INTO webhook_events (source, event, payload, pnr) VALUES (?, ?, ?, ?)`
  ).run(source, event, JSON.stringify(payload), pnr);
}

export function recordAttributionEvent(parsed) {
  const first = parsed?.attribution?.first ?? {};
  const last = parsed?.attribution?.last ?? first;
  const source = String(parsed?.source ?? first.source ?? "unknown").slice(0, 80) || "unknown";
  const landing = String(last.landing ?? first.landing ?? "").slice(0, 200) || null;
  db.prepare(
    `INSERT INTO attribution_events (visitor_id, source, first_json, last_json, landing)
     VALUES (?, ?, ?, ?, ?)`
  ).run(parsed?.visitorId ?? null, source, JSON.stringify(first), JSON.stringify(last), landing);
}

export function attachOrderAttribution(id, parsed) {
  const source = String(parsed?.source ?? "unknown").slice(0, 80) || "unknown";
  const attribution = JSON.stringify(parsed?.attribution ?? {
    first: { source: "unknown" }, last: { source: "unknown" },
  });
  // Partnerské API nastavuje vlastný zdroj pri vytvorení objednávky. Webová
  // atribúcia ho nikdy neprepíše, ani keby bola funkcia zavolaná omylom.
  db.prepare(
    `UPDATE orders SET source = ?, attribution_json = ?, updated_at = datetime('now')
     WHERE id = ? AND (source IS NULL OR source = '' OR source NOT LIKE 'partner%')`
  ).run(source, attribution, id);
}

export function createOrder(id, plan, amountCents, payload) {
  let src = null;
  try { src = String(payload.source ?? "").slice(0, 120) || null; } catch { /* nie je */ }
  const type = payload.type === "hotel" ? "hotel" : "flight";
  db.prepare(
    `INSERT INTO orders (id, plan, amount_cents, payload, source, type) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, plan, amountCents, JSON.stringify(payload), src, type);
}

// Nezaplatené objednávky 20 min – 6 h po vytvorení, bez odoslanej pripomienky
export function ordersNeedingReminder() {
  return db.prepare(
    `SELECT * FROM orders WHERE status = 'created' AND reminded_at IS NULL
       AND created_at <= datetime('now', '-20 minutes')
       AND created_at >= datetime('now', '-6 hours')`
  ).all();
}

export function markReminded(id) {
  db.prepare(
    `UPDATE orders SET reminded_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`
  ).run(id);
}

// Už zaplatená/held objednávka rovnakého človeka a rovnakej položky?
export function paidSameExists(email, match) {
  const rows = db.prepare(
    `SELECT payload FROM orders WHERE status IN ('paid','held')`
  ).all();
  const e = String(email ?? "").toLowerCase();
  return rows.some((r) => {
    try {
      const p = JSON.parse(r.payload);
      return String(p.email ?? "").toLowerCase() === e && match(p);
    } catch { return false; }
  });
}

// Pripomienka nesmie ísť, ak rovnaký zákazník už medzitým zaplatil
// rovnakú objednávku v inom pokuse (napr. po zdánlivom zlyhaní platby).
export function reminderAlreadyFulfilled(id) {
  const fresh = getOrder(id);
  if (!fresh || fresh.status !== "created") return true;
  let p = {};
  try { p = JSON.parse(fresh.payload || "{}"); } catch {}
  const email = String(p.email ?? "").toLowerCase();
  if (!email) return false;
  if (fresh.type === "hotel") {
    const city = p.city ?? p.hotel?.city;
    return paidSameExists(email, (x) =>
      (x.city ?? x.hotel?.city) === city && x.checkin === p.checkin
    );
  }
  return paidSameExists(email, (x) =>
    x.from === p.from && x.to === p.to && x.depart === p.depart
  );
}

export function getOrder(id) {
  const row = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(id);
  return row ?? null;
}

export function saveOrderHoldSnapshot(id, hold) {
  const row = getOrder(id);
  if (!row) throw new Error("order_not_found");
  const current = JSON.parse(row.payload || "{}");
  const key = hold.leg === "return" ? "returnHold" : "hold";
  const payload = { ...current, holdUntil: hold.holdUntil, [key]: hold };
  db.prepare(`UPDATE orders SET payload = ?, updated_at = datetime('now') WHERE id = ?`).run(JSON.stringify(payload), id);
}

export function setOrderStatus(id, status, extra = {}) {
  const sets = ["status = ?", "updated_at = datetime('now')"];
  const vals = [status];
  for (const [k, v] of Object.entries(extra)) {
    sets.push(`${k} = ?`);
    vals.push(v);
  }
  vals.push(id);
  db.prepare(`UPDATE orders SET ${sets.join(", ")} WHERE id = ?`).run(...vals);
}

export function logSentEmail(to, subject, text, html, pnr = null) {
  db.prepare(
    `INSERT INTO sent_emails ("to", subject, text, html, pnr) VALUES (?, ?, ?, ?, ?)`
  ).run(to, subject, text ?? null, html ?? null, pnr);
}

export function lastSentEmailTo(to) {
  return db.prepare(
    `SELECT * FROM sent_emails WHERE lower("to") = lower(?) ORDER BY id DESC LIMIT 1`
  ).get(to) ?? null;
}

// ─── B2B partner program ─────────────────────────────────────────────────────
export function createPartnerRequest({ agency, country, website, contact, email, phone, volume, usecase, message }) {
  db.prepare(
    `INSERT INTO partner_requests (agency, country, website, contact, email, phone, volume, usecase, message)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(agency, country, website ?? null, contact, email, phone ?? null,
        volume ?? null, usecase ?? null, message ?? null);
}

export function partnerRequests(limit = 100) {
  return db.prepare(
    `SELECT * FROM partner_requests ORDER BY id DESC LIMIT ?`
  ).all(limit);
}

/**
 * Agregácie zdrojov bez spájania udalostí s identitou zákazníka. Návštevy a
 * objednávky sa agregujú oddelene, aby join nenásobil počty ani tržby.
 */
export function attributionStats() {
  const periods = {
    today: `date(created_at) = date('now')`,
    week: `created_at >= datetime('now','-7 days')`,
    month: `created_at >= datetime('now','-30 days')`,
  };
  const result = {};

  for (const [period, where] of Object.entries(periods)) {
    const rows = new Map();
    const ensure = (source) => {
      const key = String(source || "unknown");
      if (!rows.has(key)) rows.set(key, {
        source: key, visitors: 0, orders: 0, held: 0, held_cents: 0, conversion: 0,
      });
      return rows.get(key);
    };

    const visits = db.prepare(
      `SELECT COALESCE(NULLIF(source,''),'unknown') AS source,
              COUNT(DISTINCT visitor_id) AS visitors
       FROM attribution_events WHERE ${where} GROUP BY COALESCE(NULLIF(source,''),'unknown')`
    ).all();
    for (const row of visits) ensure(row.source).visitors = Number(row.visitors);

    const orders = db.prepare(
      `SELECT COALESCE(NULLIF(source,''),'unknown') AS source,
              COUNT(*) AS orders,
              COALESCE(SUM(CASE WHEN status='held' THEN 1 ELSE 0 END),0) AS held,
              COALESCE(SUM(CASE WHEN status='held' THEN amount_cents ELSE 0 END),0) AS held_cents
       FROM orders WHERE ${where} GROUP BY COALESCE(NULLIF(source,''),'unknown')`
    ).all();
    for (const row of orders) Object.assign(ensure(row.source), {
      orders: Number(row.orders), held: Number(row.held), held_cents: Number(row.held_cents),
    });

    result[period] = [...rows.values()].map((row) => ({
      ...row,
      conversion: row.visitors ? Number((100 * row.held / row.visitors).toFixed(2)) : 0,
    })).sort((a, b) => b.held_cents - a.held_cents || b.orders - a.orders || b.visitors - a.visitors || a.source.localeCompare(b.source));
  }
  return result;
}

/**
 * Štatistiky prehľadu predaja. Vracia agregácie za dnes / 7 dní / 30 dní /
 * celkom: počet a tržbu holdov (status held), refundov, rozpad podľa typu
 * (letenka vs hotel vs balík), zdroje a posledných N objednávok.
 */
export function orderStats() {
  const range = (where) =>
    db.prepare(
      `SELECT COUNT(*) AS orders,
              COALESCE(SUM(CASE WHEN status='held' THEN amount_cents END),0) AS held_cents,
              COALESCE(SUM(CASE WHEN status='refunded' THEN amount_cents END),0) AS refunded_cents
       FROM orders WHERE ${where}`
    ).get();

  const today = range(`date(created_at) = date('now')`);
  const week = range(`created_at >= datetime('now','-7 days')`);
  const month = range(`created_at >= datetime('now','-30 days')`);
  const all = range(`1=1`);

  const byType = db.prepare(
    `SELECT type, status, COUNT(*) AS c,
            COALESCE(SUM(amount_cents),0) AS cents
     FROM orders GROUP BY type, status ORDER BY c DESC`
  ).all();

  const recent = db.prepare(
    `SELECT id, pnr, hotel_code, status, plan, type, amount_cents, created_at
     FROM orders ORDER BY created_at DESC LIMIT 25`
  ).all();

  return { today, week, month, all, byType, recent, sources: attributionStats() };
}
