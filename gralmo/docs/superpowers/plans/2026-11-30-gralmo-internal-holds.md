# GRALMO Internal Holds Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** V izolovanom stagingu vytvoriť funkčné interné GRL holdy na 72, 168 a 504 hodín, prepojiť ich s HoldFare a používať overený flight snapshot v odpovedi, e-maile, PDF aj QR overení.

**Architecture:** GRALMO získa samostatný partnerský `partner-holds` endpoint, ktorý po overení kľúča znova načíta iba zvolenú Duffel ponuku a uloží internú rezerváciu. HoldFare prenesie `sourceOfferId` a všetkých cestujúcich od vyhľadania po fulfillment; zobrazenia sa zostavia zo serverom vráteného snapshotu. Duffel objednávky, živé nasadenie, platby a refundácie nie sú súčasťou práce.

**Tech Stack:** TypeScript, Deno Edge Functions, Supabase PostgREST/SQL, Node.js 22.5+, Express 5, SQLite (`node:sqlite`), PDFKit, QRCode, `node:test`, esbuild, Vite.

## Global Constraints

- Pracuje sa iba v `/Users/macbook/Documents/kimi/tasks/2026-09-30/09-17-27-fd59750a/gralmo-staging` a novo vytvorenom `/Users/macbook/Documents/kimi/tasks/2026-09-30/09-17-27-fd59750a/holdfare-staging`.
- Zdrojový `holdfare-web`, živé gralmo.com, holdfare.com, živý Supabase projekt, platby a refundácie sa nemenia.
- Duffel sa používa iba na search a `GET /air/offers/:id`; `POST /air/orders` je zakázaný aj v testoch.
- Povolené hodnoty sú iba `72`, `168` a `504` hodín; ceny a názvy HoldFare plánov sa nemenia.
- Nové interné holdy neobsahujú `airlinePnr`, `providerOrderId` ani `providerLive: true`.
- Partner identita pochádza z overeného záznamu `partner_keys`, nie z tela požiadavky.
- Cena, časy, dopravca, trvanie a lietadlo pochádzajú z čerstvo načítanej ponuky; chýbajúce hodnoty sa nevymýšľajú.
- Tajné kľúče sa nečítajú do chatu, nekopírujú do testov, dokumentov ani balíkov.
- Stripe webhooky sa spúšťajú iba s lokálnymi mockmi; nikdy sa nevolá skutočná platba alebo refundácia.
- Nerobia sa git commity: používateľ ich nepožiadal a projekty nemajú vlastnú commit históriu.
- Nepoužívajú sa subagenti; vykonanie je inline v tomto pracovnom priestore.

## Assumptions

- HoldFare staging použije samostatnú premennú `GRALMO_HOLDS_API_URL`, aby search/overenie/zrušenie ostali na existujúcom `GRALMO_API_URL`.
- `paid: true` v internom snapshotu znamená iba dokončenú HoldFare platbu alebo partnerskú fakturáciu; neznamená platbu u Duffel.
- Staršie objednávky bez poľa `pax` použijú existujúceho hlavného cestujúceho z `firstName`, `lastName`, `nationality`, `email` a `phone`.
- Reálny read-only Duffel smoke test nie je potrebný pre automatické testy; všetky testy používajú deterministické odpovede.

## File Structure

| Súbor | Zodpovednosť |
| --- | --- |
| `gralmo-staging/supabase/functions/_shared/internal-holds.ts` | Validácia, kanonický hash, interný snapshot a API odpoveď |
| `gralmo-staging/supabase/functions/partner-holds/handler.ts` | Testovateľný HTTP handler s injektovanými závislosťami |
| `gralmo-staging/supabase/functions/partner-holds/index.ts` | Tenký Deno vstup bez vedľajších efektov pri importe |
| `gralmo-staging/supabase/migrations/20261130220000_internal_holds.sql` | Nullable polia a unikátny čiastočný index |
| `gralmo-staging/supabase/functions/partner-book/index.ts` | Spätné overenie a lokálne zrušenie bez zmeny provider pravidiel |
| `gralmo-staging/tests/internal-holds.test.mjs` | Doménové testy |
| `gralmo-staging/tests/partner-holds-api.test.mjs` | HTTP, idempotencia a sieťový zákaz |
| `holdfare-staging/lib/passengers.js` | Parsovanie formulára a fallback starých objednávok |
| `holdfare-staging/lib/gralmo.js` | Search s `pax`, nový hold klient, pôvodné verify/cancel |
| `holdfare-staging/lib/hold-view.js` | Jediný serverový snapshot pre e-mail a PDF |
| `holdfare-staging/lib/verification-link.js` | HTTPS QR/verifikačný odkaz |
| `holdfare-staging/lib/verification.js` | Spoločné flight/hotel overenie pre GET aj POST |
| `holdfare-staging/server.js` | Prenos offer ID, fulfillment a GET/POST overenie |
| `holdfare-staging/lib/partner-api.js` | Rovnaký fulfillment pre B2B partnerov |
| `holdfare-staging/lib/db.js` | Uloženie vráteného hold snapshotu do JSON payloadu |
| `holdfare-staging/lib/pdf.js`, `lib/mail-html.js` | Funkčný QR a priamy overovací odkaz |
| `holdfare-staging/tests/*.test.mjs` | Izolované testy bez produkčnej DB, SMTP a Stripe |

---

### Task 1: Izolovaný HoldFare staging a východisková kontrola

**Files:**
- Create: `holdfare-staging/package.json` a ostatné pracovné kópie z `holdfare-web`
- Test: existujúce `gralmo-staging/tests/*.test.mjs`

**Interfaces:**
- Consumes: schválený návrh `docs/superpowers/specs/2026-11-30-gralmo-internal-holds-design.md`.
- Produces: dva oddelené pracovné stromy; žiadny produkčný proces ani databáza.

- [ ] **Step 1: Vytvoriť kópiu bez tajomstiev, dát a závislostí**

```bash
cd /Users/macbook/Documents/kimi/tasks/2026-09-30/09-17-27-fd59750a
rsync -a --exclude node_modules --exclude .git --exclude .env --exclude '.env.*' --exclude data holdfare-web/ holdfare-staging/
cd holdfare-staging && npm install
```

Expected: `holdfare-staging` existuje; `holdfare-staging/.env` a `holdfare-staging/data/holdfare.db` neexistujú.

- [ ] **Step 2: Spustiť východiskové GRALMO testy**

```bash
cd /Users/macbook/Documents/kimi/tasks/2026-09-30/09-17-27-fd59750a/gralmo-staging
npx tsc --noEmit && npm run build && node --test tests/*.test.mjs
```

Expected: build úspešný a všetkých 70 východiskových testov PASS.

- [ ] **Step 3: Skontrolovať HoldFare staging syntax bez spustenia servera**

```bash
cd /Users/macbook/Documents/kimi/tasks/2026-09-30/09-17-27-fd59750a/holdfare-staging
node --check server.js && node --check lib/gralmo.js && node --check lib/partner-api.js
```

Expected: všetky príkazy skončia kódom 0.

---

### Task 2: Doménový kontrakt interného holdu

**Files:**
- Create: `gralmo-staging/supabase/functions/_shared/internal-holds.ts`
- Create: `gralmo-staging/tests/internal-holds.test.mjs`

