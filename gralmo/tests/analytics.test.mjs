import assert from "node:assert/strict";
import { readFileSync, rmSync } from "node:fs";
import { test } from "node:test";
import { buildSync } from "esbuild";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const bundle = new URL("./.analytics-test-bundle.mjs", import.meta.url);
let modulePromise;

function loadAnalytics() {
  if (!modulePromise) {
    modulePromise = (async () => {
      try {
        buildSync({
          entryPoints: [new URL("../src/lib/analytics.ts", import.meta.url).pathname],
          outfile: bundle.pathname,
          bundle: true,
          format: "esm",
          platform: "node",
          logLevel: "silent",
        });
        return await import(`${bundle.href}?${Date.now()}`);
      } catch (error) {
        assert.fail(`Analytics module is missing or cannot be built: ${error.message}`);
      }
    })();
  }
  return modulePromise;
}

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
  };
}

test.after(() => rmSync(bundle, { force: true }));

test("detects ChatGPT referrals as AI traffic", async () => {
  const { resolveAttribution } = await loadAnalytics();
  for (const referrer of ["https://chatgpt.com/c/abc", "https://chat.openai.com/"]) {
    const result = resolveAttribution("https://gralmo.com/", referrer);
    assert.equal(result.channel, "ai");
    assert.equal(result.source, "chatgpt");
    assert.equal(result.medium, "referral");
    assert.equal(result.aiPlatform, "ChatGPT");
    assert.equal(result.referrerHost, new URL(referrer).hostname);
  }
});

test("detects other major AI assistants", async () => {
  const { resolveAttribution } = await loadAnalytics();
  const cases = [
    ["https://www.perplexity.ai/search/abc", "perplexity", "Perplexity"],
    ["https://gemini.google.com/app/abc", "gemini", "Gemini"],
    ["https://copilot.microsoft.com/chats/abc", "copilot", "Microsoft Copilot"],
    ["https://claude.ai/chat/abc", "claude", "Claude"],
    ["https://chat.deepseek.com/a/chat", "deepseek", "DeepSeek"],
  ];
  for (const [referrer, source, aiPlatform] of cases) {
    const result = resolveAttribution("https://gralmo.com/", referrer);
    assert.equal(result.channel, "ai");
    assert.equal(result.source, source);
    assert.equal(result.aiPlatform, aiPlatform);
  }
});

test("captures UTM campaigns without retaining the full query string", async () => {
  const { resolveAttribution } = await loadAnalytics();
  const result = resolveAttribution(
    "https://gralmo.com/?utm_source=chatgpt&utm_medium=ai_assistant&utm_campaign=winter&private=value#/company",
    ""
  );
  assert.equal(result.channel, "ai");
  assert.equal(result.source, "chatgpt");
  assert.equal(result.medium, "ai_assistant");
  assert.equal(result.campaign, "winter");
  assert.equal(result.aiPlatform, "ChatGPT");
  assert.equal(result.landingPage, "https://gralmo.com/#/company");
  assert.doesNotMatch(result.landingPage, /private|utm_/);
});

test("classifies search engines and social networks", async () => {
  const { resolveAttribution } = await loadAnalytics();
  const google = resolveAttribution("https://gralmo.com/", "https://www.google.com/search?q=gralmo");
  assert.equal(google.channel, "organic_search");
  assert.equal(google.source, "google");
  assert.equal(google.medium, "organic");
  const instagram = resolveAttribution("https://gralmo.com/", "https://l.instagram.com/");
  assert.equal(instagram.channel, "social");
  assert.equal(instagram.source, "instagram");
});

test("keeps the saved acquisition when a later visit is direct", async () => {
  const { captureAttribution } = await loadAnalytics();
  const storage = memoryStorage();
  const first = captureAttribution("https://gralmo.com/", "https://chatgpt.com/c/abc", storage);
  const later = captureAttribution("https://gralmo.com/", "", storage);
  assert.equal(later.source, first.source);
  assert.equal(later.channel, "ai");
  assert.equal(later.aiPlatform, "ChatGPT");
});

test("a new explicit campaign replaces the saved acquisition", async () => {
  const { captureAttribution } = await loadAnalytics();
  const storage = memoryStorage();
  captureAttribution("https://gralmo.com/", "https://chatgpt.com/c/abc", storage);
  const later = captureAttribution(
    "https://gralmo.com/?utm_source=partner_newsletter&utm_medium=email&utm_campaign=launch",
    "",
    storage
  );
  assert.equal(later.channel, "email");
  assert.equal(later.source, "partner_newsletter");
  assert.equal(later.campaign, "launch");
});

test("application wiring tracks views, searches, partner access and bookings", async () => {
  await loadAnalytics();
  const main = read("src/main.tsx");
  const app = read("src/App.tsx");
  const partners = read("src/views/PartnersPage.tsx");
  const booking = read("src/views/BookingPage.tsx");
  assert.match(main, /initAnalytics\(\)/);
  assert.match(app, /trackEvent\("page_view"/);
  assert.match(app, /trackEvent\("flight_search"/);
  assert.match(app, /trackEvent\("select_flight"/);
  assert.match(partners, /trackEvent\("partner_access"/);
  assert.match(booking, /trackEvent\("booking_created"/);
  assert.match(booking, /attribution:\s*getAttribution\(\)/);
  assert.ok(
    booking.indexOf("await createProviderHold") < booking.indexOf('trackEvent("booking_created"'),
    "booking_created must be emitted only after the provider confirms the order"
  );
});

test("GA4 uses the dedicated GRALMO measurement stream", async () => {
  await loadAnalytics();
  const config = read("src/lib/config.ts");
  const analytics = read("src/lib/analytics.ts");
  assert.match(config, /GA4_MEASUREMENT_ID\s*=\s*"G-T09QJ65SZN"/);
  assert.match(analytics, /if\s*\(!GA4_MEASUREMENT_ID\)\s*return/);
});
