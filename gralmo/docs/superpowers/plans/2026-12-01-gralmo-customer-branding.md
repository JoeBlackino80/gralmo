# GRALMO Customer Branding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Present every new customer flight PDF, e-mail, QR result and verification response as GRALMO Air with a deterministic GRALMO flight number, without changing reservations, payments or upstream fulfillment.

**Architecture:** Copy the exact production HoldFare files into an isolated working tree, add one pure deterministic flight-number helper and a fixed GRALMO verification URL builder, then reuse those functions in PDF, e-mail and verification presentation. Apply the identical algorithm to the existing static GRALMO verification page. Deploy only reviewed file diffs after local and production backups; never deploy the older staging server wholesale.

**Tech Stack:** Node.js 22 ES modules, Express 5, EJS, PDFKit, QRCode, Node test runner, static HTML/JavaScript.

## Global Constraints

- New customer output uses `GRALMO Air`, the existing PNR and deterministic `GR` plus four digits.
- `gralmoFlightNumber(pnr)` normalizes with `trim().toUpperCase()`, uses FNV-1a 32-bit with `Math.imul(hash, 16777619)`, and returns `GR${String(1000 + ((hash >>> 0) % 9000))}`.
- New QR links are exactly `https://gralmo.com/verify/?ref=<encoded PNR>&lastName=<encoded last name>`.
- Keep legacy HoldFare GET/POST verification and old QR links working.
- Do not change order state, payment logic, Duffel requests, database snapshots, partner API, existing PNR, prices or refunds.
- Do not send e-mail, create a Duffel order, make a payment or issue a refund during testing.
- Do not regenerate old customer PDFs in bulk.
- No git commits: the available directory is not an independent initialized project repository. Use exact production copies and timestamped server backups instead.

---

### Task 1: Isolated production copy and deterministic presentation primitives

**Files:**
- Create: `gralmo-branding-update/work/` as a dependency-complete copy of `holdfare-staging`, excluding `.env`, `.git` and `data`.
- Overwrite in work copy only: the files already saved under `gralmo-branding-update/before/`.
- Create: `gralmo-branding-update/work/lib/gralmo-flight-number.js`.
- Modify: `gralmo-branding-update/work/lib/verification-link.js`.
- Test: `gralmo-branding-update/work/tests/gralmo-branding.test.mjs`.
- Test: `gralmo-branding-update/work/tests/verification.test.mjs`.

**Interfaces:**
- Produces: `gralmoFlightNumber(pnr: unknown): string`.
- Produces: `buildVerificationUrl(pnr: unknown, lastName: unknown): string`.
- Consumes: no database, environment variable, network or upstream API.

- [ ] **Step 1: Prepare the isolated work copy**

Run from workspace root:

```bash
rsync -a --exclude .env --exclude .git --exclude data holdfare-staging/ gralmo-branding-update/work/
cp gralmo-branding-update/before/server.js gralmo-branding-update/work/server.js
cp gralmo-branding-update/before/lib/*.js gralmo-branding-update/work/lib/
cp gralmo-branding-update/before/views/*.ejs gralmo-branding-update/work/views/
```

Expected: `work/node_modules`, production `work/server.js`, and no copied `.env` or `data` directory.

- [ ] **Step 2: Write failing helper and URL tests**

Add tests importing both functions. Assert stable values using an independent FNV-1a test oracle, normalization of `" 7clr86 "`, `/^GR[1-9][0-9]{3}$/`, different results for the chosen outbound `7CLR86` and return `CFJ24N`, and no dependence on `PUBLIC_BASE_URL`.

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { gralmoFlightNumber } from "../lib/gralmo-flight-number.js";
import { buildVerificationUrl } from "../lib/verification-link.js";

function expectedFlight(pnr) {
  let hash = 0x811c9dc5;
  for (const char of String(pnr).trim().toUpperCase()) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return `GR${1000 + ((hash >>> 0) % 9000)}`;
}

