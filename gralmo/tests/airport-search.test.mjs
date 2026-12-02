import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "esbuild";

const target = new URL("../src/lib/airport-search.ts", import.meta.url);

test("an exact IATA code takes priority over earlier matching city names", async () => {
  assert.ok(existsSync(target), "The airport search helper must exist");
  const compiled = await build({
    entryPoints: [fileURLToPath(target)],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    logLevel: "silent",
  });
  const source = compiled.outputFiles[0].text;
  const { searchAirports } = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
  const matches = searchAirports("MAD", (countryCode) => countryCode);
  assert.equal(matches[0]?.code, "MAD", "MAD must select Madrid, not Madison (DXE)");
});
