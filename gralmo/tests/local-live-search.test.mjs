import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const read = (relativePath) => readFileSync(path.join(ROOT, relativePath), "utf8");

test("development search and order attempts stay on the isolated local server", () => {
  const source = read("src/lib/api.ts");
  assert.match(source, /import\.meta\.env\.DEV\s*\?\s*"\/functions\/v1\/flight-search"/);
  assert.match(source, /import\.meta\.env\.DEV\s*\?\s*"\/functions\/v1\/provider-order"/);
  assert.match(source, /:\s*`\$\{SUPABASE_URL\}\/functions\/v1\/flight-search`/);
  assert.match(source, /:\s*`\$\{SUPABASE_URL\}\/functions\/v1\/provider-order`/);
});

test("Vite development server installs the isolated Duffel search middleware", () => {
  const source = read("vite.config.ts");
  assert.match(source, /localDuffelSearch/);
  assert.match(source, /scripts\/local-duffel-search\.mjs/);
  assert.match(source, /plugins:\s*\[react\(\),\s*localDuffelSearch\(\)\]/);
});

test("local middleware reads secrets outside staging and enforces search-only flags", () => {
  const target = path.join(ROOT, "scripts/local-duffel-search.mjs");
  assert.ok(existsSync(target), "local Duffel middleware must exist");
  const source = readFileSync(target, "utf8");
  assert.match(source, /\.\.\/\.\.\/\.secrets\/duffel\.local\.env/);
  assert.match(source, /SEARCH_ONLY_MODE\s*!==\s*"true"/);
  assert.match(source, /BOOKING_OPEN\s*!==\s*"false"/);
  assert.match(source, /DUFFEL_MODE\s*!==\s*"live"/);
  assert.match(source, /\/functions\/v1\/flight-search/);
  assert.match(source, /\/functions\/v1\/provider-order/);
  assert.match(source, /booking_unavailable/);
  assert.doesNotMatch(source, /https:\/\/api\.duffel\.com\/air\/orders/);
});

test("frontend source never contains the Duffel credential or local secret path", () => {
  const entries = readdirSync(path.join(ROOT, "src"), { recursive: true });
  for (const entry of entries) {
    const relative = String(entry);
    if (!/\.(ts|tsx|js|jsx|css|html)$/.test(relative)) continue;
    const source = read(path.join("src", relative));
    assert.doesNotMatch(source, /DUFFEL_ACCESS_TOKEN|duffel\.local\.env|duffel_live_/);
  }
});
