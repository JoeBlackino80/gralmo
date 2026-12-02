// HoldFare – anonymná first-party atribúcia. Nečíta hodnoty formulárov,
// nepoužíva cookies a nekomunikuje so žiadnou treťou stranou.
(() => {
  "use strict";

  const STORAGE_KEY = "holdfare.attribution.v1";
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const AI = {
    chatgpt: "chatgpt", openai: "chatgpt", perplexity: "perplexity",
    gemini: "gemini", copilot: "copilot", claude: "claude", anthropic: "claude",
  };
  const SEARCH = {
    google: "google", bing: "bing", duckduckgo: "duckduckgo", yahoo: "yahoo",
    brave: "brave", ecosia: "ecosia", yandex: "yandex",
  };
  const SOCIAL = {
    facebook: "facebook", instagram: "instagram", linkedin: "linkedin",
    x: "x", twitter: "x", tiktok: "tiktok", youtube: "youtube", reddit: "reddit",
  };

  const clean = (value, max = 300) => String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);
  const token = (value) => clean(value, 80).toLowerCase().replace(/[^a-z0-9._-]/g, "");
  const matches = (host, domain) => host === domain || host.endsWith(`.${domain}`);

  function referrerHost(value) {
    if (!value) return "";
    try { return new URL(value).hostname.toLowerCase().replace(/^www\./, "").slice(0, 300); }
    catch { return ""; }
  }

  function knownSource(name, medium = "") {
    const raw = token(name);
    if (AI[raw]) return { source: `ai:${AI[raw]}`, aiPlatform: AI[raw] };
    if (SEARCH[raw]) {
      const paid = ["cpc", "ppc", "paid", "paidsearch"].includes(token(medium));
      return { source: `${paid ? "paid" : "organic"}:${SEARCH[raw]}`, aiPlatform: "" };
    }
    if (SOCIAL[raw]) return { source: `social:${SOCIAL[raw]}`, aiPlatform: "" };
    return null;
  }

  function fromReferrer(host) {
    if (!host || matches(host, "holdfare.com")) return { source: "direct", aiPlatform: "" };
    if (matches(host, "chatgpt.com") || matches(host, "openai.com"))
      return { source: "ai:chatgpt", aiPlatform: "chatgpt" };
    if (matches(host, "perplexity.ai")) return { source: "ai:perplexity", aiPlatform: "perplexity" };
    if (host === "gemini.google.com") return { source: "ai:gemini", aiPlatform: "gemini" };
    if (matches(host, "copilot.microsoft.com")) return { source: "ai:copilot", aiPlatform: "copilot" };
    if (matches(host, "claude.ai")) return { source: "ai:claude", aiPlatform: "claude" };

    if (/(^|\.)google\.[a-z.]+$/.test(host)) return { source: "organic:google", aiPlatform: "" };
    for (const [domain, name] of [["bing.com", "bing"], ["duckduckgo.com", "duckduckgo"],
      ["yahoo.com", "yahoo"], ["search.brave.com", "brave"], ["ecosia.org", "ecosia"], ["yandex.com", "yandex"], ["yandex.ru", "yandex"]]) {
      if (matches(host, domain)) return { source: `organic:${name}`, aiPlatform: "" };
    }
    for (const [domain, name] of [["facebook.com", "facebook"], ["instagram.com", "instagram"],
      ["linkedin.com", "linkedin"], ["x.com", "x"], ["twitter.com", "x"], ["t.co", "x"],
      ["tiktok.com", "tiktok"], ["youtube.com", "youtube"], ["reddit.com", "reddit"]]) {
      if (matches(host, domain)) return { source: `social:${name}`, aiPlatform: "" };
    }
    return { source: `referral:${host}`, aiPlatform: "" };
  }

  function currentTouch() {
    let params;
    try { params = new URL(`https://holdfare.com${location.search || ""}`).searchParams; }
    catch { params = { get: () => null }; }
    const utmSource = token(params.get("utm_source"));
    const explicitMedium = token(params.get("utm_medium"));
    const campaign = clean(params.get("utm_campaign"));
    const host = referrerHost(document.referrer);
    let classified = utmSource ? knownSource(utmSource, explicitMedium) : null;
    if (!classified && utmSource) {
      classified = {
        source: `${explicitMedium === "partner" || utmSource.startsWith("partner") ? "partner" : "campaign"}:${utmSource}`,
        aiPlatform: "",
      };
    }
    if (!classified) classified = fromReferrer(host);
    return {
      source: classified.source,
      medium: explicitMedium || classified.source.split(":", 1)[0],
      campaign,
      aiPlatform: classified.aiPlatform,
      referrer: host,
      landing: clean(location.pathname, 200),
    };
  }

  let stored = null;
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (value && typeof value === "object" && value.first && typeof value.first.source === "string") stored = value;
  } catch { /* režim iba v pamäti */ }

  const current = currentTouch();
  const first = stored?.first ?? current;
  const last = current;
  let visitorId = stored && UUID_RE.test(stored.visitorId || "") ? stored.visitorId : null;
  if (!visitorId) {
    try { visitorId = crypto.randomUUID(); } catch { visitorId = null; }
  }
  const state = { visitorId, first, last };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* režim iba v pamäti */ }

  try {
    const request = fetch("/api/attribution", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...state, landing: clean(location.pathname, 200) }),
      keepalive: true,
    });
    if (request?.catch) request.catch(() => {});
  } catch { /* analytika nikdy neblokuje stránku */ }

  const serialized = JSON.stringify(state);
  for (const selector of ["#orderForm", "#hotelForm"]) {
    try {
      const form = document.querySelector(selector);
      if (!form) continue;
      let field = form.querySelector('input[name="attribution"]');
      if (!field) {
        field = document.createElement("input");
        field.type = "hidden";
        field.name = "attribution";
        form.appendChild(field);
      }
      field.value = serialized;
      form.addEventListener("submit", () => { field.value = serialized; });
    } catch { /* objednávka ostáva plne funkčná aj bez atribúcie */ }
  }
})();