test("GRALMO flight numbers are normalized, stable and four digits", () => {
  assert.equal(gralmoFlightNumber(" 7clr86 "), expectedFlight("7CLR86"));
  assert.equal(gralmoFlightNumber("7CLR86"), gralmoFlightNumber("7CLR86"));
  assert.match(gralmoFlightNumber("7CLR86"), /^GR[1-9][0-9]{3}$/);
  assert.notEqual(gralmoFlightNumber("7CLR86"), gralmoFlightNumber("CFJ24N"));
});

test("new QR URLs use GRALMO ref and encoded surname", () => {
  process.env.PUBLIC_BASE_URL = "https://holdfare.com";
  assert.equal(
    buildVerificationUrl(" grlabcd ", "Guerrero Yan"),
    "https://gralmo.com/verify/?ref=GRLABCD&lastName=Guerrero%20Yan"
  );
});
```

- [ ] **Step 3: Run the new tests and verify RED**

Run: `cd gralmo-branding-update/work && node --test tests/gralmo-branding.test.mjs tests/verification.test.mjs`

Expected: FAIL because `gralmo-flight-number.js` does not exist and the legacy URL assertion in `verification.test.mjs` still expects HoldFare.

- [ ] **Step 4: Implement the two pure functions**

Create `lib/gralmo-flight-number.js`:

```js
export function gralmoFlightNumber(pnr) {
  const normalized = String(pnr ?? "").trim().toUpperCase();
  let hash = 0x811c9dc5;
  for (const char of normalized) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return `GR${1000 + ((hash >>> 0) % 9000)}`;
}
```

Replace `buildVerificationUrl` with:

```js
export function buildVerificationUrl(pnr, lastName) {
  const ref = encodeURIComponent(String(pnr ?? "").toUpperCase().trim());
  const surname = encodeURIComponent(String(lastName ?? "").trim());
  return `https://gralmo.com/verify/?ref=${ref}&lastName=${surname}`;
}
```

Update the legacy URL test to the GRALMO expected value.

- [ ] **Step 5: Run focused tests and verify GREEN**

Run: `cd gralmo-branding-update/work && node --test tests/gralmo-branding.test.mjs tests/verification.test.mjs`

Expected: all focused tests PASS, including the unchanged hotel-fallback resolver test.

### Task 2: Flight PDF and customer confirmation identity

**Files:**
- Modify: `gralmo-branding-update/work/lib/pdf.js`.
- Modify: `gralmo-branding-update/work/lib/mail-html.js`.
- Modify: `gralmo-branding-update/work/server.js` only in confirmation string construction.
- Test: `gralmo-branding-update/work/tests/gralmo-branding.test.mjs`.

**Interfaces:**
- Consumes: `gralmoFlightNumber(pnr)` and `buildVerificationUrl(pnr, lastName)` from Task 1.
- Produces: PDF and e-mail presentation only; fulfillment function signatures and stored reservation data remain unchanged.

- [ ] **Step 1: Write failing flight output tests**

Render `itineraryPdf` with upstream values `BV777` and `Blue Panorama Airlines`, PNR `7CLR86`, return PNR `CFJ24N`, and extract PDF text with the available PDF parser in a temporary verification script. Assert the text contains `GRALMO Air`, the two derived GR numbers and `gralmo.com/verify`, and does not contain `BV777`, `Blue Panorama Airlines`, or `holdfare.com/en/verify` in verification instructions. Assert `qrPayload` returns the GRALMO URL.

Render `holdConfirmHtml` with the same outbound and return data. Assert both derived GR numbers and `GRALMO Air`, and reject upstream names/numbers. Add source-level assertions for the plain-text construction only where executing `server.js` would trigger network side effects; do not import or start the production server in a test.

- [ ] **Step 2: Run flight output tests and verify RED**

Run: `cd gralmo-branding-update/work && node --test tests/gralmo-branding.test.mjs`

Expected: FAIL because current output uses `leg.flightNo`, `leg.airline`, and HoldFare verification copy.

- [ ] **Step 3: Update PDF presentation**

Import `gralmoFlightNumber`. In `drawLeg`, use:

```js
const customerFlightNo = gralmoFlightNumber(leg.pnr);
const cols = [
  ["FLIGHT", customerFlightNo],
  ["DEPARTS", leg.time ?? "—"],
  ["DURATION", leg.duration ?? "—"],
  ["AIRCRAFT", leg.aircraft ?? "—"],
  ["FARE", "Light (Y)"],
];
```

Replace the conditional upstream airline line with a fixed `GRALMO Air` customer label. Change `REAL HOLD` to `ACTIVE HOLD`. Change QR copy to direct verification at `gralmo.com/verify` using the PNR and surname, retaining HoldFare support. Change the warning to state that the active reservation hold was created in the GRALMO Air reservation system, is not an issued ticket, and cannot be used for check-in or boarding.

- [ ] **Step 4: Update HTML and plain-text confirmations**

Import `gralmoFlightNumber` in `mail-html.js` and `server.js`. Build outbound and return lines as:

```js
const customerFlightNo = gralmoFlightNumber(pnr);
const routeLine = `GRALMO Air · Flight ${customerFlightNo}` +
  (stops ? ` · 1 stop${via ? " via " + via : ""}` : "") + ` · ${date}`;