**Interfaces:**
- Consumes: `mapDuffelOffers` z `_shared/duffel.ts` a `Flight` z `src/lib/booking.ts`.
- Produces: `parseInternalHoldInput`, `hashInternalHoldRequest`, `makeInternalHoldSnapshot`, `internalHoldResponse`, `InternalHoldInput`, `InternalHoldSnapshot`.

- [ ] **Step 1: Napísať zlyhávajúce testy plánov, vstupu, hashu a snapshotu**

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";

async function load() {
  const result = await build({
    entryPoints: ["supabase/functions/_shared/internal-holds.ts"],
    bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent",
  });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
}

const input = {
  sourceOfferId: "off_live123",
  externalOrderId: "hf_0123456789abcdef01",
  holdHours: 72,
  passengers: [{ firstName: "Test", lastName: "Passenger", email: "p@example.com", phone: "+400000000", nationality: "SK" }],
};
const flight = {
  id: "off_live123", sourceOfferId: "off_live123", flightNo: "U22305", airline: "easyJet",
  from: { code: "LTN", city: "London", name: "Luton" }, to: { code: "MAD", city: "Madrid", name: "Madrid" },
  date: "2026-12-23", departAt: "2026-12-23T10:05:00", arriveAt: "2026-12-23T13:30:00",
  departMinutes: 605, durationMinutes: 145, aircraft: "", stops: 0,
  priceLight: 113.19, priceStandard: 113.19, priceFlex: 113.19,
  currency: "EUR", live: true, bookable: true,
};

test("accepts only 72, 168 and 504 hours and normalizes passengers", async () => {
  const m = await load();
  for (const holdHours of [72, 168, 504]) assert.equal(m.parseInternalHoldInput({ ...input, holdHours }).holdHours, holdHours);
  for (const holdHours of [48, 120, 240, 0, 73]) assert.throws(() => m.parseInternalHoldInput({ ...input, holdHours }), /invalid_hold_hours/);
  assert.throws(() => m.parseInternalHoldInput({ ...input, externalOrderId: "other" }), /invalid_external_order/);
  assert.throws(() => m.parseInternalHoldInput({ ...input, passengers: [] }), /passengers_required/);
});

test("hash is deterministic and changes with meaningful input", async () => {
  const m = await load();
  assert.equal(await m.hashInternalHoldRequest(input), await m.hashInternalHoldRequest(structuredClone(input)));
  assert.notEqual(await m.hashInternalHoldRequest(input), await m.hashInternalHoldRequest({ ...input, holdHours: 168 }));
});

test("snapshot preserves verified flight and all passengers without provider order fields", async () => {
  const m = await load();
  const createdAt = Date.parse("2026-11-30T12:00:00.000Z");
  const snapshot = m.makeInternalHoldSnapshot({ input, flight, reference: "GRLABCDE", createdAt });
  assert.equal(snapshot.holdUntil, createdAt + 72 * 3600000);
  assert.equal(snapshot.total, 113.19);
  assert.deepEqual(snapshot.passengers, input.passengers);
  assert.equal("airlinePnr" in snapshot, false);
  assert.equal("providerOrderId" in snapshot, false);
  assert.equal("providerLive" in snapshot, false);
  const out = m.internalHoldResponse(snapshot);
  assert.equal(out.pnr, "GRLABCDE");
  assert.equal(out.holdUntil, "2026-12-03T12:00:00.000Z");
  assert.equal(out.flight.flightNo, "U22305");
});
```

- [ ] **Step 2: Overiť zlyhanie pred implementáciou**

Run: `cd gralmo-staging && node --test tests/internal-holds.test.mjs`

Expected: FAIL, pretože entry point `internal-holds.ts` neexistuje.

- [ ] **Step 3: Implementovať kompletný doménový modul**

```ts
import type { Flight } from "../../../src/lib/booking.ts";

export const INTERNAL_HOLD_HOURS = [72, 168, 504] as const;
export interface HoldPassenger { firstName: string; lastName: string; email: string; phone: string; nationality: string }
export interface InternalHoldInput { sourceOfferId: string; externalOrderId: string; holdHours: 72 | 168 | 504; passengers: HoldPassenger[] }

function text(value: unknown, max: number) { return String(value ?? "").trim().slice(0, max); }
function validEmail(value: string) { return !value || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value); }

export function parseInternalHoldInput(raw: unknown): InternalHoldInput {
  if (!raw || typeof raw !== "object") throw new Error("invalid_hold");
  const b = raw as Record<string, unknown>;
  const sourceOfferId = text(b.sourceOfferId, 120);
  const externalOrderId = text(b.externalOrderId, 32);
  const holdHours = Number(b.holdHours);
  if (!/^off_[A-Za-z0-9_-]{3,115}$/.test(sourceOfferId)) throw new Error("invalid_offer");
  if (!/^hf_[0-9a-f]{18}$/.test(externalOrderId)) throw new Error("invalid_external_order");
  if (!INTERNAL_HOLD_HOURS.includes(holdHours as 72 | 168 | 504)) throw new Error("invalid_hold_hours");
  if (!Array.isArray(b.passengers) || b.passengers.length < 1 || b.passengers.length > 9) throw new Error("passengers_required");
  const passengers = b.passengers.map((value, index) => {
    const p = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
    const out = {
      firstName: text(p.firstName, 60), lastName: text(p.lastName, 60),
      email: text(p.email, 120), phone: text(p.phone, 20), nationality: text(p.nationality, 2).toUpperCase(),
    };
    if (!out.firstName || !out.lastName) throw new Error("passenger_name_required");
    if (!/^[A-Z]{2}$/.test(out.nationality)) throw new Error("passenger_nationality_invalid");
    if ((index === 0 && !out.email) || !validEmail(out.email)) throw new Error("passenger_email_invalid");
    return out;
  });
  return { sourceOfferId, externalOrderId, holdHours: holdHours as 72 | 168 | 504, passengers };
}

export async function hashInternalHoldRequest(input: InternalHoldInput): Promise<string> {
  const canonical = JSON.stringify({
    sourceOfferId: input.sourceOfferId, externalOrderId: input.externalOrderId, holdHours: input.holdHours,
    passengers: input.passengers.map((p) => ({ firstName: p.firstName, lastName: p.lastName, email: p.email, phone: p.phone, nationality: p.nationality })),
  });
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, "0")).join("");
}

export function makeInternalHoldSnapshot(context: { input: InternalHoldInput; flight: Flight; reference: string; createdAt: number }) {
  const { input, flight, reference, createdAt } = context;
  return {
    code: reference, recordType: "internal_hold" as const, flightId: flight.id, snapshot: flight,
    fare: "light" as const, passengers: input.passengers, holdHours: input.holdHours, holdFee: 0,
    total: Number((flight.priceLight * input.passengers.length).toFixed(2)), currency: flight.currency || "EUR",
    paid: true, createdAt, holdUntil: createdAt + input.holdHours * 3600000, status: "active" as const,
  };
}
export type InternalHoldSnapshot = ReturnType<typeof makeInternalHoldSnapshot>;

