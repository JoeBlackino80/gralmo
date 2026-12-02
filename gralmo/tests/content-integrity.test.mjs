import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("public company data does not invent airline designators or operating statistics", () => {
  const company = read("src/views/CompanyPage.tsx");
  assert.doesNotMatch(company, /\[co\.iataLbl|\[co\.icaoLbl|\[co\.callsignLbl|fmtNum\(24\)|fmtNum\(20\)|fmtNum\(1800\)/);
  assert.doesNotMatch(company, /a\.count/);
  assert.match(company, /@\/i18n\/co-staging/);
});

test("homepage uses provider-aware copy and removes unsupported operating totals", () => {
  const home = read("src/views/HomePage.tsx");
  const i18n = read("src/i18n.tsx");
  assert.doesNotMatch(home, /n:\s*"6"|n:\s*"4"/);
  assert.ok(existsSync(new URL("../src/i18n/staging.ts", import.meta.url)));
  assert.match(i18n, /localizeDict\(lang, DICTS\[lang\]\)/);
});

test("metadata describes the travel brand without asserting a six-continent operator", () => {
  const html = read("index.html");
  assert.doesNotMatch(html, /flying to 6 continents|"@type": "Airline"/);
  assert.match(html, /current airline offers/);
});

test("legal terms describe sourced offers instead of illustrative schedules", () => {
  const legal = read("src/i18n/legal.ts");
  assert.match(legal, /withProviderTerms/);
  assert.match(legal, /Current schedules, operating carriers, aircraft and prices come from the selected provider response/);
});

test("public FAQ uses sourced offers without invented schedules or fare bundles", () => {
  const faq = read("src/i18n/faq.ts");
  assert.match(faq, /current airline offers/);
  assert.doesNotMatch(faq, /\b6\b|Light|Standard|Flex/);
});
