import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const html = readFileSync(path.join(ROOT, "public/verify/index.html"), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script, "verify page must contain an inline script");

const flight = {
  id: "LTN-MAD-2026-12-23-TEST",
  flightNo: "GR123",
  from: { code: "LTN", city: "London", name: "Luton", countryCode: "GB" },
  to: { code: "MAD", city: "Madrid", name: "Barajas", countryCode: "ES" },
  date: "2026-12-23",
  departMinutes: 605,
  durationMinutes: 140,
  aircraft: "Airbus A320",
  stops: 0,
};

const paidRow = {
  code: "7CLR86",
  last_name: "Salahat",
  snapshot: {
    code: "7CLR86",
    snapshot: flight,
    passengers: [{ firstName: "Ahmad", lastName: "Salahat" }],
    paid: false,
  },
  pax: 1,
  hold_until: "2026-12-21T18:53:00.000Z",
  status: "active",
  paid: true,
};

function expectedFlight(pnr, createdAt) {
  let hash = 0x811c9dc5;
  for (const char of String(pnr).trim().toUpperCase()) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const created = typeof createdAt === "number" ? createdAt : Date.parse(createdAt ?? "");
  const prefix = Number.isFinite(created) && created >= Date.parse("2026-12-04T00:00:00Z") ? "GRM" : "GR";
  return `${prefix}${1000 + ((hash >>> 0) % 9000)}`;
}

function response(status, body) {
  return { status, ok: status >= 200 && status < 300, json: async () => body };
}

async function runPage({ url = "https://gralmo.com/verify/", fetchImpl, auto = false } = {}) {
  const elements = {};
  for (const id of ["f", "btn", "result", "pnr", "ln"]) {
    elements[id] = {
      id,
      value: "",
      disabled: false,
      textContent: "",
      className: "",
      innerHTML: "",
      style: { display: "" },
      listeners: {},
      addEventListener(type, listener) { this.listeners[type] = listener; },
      requestSubmit() {
        return this.listeners.submit?.({ preventDefault() {} });
      },
    };
  }
  const document = { getElementById: (id) => elements[id] };
  const context = {
    document,
    fetch: fetchImpl,
    URL,
    URLSearchParams,
    encodeURIComponent,
    Date,
    console,
    location: new URL(url),
    setTimeout,
    clearTimeout,
  };
  vm.runInNewContext(script, context);
  if (auto) await new Promise((resolve) => setImmediate(resolve));
  return {
    elements,
    async submit(pnr = "7CLR86", lastName = "Salahat") {
      elements.pnr.value = pnr;
      elements.ln.value = lastName;
      await elements.f.requestSubmit();
      await new Promise((resolve) => setImmediate(resolve));
    },
  };
}

function expectPublicRpc(call, pnr = "7CLR86", lastName = "Salahat") {
  assert.equal(call.url, "https://bshwmzmwugcgawisomnt.supabase.co/rest/v1/rpc/public_lookup_reservation");
  assert.equal(call.options.method, "POST");
  assert.deepEqual(call.options.body, JSON.stringify({ pnr, lastname: lastName }));
  assert.ok(call.options.headers.apikey);
  assert.match(call.options.headers.Authorization, /^Bearer /);
  assert.equal(call.options.headers["X-Partner-Key"], undefined);
  assert.equal(call.options.headers["x-api-key"], undefined);
}

test("paid flight lookup shows visible passenger and flight details", async () => {
  const calls = [];
  const page = await runPage({
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return response(200, [paidRow]);
    },
  });
  await page.submit();
  expectPublicRpc(calls[0]);
  assert.equal(calls.length, 1);
  assert.equal(page.elements.result.style.display, "block");
  assert.equal(page.elements.result.className, "ok");
  assert.match(page.elements.result.innerHTML, /Reservation found/);
  assert.match(page.elements.result.innerHTML, /Ahmad Salahat/);
  assert.match(page.elements.result.innerHTML, /LTN/);
  assert.match(page.elements.result.innerHTML, /Madrid/);
  assert.match(page.elements.result.innerHTML, /2026-12-23/);
  assert.match(page.elements.result.innerHTML, /10:05/);
  assert.match(page.elements.result.innerHTML, /12:25/);
  assert.match(page.elements.result.innerHTML, /GRALMO Air/);
  assert.ok(page.elements.result.innerHTML.includes(expectedFlight("7CLR86")));
  assert.doesNotMatch(page.elements.result.innerHTML, />GR123<|Flight GR123/);
  assert.match(page.elements.result.innerHTML, /Airbus A320/);
  assert.match(page.elements.result.innerHTML, /CONFIRMED/);
});

test("internal payment status is never shown publicly, paid or not", async () => {
  for (const paid of [true, false]) {
    const page = await runPage({
      fetchImpl: async () => response(200, [{ ...paidRow, paid, snapshot: { ...paidRow.snapshot, paid: !paid } }]),
    });
    await page.submit();
    assert.equal(page.elements.result.style.display, "block");
    assert.match(page.elements.result.innerHTML, /CONFIRMED/);
    assert.doesNotMatch(page.elements.result.innerHTML, /Partner payment|partner service fee|payment pending|payment confirmed|bank transfer/i);
  }
});