export function internalHoldResponse(snapshot: InternalHoldSnapshot) {
  return {
    pnr: snapshot.code, code: snapshot.code, recordType: snapshot.recordType, status: snapshot.status,
    holdHours: snapshot.holdHours, holdUntil: new Date(snapshot.holdUntil).toISOString(),
    total: snapshot.total, currency: snapshot.currency, pax: snapshot.passengers.length,
    flight: snapshot.snapshot, passengers: snapshot.passengers,
  };
}
```

- [ ] **Step 4: Spustiť doménové testy**

Run: `cd gralmo-staging && node --test tests/internal-holds.test.mjs`

Expected: 3/3 PASS.

---

### Task 3: `partner-holds` HTTP handler so zakázaným Duffel order tokom

**Files:**
- Create: `gralmo-staging/supabase/functions/partner-holds/handler.ts`
- Create: `gralmo-staging/supabase/functions/partner-holds/index.ts`
- Create: `gralmo-staging/tests/partner-holds-api.test.mjs`

**Interfaces:**
- Consumes: funkcie z Task 2; `mapDuffelOffers`; `makeGralmoReference`.
- Produces: `handlePartnerHold(req: Request, deps: PartnerHoldDeps): Promise<Response>`; produkčný Deno vstup.

- [ ] **Step 1: Napísať HTTP testy s mock databázou a sieťovým zámkom**

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";

async function load() {
  const r = await build({ entryPoints: ["supabase/functions/partner-holds/handler.ts"], bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent" });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString("base64")}`);
}
const body = { sourceOfferId: "off_live123", externalOrderId: "hf_0123456789abcdef01", holdHours: 72,
  passengers: [{ firstName: "Test", lastName: "Passenger", email: "p@example.com", phone: "", nationality: "SK" }] };
const offer = { id: "off_live123", total_amount: "113.19", total_currency: "EUR", expires_at: "2026-12-01T12:00:00.000Z",
  payment_requirements: { requires_instant_payment: true }, passengers: [{ id: "pas_1", type: "adult" }],
  slices: [{ duration: "PT2H25M", segments: [{ departing_at: "2026-12-23T10:05:00", arriving_at: "2026-12-23T13:30:00",
    origin: { iata_code: "LTN", city_name: "London" }, destination: { iata_code: "MAD", city_name: "Madrid" },
    operating_carrier: { iata_code: "U2", name: "easyJet" }, marketing_carrier: { iata_code: "U2", name: "easyJet" },
    marketing_carrier_flight_number: "2305", aircraft: null }] }] };
const env = { get: (k) => ({ SUPABASE_URL: "https://staging.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service", DUFFEL_ACCESS_TOKEN: "token", DUFFEL_MODE: "live" })[k] };
const request = () => new Request("https://staging.supabase.co/functions/v1/partner-holds", { method: "POST",
  headers: { Authorization: "Bearer partner", "Content-Type": "application/json" }, body: JSON.stringify(body) });

function network(rows = []) {
  const calls = [];
  const fetchFn = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method ?? "GET" });
    if (String(url).includes("/air/orders")) throw new Error("forbidden_order_attempt");
    if (String(url).includes("partner_keys")) return Response.json({ partner: "holdfare" });
    if (String(url).includes("/air/offers/")) return Response.json({ data: offer });
    if (String(url).endsWith("/reservations") && init.method === "POST") { rows.push(JSON.parse(init.body)); return new Response(null, { status: 201 }); }
    if (String(url).includes("external_order_id")) return new Response(null, { status: 200 });
    throw new Error(`unexpected_request:${url}`);
  };
  return { calls, fetchFn };
}

test("requires a partner key before provider access", async () => {
  const { handlePartnerHold } = await load();
  const { calls, fetchFn } = network();
  const req = request(); req.headers.delete("Authorization");
  const res = await handlePartnerHold(req, { env, fetchFn, now: () => Date.parse("2026-11-30T12:00:00Z"), reference: () => "GRLABCDE" });
  assert.equal(res.status, 401); assert.equal(calls.filter((c) => c.url.includes("/air/")).length, 0);
});

test("re-fetches exactly the selected offer and stores the verified snapshot", async () => {
  const { handlePartnerHold } = await load();
  const rows = []; const { calls, fetchFn } = network(rows);
  const res = await handlePartnerHold(request(), { env, fetchFn, now: () => Date.parse("2026-11-30T12:00:00Z"), reference: () => "GRLABCDE" });
  assert.equal(res.status, 200);
  assert.ok(calls.some((c) => c.method === "GET" && c.url.endsWith("/air/offers/off_live123")));
  assert.equal(calls.some((c) => c.url.includes("/air/orders")), false);
  const out = await res.json(); assert.equal(out.flight.flightNo, "U22305"); assert.equal(out.pax, 1);
  assert.equal(rows[0].record_type, "internal_hold"); assert.equal("providerOrderId" in rows[0].snapshot, false);
});
```

- [ ] **Step 2: Overiť zlyhanie**

Run: `cd gralmo-staging && node --test tests/partner-holds-api.test.mjs`

Expected: FAIL, pretože `handler.ts` neexistuje.

- [ ] **Step 3: Implementovať základný handler a Deno vstup**

`handler.ts` má použiť tento presný tok; pomocná `db` funkcia vždy pridá service-role hlavičky a nikdy neposiela token do prehliadača:

```ts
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
  }
  return json({ error: "db_error" }, 500);
}
```

`index.ts` obsahuje iba:

```ts
import { makeGralmoReference } from "../../../src/lib/provider-booking.ts";
import { handlePartnerHold } from "./handler.ts";

Deno.serve((req) => handlePartnerHold(req, {
  env: Deno.env, fetchFn: fetch, now: () => Date.now(), reference: makeGralmoReference,
}));
```

- [ ] **Step 4: Spustiť HTTP testy a pôvodný search-only test**

Run: `cd gralmo-staging && node --test tests/partner-holds-api.test.mjs tests/search-only-mode.test.mjs`

Expected: nové testy PASS; pôvodný `provider-order` zostáva blokovaný a search dostupný.

---

### Task 4: Migrácia, idempotencia a kompatibilné overenie/zrušenie

**Files:**
- Create: `gralmo-staging/supabase/migrations/20261130220000_internal_holds.sql`
- Modify: `gralmo-staging/supabase/functions/partner-holds/handler.ts`
- Modify: `gralmo-staging/supabase/functions/partner-book/index.ts:170-193,205-224`
- Test: `gralmo-staging/tests/partner-holds-api.test.mjs`, `tests/partner-pnr.test.mjs`

**Interfaces:**
- Consumes: `requestHash`, `partner`, `input` a `internalHoldResponse` z Task 3.
- Produces: unikát `(partner, external_order_id)` pre interné holdy; opakovaná rovnaká požiadavka bez Duffel requestu; konflikt `409`.

- [ ] **Step 1: Pridať zlyhávajúce testy idempotencie a konfliktu**

```js
test("same order returns the original hold without another offer request", async () => {
  const { handlePartnerHold } = await load();
  const stored = { request_hash: "same", snapshot: { code: "GRLABCDE", recordType: "internal_hold", status: "active", holdHours: 72,
    holdUntil: Date.parse("2026-12-03T12:00:00Z"), total: 113.19, currency: "EUR", passengers: body.passengers, snapshot: { id: "off_live123" } } };
  const fetchFn = async (url) => {
    if (String(url).includes("/air/orders")) throw new Error("forbidden_order_attempt");
    if (String(url).includes("partner_keys")) return Response.json({ partner: "holdfare" });
    if (String(url).includes("external_order_id")) return Response.json(stored);
    throw new Error("provider_must_not_be_called");
  };
  const realHash = await (await import("./internal-holds.test-helpers.mjs")).hash(body);
  stored.request_hash = realHash;
  const res = await handlePartnerHold(request(), { env, fetchFn, now: () => Date.parse("2026-11-30T12:00:00Z"), reference: () => "GRLABCDE" });
  assert.equal(res.status, 200); assert.equal((await res.json()).pnr, "GRLABCDE");
});