```

For return, derive from `ret.pnr`. In `server.js`, derive `viewFlightNo` from `view.pnr` and `retFlightNo` from `retView.pnr`; use these only in `retText`, `retHtml` and the customer plain-text body. Remove upstream airline and flight number from those customer-facing strings. Preserve function calls, payment status handling, attachments, recipients and support identity.

- [ ] **Step 5: Run flight output tests and verify GREEN**

Run: `cd gralmo-branding-update/work && node --test tests/gralmo-branding.test.mjs tests/pdf-contract.test.mjs tests/verification.test.mjs`

Expected: all PASS; PDF generation emits no e-mail and no upstream request.

### Task 3: Public and legacy verification plus hotel links

**Files:**
- Modify: `gralmo-branding-update/work/lib/verification.js`.
- Modify: `gralmo-branding-update/work/views/verify.ejs`.
- Modify: `gralmo-branding-update/work/lib/pdf-hotel.js`.
- Modify: `gralmo-branding-update/work/lib/mail-html.js` hotel verification block only.
- Modify: `gralmo-branding-update/work/server.js` hotel plain-text verification URL only.
- Modify: `gralmo-staging/public/verify/index.html` presentation and local helper only.
- Test: `gralmo-branding-update/work/tests/gralmo-branding.test.mjs`.
- Test: `gralmo-branding-update/work/tests/verification.test.mjs`.
- Test: `gralmo-staging/tests/public-verify-page.test.mjs`.

**Interfaces:**
- Adds flight verification response field: `gralmoFlightNo: string`.
- Static page local helper: `gralmoFlightNumber(pnr)` with the exact Task 1 algorithm.
- Hotel QR uses `buildVerificationUrl(stay.code, hotelVerificationLastName(stay))`.

- [ ] **Step 1: Add failing verification and hotel tests**

For `resolveVerification`, use a fake client returning `{ pnr: "7CLR86", status: "active" }`; assert `result.data.gralmoFlightNo === gralmoFlightNumber("7CLR86")`. Keep the existing hotel fallback test unchanged. Assert `verify.ejs` contains `GRALMO Air`, `gralmoFlightNo`, and a `https://gralmo.com/verify/` link. Assert hotel PDF and HTML use the fixed GRALMO URL builder and no HoldFare verification instruction.

In `public-verify-page.test.mjs`, replace the `GR123` expectation with `gralmoFlightNumber("7CLR86")` computed by an independent test helper, require `GRALMO Air`, and reject the upstream `GR123` fixture in the rendered result. Keep QR `ref`/`pnr`, payment, escaping and hotel fallback assertions intact.

- [ ] **Step 2: Run focused tests and verify RED**

Run:

```bash
cd gralmo-branding-update/work && node --test tests/gralmo-branding.test.mjs tests/verification.test.mjs
cd ../../gralmo-staging && node --test tests/public-verify-page.test.mjs
```