test("QR query supports ref and legacy pnr and submits automatically", async () => {
  for (const parameter of ["ref", "pnr"]) {
    const calls = [];
    const page = await runPage({
      url: `https://gralmo.com/verify/?${parameter}=7CLR86&lastName=Salahat`,
      auto: true,
      fetchImpl: async (url, options) => {
        calls.push({ url, options });
        return response(200, [paidRow]);
      },
    });
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(page.elements.pnr.value, "7CLR86");
    assert.equal(page.elements.ln.value, "Salahat");
    assert.equal(calls.length, 1, `${parameter} should auto-submit once`);
    expectPublicRpc(calls[0]);
    assert.equal(page.elements.result.style.display, "block");
  }
});

test("HoldFare flight fallback also shows GRALMO issuer and derived flight number", async () => {
  const page = await runPage({
    fetchImpl: async (url) => {
      if (String(url).includes("public_lookup_reservation")) return response(200, []);
      return response(200, {
        kind: "flight",
        pnr: "7CLR86",
        status: "active",
        holdUntil: "2026-12-21T18:53:00.000Z",
        pax: 1,
      });
    },
  });
  await page.submit();
  assert.match(page.elements.result.innerHTML, /GRALMO Air/);
  assert.ok(page.elements.result.innerHTML.includes(expectedFlight("7CLR86")));
  assert.doesNotMatch(page.elements.result.innerHTML, /GR123/);
});

test("flight number prefix follows the reservation creation date", async () => {
  const legacy = await runPage({ fetchImpl: async () => response(200, [paidRow]) });
  await legacy.submit();
  assert.ok(legacy.elements.result.innerHTML.includes(expectedFlight("7CLR86")));
  assert.match(legacy.elements.result.innerHTML, /GR[0-9]{4}/);
  assert.doesNotMatch(legacy.elements.result.innerHTML, /GRM[0-9]{4}/);

  const createdAt = "2026-12-05T09:00:00.000Z";
  const fresh = await runPage({
    fetchImpl: async () => response(200, [{
      ...paidRow,
      snapshot: { ...paidRow.snapshot, createdAt },
    }]),
  });
  await fresh.submit();
  assert.ok(fresh.elements.result.innerHTML.includes(expectedFlight("7CLR86", createdAt)));
  assert.match(fresh.elements.result.innerHTML, /GRM[0-9]{4}/);
  assert.equal(
    expectedFlight("7CLR86", createdAt).slice(3),
    expectedFlight("7CLR86").slice(2),
    "digits must stay identical across prefixes"
  );
});

test("HoldFare fallback prefix follows createdAt from the API", async () => {
  const createdAt = "2026-12-06T12:00:00.000Z";
  const page = await runPage({
    fetchImpl: async (url) => {
      if (String(url).includes("public_lookup_reservation")) return response(200, []);
      return response(200, {
        kind: "flight",
        pnr: "7CLR86",
        status: "active",
        holdUntil: "2026-12-21T18:53:00.000Z",
        pax: 1,
        createdAt,
      });
    },
  });
  await page.submit();
  assert.ok(page.elements.result.innerHTML.includes(expectedFlight("7CLR86", createdAt)));
  assert.match(page.elements.result.innerHTML, /GRM[0-9]{4}/);
});

test("hotel fallback remains available when GRALMO flight is not found", async () => {
  const calls = [];
  const page = await runPage({
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      if (String(url).includes("public_lookup_reservation")) return response(200, []);
      return response(200, {
        kind: "hotel",
        code: "HTL123",
        status: "active",
        hotel: "Hotel Example",
        city: "Dubai",
        holdUntil: "2026-12-03T10:00:00.000Z",
      });
    },
  });
  await page.submit("HTL123", "Salahat");
  assert.equal(calls.length, 2);
  assert.match(calls[1].url, /^https:\/\/holdfare\.com\/api\/pnr-lookup\?/);
  assert.equal(page.elements.result.style.display, "block");
  assert.match(page.elements.result.innerHTML, /Hotel reservation hold/);
  assert.match(page.elements.result.innerHTML, /Hotel Example/);
  assert.match(page.elements.result.innerHTML, /Dubai/);
});

test("lookup errors are visible and re-enable the form", async () => {
  const page = await runPage({ fetchImpl: async () => response(500, {}) });
  await page.submit();
  assert.equal(page.elements.result.style.display, "block");
  assert.equal(page.elements.result.className, "err");
  assert.equal(page.elements.btn.disabled, false);
  assert.match(page.elements.result.innerHTML, /Verification unavailable|Reservation not found/);
});

test("reservation values are escaped before inserting result HTML", async () => {
  const hostile = "<img src=x onerror=alert(1)>";
  const page = await runPage({
    fetchImpl: async () => response(200, [{
      ...paidRow,
      snapshot: {
        ...paidRow.snapshot,
        passengers: [{ firstName: hostile, lastName: "Salahat" }],
      },
    }]),
  });
  await page.submit();
  assert.doesNotMatch(page.elements.result.innerHTML, /<img src=x/);
  assert.match(page.elements.result.innerHTML, /&lt;img src=x onerror=alert\(1\)&gt;/);
});