test("same order id with changed content returns 409", async () => {
  const { handlePartnerHold } = await load();
  const fetchFn = async (url) => String(url).includes("partner_keys") ? Response.json({ partner: "holdfare" }) : Response.json({ request_hash: "different", snapshot: {} });
  const res = await handlePartnerHold(request(), { env, fetchFn, now: () => 0, reference: () => "GRLABCDE" });
  assert.equal(res.status, 409); assert.deepEqual(await res.json(), { error: "idempotency_conflict" });
});
```

Vytvoriť `tests/internal-holds.test-helpers.mjs` s týmto zdieľaným loaderom:

```js
import { build } from "esbuild";
export async function hash(value) {
  const result = await build({
    entryPoints: ["supabase/functions/_shared/internal-holds.ts"],
    bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent",
  });
  const m = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
  return m.hashInternalHoldRequest(m.parseInternalHoldInput(value));
}
```

- [ ] **Step 2: Overiť zlyhanie idempotencie**

Run: `cd gralmo-staging && node --test tests/partner-holds-api.test.mjs`

Expected: FAIL na neočakávanom Duffel requeste alebo chýbajúcom `409 idempotency_conflict`.

- [ ] **Step 3: Pridať kontrolu pred Duffel a race-safe čítanie po konflikte insertu**

V `handler.ts` vložiť bezprostredne za výpočet `requestHash`:

```ts
const lookup = `reservations?partner=eq.${encodeURIComponent(partner)}&external_order_id=eq.${encodeURIComponent(input.externalOrderId)}&select=*&limit=1`;
const existingResponse = await db(lookup, { headers: { Accept: "application/vnd.pgrst.object+json" } });
if (!existingResponse.ok && existingResponse.status !== 406) return json({ error: "db_error" }, 500);
const existing = existingResponse.ok ? await existingResponse.json().catch(() => null) : null;
if (existing) {
  if (existing.request_hash !== requestHash) return json({ error: "idempotency_conflict" }, 409);
  return json(internalHoldResponse(existing.snapshot));
}
```

Po neúspešnom inserte v päťkrokovom cykle vložiť:

```ts
const racedResponse = await db(lookup, { headers: { Accept: "application/vnd.pgrst.object+json" } });
const raced = racedResponse.ok ? await racedResponse.json().catch(() => null) : null;
if (raced) {
  if (raced.request_hash !== requestHash) return json({ error: "idempotency_conflict" }, 409);
  return json(internalHoldResponse(raced.snapshot));
}
```

- [ ] **Step 4: Zapísať staging migráciu**

```sql
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS record_type text;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS partner text;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS external_order_id text;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS request_hash text;

CREATE UNIQUE INDEX IF NOT EXISTS reservations_internal_hold_order_uidx
  ON public.reservations (partner, external_order_id)
  WHERE record_type = 'internal_hold';

CREATE INDEX IF NOT EXISTS reservations_internal_hold_expiry_idx
  ON public.reservations (hold_until)
  WHERE record_type = 'internal_hold';