Expected: failures only on the new GRALMO presentation requirements.

- [ ] **Step 3: Implement verification presentation changes**

In `verification.js`, import the helper and extend only successful flight data:

```js
return {
  ok: true,
  kind: "flight",
  data: {
    ...data,
    from: data.from ?? data.flight?.from?.code,
    to: data.to ?? data.flight?.to?.code,
    gralmoFlightNo: gralmoFlightNumber(data.pnr),
  },
};
```

In `verify.ejs`, add `GRALMO Air`, the derived flight number and a direct GRALMO link using the already resolved PNR and submitted surname. Preserve the existing form action and resolver calls.

In `pdf-hotel.js`, import `buildVerificationUrl`, remove `PUBLIC_URL` string construction, and generate `qrText` through the shared builder. Replace hotel PDF and `hotelConfirmHtml` verification instructions with `gralmo.com/verify`. In the hotel plain-text confirmation, use `buildVerificationUrl(code, p.lastName)` without changing its other content.

In the static GRALMO page, add the local FNV-1a helper, always render `Issued by` as `GRALMO Air`, and render `Flight` from `gralmoFlightNumber(row.code)` instead of `flight.flightNo`. Do not alter RPC URLs, request bodies, headers, fallback logic or payment rendering.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run both commands from Step 2. Expected: all PASS, including legacy HoldFare resolver coverage, QR auto-submit and hotel fallback.

### Task 4: Regression checks, reviewed deployment and production smoke tests

**Files:**
- Deploy from `gralmo-branding-update/work/` only the reviewed changed HoldFare files.
- Deploy `gralmo-staging/public/verify/index.html` only through the verified GRALMO hosting target.
- Keep timestamped server backups outside the web root.

**Interfaces:**
- Production behavior changes only in customer presentation and verification display.
- Rollback restores the exact files backed up immediately before deployment.

- [ ] **Step 1: Run all offline checks**

Run:

```bash
cd gralmo-branding-update/work
for file in server.js lib/gralmo-flight-number.js lib/verification-link.js lib/pdf.js lib/pdf-hotel.js lib/mail-html.js lib/verification.js; do node --check "$file"; done
npm test
cd ../../gralmo-staging
node --test tests/public-verify-page.test.mjs
npm run build
npx tsc --noEmit
```

Expected: syntax checks and all existing/new tests PASS; build and TypeScript PASS. If a script does not exist, inspect `package.json` and run only the repository's actual equivalent, recording the exact result rather than claiming an unrun check.

- [ ] **Step 2: Inspect diffs and back up production**

Compare each candidate against `gralmo-branding-update/before/` and reject unrelated changes. On the HoldFare server, create a timestamped backup directory and copy every target file before upload. Upload to temporary remote filenames, run `node --check` there, then atomically rename only after successful checks. Do not upload `.env`, database files, tests or the full staging tree.

- [ ] **Step 3: Restart and verify HoldFare without creating an order**

Restart only the existing HoldFare service using its established service manager. Check service status, local/public health, and read-only GET/POST verification for `CDLMXX` with `Guerrero Yan`. Confirm existing old HoldFare URLs still resolve and that returned flight presentation includes GRALMO Air and the deterministic GR code. Do not invoke checkout, fulfillment, SMTP or refund endpoints.

- [ ] **Step 4: Deploy and verify the static GRALMO page**

Identify the existing GRALMO hosting target from already available deployment artifacts or authenticated hosting access. Back up the current remote `verify/index.html`, upload only the reviewed static file, then fetch `https://gralmo.com/verify/` and verify the new helper and GRALMO presentation are publicly served. Read-only check `CDLMXX` / `Guerrero Yan`; do not create a reservation.

- [ ] **Step 5: Final verification and rollback decision**

Confirm HTTP status, service stability and absence of new server errors. If any changed behavior fails, restore only the timestamped backups and restart the same service. Report separately which of HoldFare and GRALMO static hosting were actually deployed. Confirm explicitly that no order, payment, Duffel request, e-mail, PNR, database snapshot or refund was changed.