```

Migráciu nespúšťať na živom projekte; jej SQL sa otestuje iba proti osobitnej staging databáze pri následnom schválení nasadenia.

- [ ] **Step 5: Rozšíriť overenie bez zmeny historických záznamov**

V `partner-book` po načítaní `snapshot` použiť:

```ts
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
  total: row.total,
  currency: stored.currency ?? "EUR",
  pax: row.pax,
  paid: Boolean(row.paid),
  flight: verifiedFlight,
  passengers: verifiedPassengers,
});
```

Do `tests/partner-pnr.test.mjs` pridať:

```js
test("partner verification exposes internal record type, verified flight and passengers", () => {
  const source = readFileSync(path.join(ROOT, "supabase/functions/partner-book/index.ts"), "utf8");
  assert.match(source, /recordType: stored\.recordType \?\? row\.record_type \?\? null/);
  assert.match(source, /flight: verifiedFlight/);
  assert.match(source, /passengers: verifiedPassengers/);
  assert.match(source, /provider_cancellation_required/);
});
```

Do `tests/partner-holds-api.test.mjs` pridať aj kolíziu referencie:

```js
test("duplicate GRL reference is retried with a bounded fresh reference", async () => {
  const { handlePartnerHold } = await load();
  let inserts = 0; let referenceIndex = 0;
  const references = ["GRLSAME1", "GRLSAME1", "GRLNEW22"];
  const fetchFn = async (url, init = {}) => {
    if (String(url).includes("/air/orders")) throw new Error("forbidden_order_attempt");
    if (String(url).includes("partner_keys")) return Response.json({ partner: "holdfare" });
    if (String(url).includes("external_order_id")) return new Response(null, { status: 406 });
    if (String(url).includes("/air/offers/")) return Response.json({ data: offer });
    if (String(url).endsWith("/reservations") && init.method === "POST") {
      inserts += 1;
      return inserts < 3 ? Response.json({ code: "23505" }, { status: 409 }) : new Response(null, { status: 201 });
    }
    throw new Error(`unexpected_request:${url}`);
  };
  const res = await handlePartnerHold(request(), { env, fetchFn, now: () => Date.parse("2026-11-30T12:00:00Z"), reference: () => references[referenceIndex++] });
  assert.equal(res.status, 200); assert.equal(inserts, 3); assert.equal(referenceIndex, 3);
  assert.equal((await res.json()).pnr, "GRLNEW22");
});
```

Existujúci test historického snapshotu a vetva `provider_cancellation_required` musia ostať PASS.

- [ ] **Step 6: Spustiť GRALMO regresiu**

Run: `cd gralmo-staging && node --test tests/*.test.mjs && npx tsc --noEmit`

Expected: všetky testy PASS; TypeScript bez chyby.

---

### Task 5: HoldFare prenos offer ID a skutočného počtu cestujúcich

**Files:**
- Create: `holdfare-staging/lib/passengers.js`
- Modify: `holdfare-staging/lib/gralmo.js:52-89`
- Modify: `holdfare-staging/public/order.js:26-77`
- Modify: `holdfare-staging/views/order.ejs:40-53`
- Modify: `holdfare-staging/server.js:202-216,434-517`
- Modify: `holdfare-staging/lib/partner-api.js:158-185`
- Create: `holdfare-staging/tests/passengers.test.mjs`, `tests/gralmo-client.test.mjs`, `tests/order-offer.test.mjs`
- Modify: `holdfare-staging/package.json`

**Interfaces:**
- Consumes: `flights[].sourceOfferId` z GRALMO search.
- Produces: `passengersFromBody(body)`, `passengersFromOrder(payload)`, `createHold({sourceOfferId, externalOrderId, hours, passengers})`.

- [ ] **Step 1: Zapnúť Node test runner a napísať zlyhávajúce testy**

Do `package.json/scripts` pridať `"test": "node --test tests/*.test.mjs"`.

`tests/passengers.test.mjs`:

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { passengersFromBody, passengersFromOrder } from "../lib/passengers.js";

test("parses all bracketed passengers and attaches contact to the lead", () => {
  const out = passengersFromBody({
    "pax[0][firstName]": "Karan", "pax[0][lastName]": "Arora", "pax[0][nationality]": "in",
    "pax[1][firstName]": "Mehak", "pax[1][lastName]": "Sharma", "pax[1][nationality]": "sk",
    email: "lead@example.com", phone: "+400000000",
  });
  assert.equal(out.length, 2); assert.equal(out[1].lastName, "Sharma"); assert.equal(out[0].nationality, "IN");
});

test("legacy order retains its lead passenger", () => {
  assert.deepEqual(passengersFromOrder({ firstName: "Old", lastName: "Order", nationality: "SK", email: "o@example.com", phone: "" }),
    [{ firstName: "Old", lastName: "Order", nationality: "SK", email: "o@example.com", phone: "" }]);
});
```

`tests/gralmo-client.test.mjs`:

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { createHold, searchFlights } from "../lib/gralmo.js";

test("search forwards pax and hold posts only the internal-hold contract", async () => {
  const previous = globalThis.fetch;
  const calls = [];
  process.env.GRALMO_API_URL = "https://staging.test/partner-book";
  process.env.GRALMO_HOLDS_API_URL = "https://staging.test/partner-holds";
  process.env.GRALMO_PARTNER_KEY = "test-only";
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    if (String(url).includes("/air/orders")) throw new Error("forbidden_order_attempt");
    return Response.json(init.method === "POST" ? { pnr: "GRLABCDE" } : { flights: [] });
  };
  try {
    await searchFlights("LTN", "MAD", "2026-12-23", 2);
    await createHold({ sourceOfferId: "off_live123", externalOrderId: "hf_0123456789abcdef01", hours: 72, passengers: [{ firstName: "A", lastName: "B" }] });
    assert.match(calls[0].url, /pax=2/);
    assert.equal(calls[1].url, "https://staging.test/partner-holds");
    assert.deepEqual(Object.keys(JSON.parse(calls[1].init.body)).sort(), ["externalOrderId", "holdHours", "passengers", "sourceOfferId"]);
  } finally { globalThis.fetch = previous; }
});
```

`tests/order-offer.test.mjs`:

```js
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const js = readFileSync("public/order.js", "utf8");
const view = readFileSync("views/order.ejs", "utf8");
const server = readFileSync("server.js", "utf8");

test("selected offer id survives the public order form and pax reaches search", () => {
  assert.match(js, /form\.sourceOfferId\.value = f\.sourceOfferId/);
  assert.match(js, /pax=\$\{Math\.max\(1, paxCount\(\)\)\}/);
  assert.match(view, /name="sourceOfferId"/);
  assert.match(server, /sourceOfferId/);
  assert.match(server, /searchFlights\(\s*String\(from\)\.toUpperCase\(\), String\(to\)\.toUpperCase\(\), String\(date\), pax/);
});
```

- [ ] **Step 2: Overiť zlyhanie**

Run: `cd holdfare-staging && npm test`

Expected: FAIL pre chýbajúci `lib/passengers.js` a chýbajúci prenos `sourceOfferId`.

- [ ] **Step 3: Implementovať pasažierov a API klienta**

`lib/passengers.js`:

```js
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
  if (Array.isArray(p?.passengers) && p.passengers.length) return p.passengers;
  return [{ firstName: clean(p?.firstName, 60), lastName: clean(p?.lastName, 60), nationality: clean(p?.nationality, 2).toUpperCase(),
    email: clean(p?.email, 120), phone: clean(p?.phone, 20) }];
}
```

V `lib/gralmo.js` pridať nový cieľ a spoločný klient; search a hold potom vyzerajú takto:

```js
const holdsApi = () => process.env.GRALMO_HOLDS_API_URL;
async function callAt(base, pathname, opts = {}) {
  const root = base();
  if (!root || !key()) throw new Error("GRALMO_API not configured");
  const r = await fetch(`${root}${pathname}`, { ...opts, headers: {
    Authorization: `Bearer ${key()}`, "Content-Type": "application/json", ...(opts.headers ?? {}),
  }, signal: AbortSignal.timeout(15000) });
  const body = await r.json().catch(() => null);
  if (!r.ok) {
    const err = new Error(`gralmo_${r.status}`);
    err.status = r.status; err.detail = body; throw err;
  }
  return body;
}
export function searchFlights(from, to, date, pax = 1) {
  return call(`?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(date)}&pax=${pax}`);
}
export function createHold({ sourceOfferId, externalOrderId, hours, passengers }) {
  return callAt(holdsApi, "", { method: "POST", body: JSON.stringify({
    sourceOfferId, externalOrderId, holdHours: hours, passengers,
  }) });
}
```

Verify/cancel/hotely ostanú na pôvodných funkciách a pôvodných URL.

- [ ] **Step 4: Prepojiť formulár a server**

Pri zmene letu v `public/order.js` nastaviť:

```js
form.sourceOfferId.value = f.sourceOfferId || "";
form.flightNo.value = f.flightNo;
form.price.value = f.priceLight;
```

Na začiatku `runSearch` zneplatniť predchádzajúci výber a search poslať s počtom cestujúcich:

```js
form.sourceOfferId.value = "";
const pax = Math.max(1, paxCount());
const r = await fetch(`/api/flights?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(date)}&pax=${pax}`);
// Rádio v rendereri výsledkov:
`<input type="radio" name="flightPick" value="${f.sourceOfferId}">`
```

Do `views/order.ejs` za `flightBox` pridať:

```ejs
<input type="hidden" name="sourceOfferId" value="<%= form.sourceOfferId ?? '' %>">
```

V `/api/flights` použiť túto validáciu a odovzdanie počtu:

```js
const pax = Number(req.query.pax ?? 1);
if (!Number.isInteger(pax) || pax < 1 || pax > 9) return res.status(400).json({ error: "invalid_pax" });
const data = await gralmo.searchFlights(String(from).toUpperCase(), String(to).toUpperCase(), String(date), pax);
```

V `validateOrder` nahradiť čítanie hlavného mena/národnosti a doplniť offer ID:

```js
const passengers = passengersFromBody(b);
const lead = passengers[0] ?? {};
const firstName = String(lead.firstName ?? "").trim().slice(0, 60);
const lastName = String(lead.lastName ?? "").trim().slice(0, 60);
const nationality = String(lead.nationality ?? "").toUpperCase().trim().slice(0, 2);
const sourceOfferId = String(b.sourceOfferId ?? "").trim();
if (!/^off_[A-Za-z0-9_-]{3,115}$/.test(sourceOfferId)) errs.push(tr.ord.errReq);
// data obsahuje nové polia:
const orderData = { sourceOfferId, passengers };
```

`orderData` sa rozšíri do existujúceho `data` objektu; pôvodné polia trasy, plánu, ceny a hotela ostanú zachované. V B2B použiť:

```js
if (!passengers[0].email) passengers[0].email = contactEmail;
const found = await gralmo.searchFlights(from, to, depart, passengers.length);
// v payloadu createOrder:
sourceOfferId: flight.sourceOfferId,
passengers,
```

- [ ] **Step 5: Spustiť testy**

Run: `cd holdfare-staging && npm test && node --check server.js`

Expected: všetky testy PASS; syntax bez chyby.

---

### Task 6: Serverom overený snapshot v HoldFare fulfillmente, DB a e-maili

**Files:**
- Create: `holdfare-staging/lib/hold-view.js`, `holdfare-staging/lib/verification-link.js`
- Modify: `holdfare-staging/lib/db.js`
- Modify: `holdfare-staging/server.js:831-965`
- Modify: `holdfare-staging/lib/partner-api.js:251-370`
- Modify: `holdfare-staging/lib/mail-html.js:19-52`
- Create: `holdfare-staging/tests/hold-view.test.mjs`, `tests/fulfillment-contract.test.mjs`

**Interfaces:**
- Consumes: odpoveď `partner-holds` a `passengersFromOrder`.
- Produces: `makeHoldView(hold, order, payload)` a `saveOrderHoldSnapshot(orderId, hold)`.

- [ ] **Step 1: Napísať zlyhávajúce testy dvoch cestujúcich a dôveryhodných údajov**

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHoldView } from "../lib/hold-view.js";

const hold = {
  pnr: "GRLABCDE", holdHours: 168, holdUntil: "2026-12-07T12:00:00.000Z", total: 226.38, currency: "EUR",
  flight: { from: { code: "LTN", city: "London" }, to: { code: "MAD", city: "Madrid" }, date: "2026-12-23",
    flightNo: "U22305", airline: "easyJet", aircraft: "Airbus A320", departAt: "2026-12-23T10:05:00",
    durationMinutes: 145, stops: 0 },
  passengers: [{ firstName: "Karan", lastName: "Arora" }, { firstName: "Mehak", lastName: "Sharma" }],
};

test("view uses only response flight and all response passengers", () => {
  const view = makeHoldView(hold, { plan: "7d", amount_cents: 990 }, { flightNo: "FAKE1", flightAirline: "Fake Air", firstName: "Wrong" });
  assert.equal(view.flightNo, "U22305"); assert.equal(view.airline, "easyJet");
  assert.equal(view.time, "10:05"); assert.equal(view.duration, "2h 05m");
  assert.equal(view.name, "Karan Arora / Mehak Sharma"); assert.equal(view.lastName, "Arora");
  assert.equal(view.total, "226.38"); assert.equal(view.currency, "EUR");
});

test("legacy hold response falls back without inventing aircraft", () => {
  const view = makeHoldView({ ...hold, flight: { ...hold.flight, aircraft: "" } }, { plan: "7d" }, {});
  assert.equal(view.aircraft, "—");
});
```

`fulfillment-contract.test.mjs`:

```js
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const server = readFileSync("server.js", "utf8");
const partner = readFileSync("lib/partner-api.js", "utf8");
const publicFlow = server.slice(server.indexOf("async function fulfillOrder"), server.indexOf("async function fulfillHotelOrder"));
const partnerFlow = partner.slice(partner.indexOf("async function fulfillPartner"), partner.indexOf('router.get("/holds/:pnr"'));

test("public and B2B fulfillment use offer id, order id, all passengers and verified view", () => {
  for (const source of [publicFlow, partnerFlow]) {
    assert.match(source, /sourceOfferId: p\.sourceOfferId/);
    assert.match(source, /externalOrderId: order\.id/);
    assert.match(source, /passengers: passengersFromOrder\(p\)/);
    assert.match(source, /makeHoldView\(hold, order, p\)/);
    assert.match(source, /saveOrderHoldSnapshot\(order\.id, hold\)/);
    assert.doesNotMatch(source, /p\.flightNo|p\.flightAirline|p\.flightAircraft/);
  }
});
```

- [ ] **Step 2: Overiť zlyhanie**

Run: `cd holdfare-staging && node --test tests/hold-view.test.mjs tests/fulfillment-contract.test.mjs`

Expected: FAIL pre chýbajúci modul a starý fulfillment kontrakt.

- [ ] **Step 3: Implementovať verifikačný odkaz a jediný view mapper**

Najprv vytvoriť `lib/verification-link.js`:

```js
export function buildVerificationUrl(pnr, lastName) {
  const base = String(process.env.PUBLIC_BASE_URL || "https://holdfare.com").replace(/\/$/, "");
  return `${base}/en/verify?pnr=${encodeURIComponent(String(pnr).toUpperCase().trim())}&lastName=${encodeURIComponent(String(lastName).trim())}`;
}
```

Potom vytvoriť `lib/hold-view.js`:

```js
import { buildVerificationUrl } from "./verification-link.js";
const timeOf = (flight) => flight.departAt?.match(/T(\d{2}:\d{2})/)?.[1] ??
  (Number.isFinite(flight.departMinutes) ? `${String(Math.floor(flight.departMinutes / 60)).padStart(2, "0")}:${String(flight.departMinutes % 60).padStart(2, "0")}` : "—");
export function makeHoldView(hold, order, payload) {
  const f = hold.flight;
  if (!f?.from?.code || !f?.to?.code || !f.flightNo) throw new Error("gralmo_invalid_flight_snapshot");
  const passengers = Array.isArray(hold.passengers) && hold.passengers.length ? hold.passengers : [];
  if (!passengers.length) throw new Error("gralmo_invalid_passenger_snapshot");
  const minutes = Number(f.durationMinutes);
  return {
    pnr: hold.pnr, from: f.from.code, to: f.to.code, fromCity: f.from.city || f.from.code, toCity: f.to.city || f.to.code,
    flightNo: f.flightNo, date: f.date, time: timeOf(f),
    duration: Number.isFinite(minutes) ? `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m` : "—",
    airline: f.airline || "—", aircraft: f.aircraft || "—", stops: Number(f.stops || 0), via: f.via || "",
    name: passengers.map((p) => `${p.firstName} ${p.lastName}`.trim()).join(" / "), lastName: passengers[0].lastName,
    holdHours: hold.holdHours, holdUntil: hold.holdUntil, total: Number(hold.total).toFixed(2), currency: hold.currency || "EUR",
    verifyUrl: buildVerificationUrl(hold.pnr, passengers[0].lastName),
  };
}
```

- [ ] **Step 4: Uložiť odpoveď a používať ju v oboch fulfillmentoch**

Do `lib/db.js` pridať:

```js
export function saveOrderHoldSnapshot(id, hold) {
  const row = getOrder(id);
  if (!row) throw new Error("order_not_found");
  const payload = { ...JSON.parse(row.payload), holdUntil: hold.holdUntil, hold };
  db.prepare(`UPDATE orders SET payload = ?, updated_at = datetime('now') WHERE id = ?`).run(JSON.stringify(payload), id);
}
```

V `server.js` a `partner-api.js` vytvoriť hold iba takto:

```js
const hold = await gralmo.createHold({
  sourceOfferId: p.sourceOfferId,
  externalOrderId: order.id,
  hours: PLAN_HOURS[order.plan],
  passengers: passengersFromOrder(p),
});
const view = makeHoldView(hold, order, p);
saveOrderHoldSnapshot(order.id, hold);
```

Následne `setOrderStatus` ostane nezmenené. Textový e-mail použije `view.from`, `view.to`, `view.date`, `view.flightNo`, `view.time`, `view.duration`, `view.airline`, `view.aircraft`, `view.holdUntil` a `view.verifyUrl`. HTML a `reservation` pre PDF dostanú `...view`. B2B `orderJson` použije uložené `p.holdUntil` a priamy `p.hold ? buildVerificationUrl(...) : null`.

`holdConfirmHtml` prijme nové polia `time`, `duration`, `aircraft`, `verifyUrl`; routeLine doplní tieto skutočné hodnoty a odkaz bude:

```js
<a href="${esc(verifyUrl)}" style="color:${BLUE_DEEP};font-weight:700;">Verify reservation ${esc(pnr)}</a>
```

- [ ] **Step 5: Spustiť testy a syntax kontrolu**

Run: `cd holdfare-staging && npm test && node --check server.js && node --check lib/partner-api.js`

Expected: všetky testy PASS; oba fulfillmenty používajú rovnaký snapshot.

---

### Task 7: Funkčné QR a rovnaké GET/POST overenie

**Files:**
- Create: `holdfare-staging/lib/verification.js`
- Use: `holdfare-staging/lib/verification-link.js` z Task 6
- Modify: `holdfare-staging/lib/pdf.js:60-76,182-191`
- Modify: `holdfare-staging/server.js:309-333`
- Create: `holdfare-staging/tests/verification.test.mjs`, `tests/pdf-contract.test.mjs`

**Interfaces:**
- Consumes: `gralmo.verifyPnr`, `gralmo.verifyHotelHold`, `makeHoldView().verifyUrl`.
- Produces: `buildVerificationUrl(pnr, lastName)`, `resolveVerification(pnr, lastName, client)`, `qrPayload(reservation)`.

- [ ] **Step 1: Napísať zlyhávajúce testy QR a overenia**

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildVerificationUrl } from "../lib/verification-link.js";
import { resolveVerification } from "../lib/verification.js";
import { qrPayload } from "../lib/pdf.js";

test("QR is a direct HTTPS verification URL with encoded lead last name", () => {
  const url = buildVerificationUrl("GRLABCDE", "Guerrero Yan");
  assert.equal(url, "https://holdfare.com/en/verify?pnr=GRLABCDE&lastName=Guerrero%20Yan");
  assert.equal(qrPayload({ pnr: "GRLABCDE", lastName: "Guerrero Yan" }), url);
});

test("GET and POST share flight-first hotel-fallback resolution", async () => {
  const calls = [];
  const client = {
    verifyPnr: async (pnr, lastName) => { calls.push(["flight", pnr, lastName]); throw new Error("not_found"); },
    verifyHotelHold: async (pnr, lastName) => { calls.push(["hotel", pnr, lastName]); return { code: pnr }; },
  };
  const out = await resolveVerification("H123", "Test", client);
  assert.equal(out.kind, "hotel"); assert.deepEqual(calls.map((c) => c[0]), ["flight", "hotel"]);
});
```

`pdf-contract.test.mjs`:

```js
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const pdf = readFileSync("lib/pdf.js", "utf8");
const server = readFileSync("server.js", "utf8");

test("PDF QR uses the verification URL and both HTTP methods share the resolver", () => {
  assert.match(pdf, /QRCode\.toBuffer\(qrPayload\(reservation\)/);
  assert.doesNotMatch(pdf, /"M1"\s*\+/);
  assert.match(server, /app\.get\("\/:lang\/verify", \(req, res, next\) => verifyPage\(req, res, next, req\.query\)\)/);
  assert.match(server, /app\.post\("\/:lang\/verify", \(req, res, next\) => verifyPage\(req, res, next, req\.body\)\)/);
  assert.match(server, /resolveVerification\(form\.pnr, form\.lastName\)/);
});
```

- [ ] **Step 2: Overiť zlyhanie**

Run: `cd holdfare-staging && node --test tests/verification.test.mjs tests/pdf-contract.test.mjs`

Expected: FAIL pre chýbajúce moduly a starý M1 QR obsah.

- [ ] **Step 3: Implementovať odkaz, spoločné overenie a QR**

`lib/verification-link.js`:

```js
export function buildVerificationUrl(pnr, lastName) {
  const base = String(process.env.PUBLIC_BASE_URL || "https://holdfare.com").replace(/\/$/, "");
  return `${base}/en/verify?pnr=${encodeURIComponent(String(pnr).toUpperCase().trim())}&lastName=${encodeURIComponent(String(lastName).trim())}`;
}
```

`lib/verification.js`:

```js
import * as gralmo from "./gralmo.js";
export async function resolveVerification(pnr, lastName, client = gralmo) {
  try { return { ok: true, kind: "flight", data: await client.verifyPnr(pnr, lastName) }; }
  catch {
    try { return { ok: true, kind: "hotel", data: await client.verifyHotelHold(pnr, lastName) }; }
    catch { return { ok: false }; }
  }
}
export function verificationInput(source) {
  return { pnr: String(source?.pnr ?? "").toUpperCase().trim().slice(0, 12), lastName: String(source?.lastName ?? "").trim().slice(0, 60) };
}
```

V `pdf.js` odstrániť M1 blok a použiť:

```js
import { buildVerificationUrl } from "./verification-link.js";
export function qrPayload(reservation) {
  return reservation.verifyUrl || buildVerificationUrl(reservation.pnr, reservation.lastName || String(reservation.name).split(" ").pop());
}
// vnútri itineraryPdf:
const verifyUrl = qrPayload(reservation);
const qrPng = await QRCode.toBuffer(qrPayload(reservation), { width: 240, margin: 1 });
```

Text pod QR má obsahovať `Scan to verify this reservation online: ${verifyUrl}`; nesmie uvádzať nefunkčné `holdfare.com/verify` bez `/en`.

V `server.js` zdieľať handler:

```js
async function verifyPage(req, res, next, source) {
  if (!LANGS.includes(req.params.lang)) return next();
  const form = verificationInput(source);
  const result = form.pnr && form.lastName ? await resolveVerification(form.pnr, form.lastName) : null;
  page(res, "verify", req.params.lang, { result, form });
}
app.get("/:lang/verify", (req, res, next) => verifyPage(req, res, next, req.query));
app.post("/:lang/verify", (req, res, next) => verifyPage(req, res, next, req.body));
```

- [ ] **Step 4: Spustiť testy a vytvoriť lokálne testovacie PDF**

Run: `cd holdfare-staging && npm test`

Expected: všetky testy PASS; QR payload je HTTPS URL a GET s query vráti rovnaký výsledok ako POST.

---

### Task 8: Dokumentácia a úplné staging overenie

**Files:**
- Modify: `gralmo-staging/PARTNER-API.md`
- Modify: `gralmo-staging/tests/search-only-mode.test.mjs`
- Create: `holdfare-staging/.env.example`, `holdfare-staging/tests/mock-gralmo.mjs`
- Test: všetky staging testy a buildy

**Interfaces:**
- Consumes: všetky predchádzajúce úlohy.
- Produces: reprodukovateľný staging balík s dôkazmi; žiadny deployment.

- [ ] **Step 1: Dokumentovať interný hold a oddeliť ho od provider-order**

Do `PARTNER-API.md` pridať samostatnú sekciu `Interné GRL holdy` s presnou požiadavkou/odpoveďou zo schváleného návrhu, plánmi 72/168/504, idempotenciou a větou: `Tento endpoint nikdy nevolá Duffel POST /air/orders.` Existujúca provider-order dokumentácia ostane oddelená a search-only zámok sa neoslabí.

`.env.example` obsahuje iba názvy a neškodné staging príklady bez tokenov:

```dotenv
GRALMO_API_URL=https://staging-example.supabase.co/functions/v1/partner-book
GRALMO_HOLDS_API_URL=https://staging-example.supabase.co/functions/v1/partner-holds
GRALMO_PARTNER_KEY=replace-in-local-secret-file-only
PUBLIC_BASE_URL=http://localhost:3100
```

- [ ] **Step 2: Pridať statický a behový sieťový zákaz**

Do `search-only-mode.test.mjs` pridať:

```js
test("internal hold endpoint contains no order API and no booking gate bypass for provider orders", () => {
  const source = read("supabase/functions/partner-holds/handler.ts");
  assert.match(source, /\/air\/offers\/\$\{encodeURIComponent\(input\.sourceOfferId\)\}/);
  assert.doesNotMatch(source, /\/air\/orders|buildProviderOrderRequest|reservationFromProviderOrder/);
  assert.match(source, /record_type: "internal_hold"/);
  assert.doesNotMatch(source, /providerOrderId:\s|providerLive:\s*true|airlinePnr:\s/);
});
```

Behové testy musí zlyhať každý mock request obsahujúci `/air/orders`, nie iba kontrola statického textu.

- [ ] **Step 3: Spustiť úplnú GRALMO kontrolu**

```bash
cd /Users/macbook/Documents/kimi/tasks/2026-09-30/09-17-27-fd59750a/gralmo-staging
npx tsc --noEmit && npm run build && node --test tests/*.test.mjs && npx esbuild supabase/functions/flight-search/index.ts supabase/functions/provider-order/index.ts supabase/functions/partner-book/index.ts supabase/functions/partner-holds/index.ts supabase/functions/partner-hotels/index.ts supabase/functions/hold-expiry-webhooks/index.ts --bundle --format=esm --platform=neutral --outdir=.edge-check && rm -rf .edge-check
```

Expected: TypeScript a build PASS, všetky testy PASS, všetkých 6 Edge Functions sa skompiluje.

- [ ] **Step 4: Spustiť úplnú HoldFare kontrolu bez živých služieb**

```bash
cd /Users/macbook/Documents/kimi/tasks/2026-09-30/09-17-27-fd59750a/holdfare-staging
npm test && node --check server.js && node --check lib/partner-api.js && node --check lib/pdf.js
```

Expected: všetky testy PASS, žiadny Stripe/SMTP/GRALMO produkčný request, žiadna produkčná databáza.

- [ ] **Step 5: Vykonať prehliadačovú kontrolu s lokálnym GRALMO mockom**

Vytvoriť `tests/mock-gralmo.mjs`; server obsahuje iba syntetické údaje a odmietne objednávkovú cestu:

```js
import http from "node:http";
const flight = {
  id: "off_live123", sourceOfferId: "off_live123", flightNo: "U22305", airline: "easyJet",
  from: { code: "LTN", city: "London", name: "Luton" }, to: { code: "MAD", city: "Madrid", name: "Madrid" },
  date: "2026-12-23", departAt: "2026-12-23T10:05:00", departMinutes: 605,
  durationMinutes: 145, aircraft: "Airbus A320", stops: 0,
  priceLight: 113.19, currency: "EUR", live: true, bookable: true,
};
const passengers = [{ firstName: "Test", lastName: "Passenger", email: "test@example.invalid", phone: "", nationality: "SK" }];
http.createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1:3199");
  if (url.pathname.includes("/air/orders")) { res.writeHead(500).end("forbidden"); return; }
  res.setHeader("Content-Type", "application/json");
  if (url.searchParams.has("from")) { res.end(JSON.stringify({ flights: [flight] })); return; }
  if (url.searchParams.has("pnr")) {
    res.end(JSON.stringify({ pnr: "GRLABCDE", recordType: "internal_hold", status: "active", holdUntil: "2026-12-03T12:00:00.000Z", flight, passengers }));
    return;
  }
  if (req.method === "POST" && url.pathname === "/partner-holds") {
    res.end(JSON.stringify({ pnr: "GRLABCDE", code: "GRLABCDE", recordType: "internal_hold", status: "active", holdHours: 72,
      holdUntil: "2026-12-03T12:00:00.000Z", total: 113.19, currency: "EUR", pax: 1, flight, passengers }));
    return;
  }
  res.writeHead(404).end(JSON.stringify({ error: "not_found" }));
}).listen(3199, "127.0.0.1", () => console.log("mock GRALMO ready"));
```

Spustiť mock a HoldFare ako dve dočasné background úlohy, nie ako trvalé procesy:

```bash
cd /Users/macbook/Documents/kimi/tasks/2026-09-30/09-17-27-fd59750a/holdfare-staging
node tests/mock-gralmo.mjs
```

```bash
cd /Users/macbook/Documents/kimi/tasks/2026-09-30/09-17-27-fd59750a/holdfare-staging
PORT=3100 PUBLIC_BASE_URL=http://localhost:3100 GRALMO_API_URL=http://127.0.0.1:3199/partner-book GRALMO_HOLDS_API_URL=http://127.0.0.1:3199/partner-holds GRALMO_PARTNER_KEY=test-only npm run dev
```

V prehliadači otvoriť `http://localhost:3100/en/order`, vyhľadať LTN → MAD na 23. 12. 2026, pridať druhého cestujúceho pred vyhľadaním a zvoliť U22305. V DOM skontrolovať `sourceOfferId=off_live123` a search request s `pax=2`. Potom otvoriť `http://localhost:3100/en/verify?pnr=GRLABCDE&lastName=Passenger`; stránka musí zobraziť aktívny interný hold bez ďalšieho odoslania formulára. Neodoslať platbu. Obe background úlohy ihneď po kontrole zastaviť.

Expected: výber ponuky a GET overenie fungujú v prehliadači; v mock logu nie je `/air/orders`, Stripe ani SMTP request.

- [ ] **Step 6: Overiť izoláciu a pripraviť odovzdanie**

Skontrolovať, že zmeny existujú iba v dvoch staging stromoch, `holdfare-web` je nezmenený, žiadny `.env`, token, SQLite databáza ani PDF s osobnými údajmi nie je v testoch alebo balíku. Všetky dočasné lokálne servery sú zastavené. Výstup odovzdať ako staging, nie ako nasadené riešenie.

Expected: používateľ dostane presný zoznam testov, počet úspešných kontrol a známe obmedzenie — produkčné prepojenie ešte nebolo nasadené.
