// Zdieľaná, striktne obmedzená validácia anonymnej atribúcie návštev.
// Nikdy sem nepridávajte údaje z objednávkových formulárov ani PNR.

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const AI_ALIASES = new Map([
  ["chatgpt", "chatgpt"], ["openai", "chatgpt"], ["ai:chatgpt", "chatgpt"],
  ["perplexity", "perplexity"], ["ai:perplexity", "perplexity"],
  ["gemini", "gemini"], ["google-gemini", "gemini"], ["ai:gemini", "gemini"],
  ["copilot", "copilot"], ["bing-copilot", "copilot"], ["ai:copilot", "copilot"],
  ["claude", "claude"], ["anthropic", "claude"], ["ai:claude", "claude"],
]);

const SOURCE_ALIASES = new Map([
  ["chatgpt", "ai:chatgpt"], ["openai", "ai:chatgpt"],
  ["perplexity", "ai:perplexity"], ["gemini", "ai:gemini"],
  ["copilot", "ai:copilot"], ["claude", "ai:claude"], ["anthropic", "ai:claude"],
  ["google", "organic:google"], ["bing", "organic:bing"],
  ["duckduckgo", "organic:duckduckgo"], ["yahoo", "organic:yahoo"],
  ["facebook", "social:facebook"], ["instagram", "social:instagram"],
  ["linkedin", "social:linkedin"], ["x", "social:x"], ["twitter", "social:x"],
  ["tiktok", "social:tiktok"], ["youtube", "social:youtube"],
]);

function text(value, max = 300) {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value)
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .trim()
    .slice(0, max);
}

function token(value, max = 80) {
  return text(value, max).toLowerCase().replace(/[^a-z0-9:._-]/g, "");
}

export function normalizeSource(value) {
  const raw = token(value);
  if (!raw) return "unknown";
  return SOURCE_ALIASES.get(raw) ?? raw;
}

function normalizePlatform(value) {
  const raw = token(value);
  return AI_ALIASES.get(raw) ?? (raw && raw.startsWith("ai:") ? "" : raw);
}

function cleanReferrer(value) {
  const raw = text(value, 1200);
  if (!raw) return "";
  try {
    const url = new URL(raw.includes("://") ? raw : `https://${raw}`);
    return url.hostname.toLowerCase().slice(0, 300);
  } catch {
    return "";
  }
}

function cleanLanding(value) {
  const raw = text(value, 500);
  if (!raw.startsWith("/") || raw.startsWith("//")) return "";
  return raw.split(/[?#]/, 1)[0].slice(0, 200);
}

function inferredSource(raw) {
  const platform = normalizePlatform(raw.aiPlatform);
  if (platform) return `ai:${platform}`;
  return normalizeSource(raw.source);
}

function cleanTouch(value) {
  const raw = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const source = inferredSource(raw);
  const mediumFromSource = source === "direct" || source === "unknown"
    ? source
    : source.split(":", 1)[0];
  return {
    source,
    medium: token(raw.medium, 80) || mediumFromSource,
    campaign: text(raw.campaign, 300),
    aiPlatform: normalizePlatform(raw.aiPlatform),
    referrer: cleanReferrer(raw.referrer),
    landing: cleanLanding(raw.landing),
  };
}

export function parseAttribution(raw) {
  let input = null;
  try {
    input = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch { /* neplatná anonymná udalosť sa zahodí */ }
  if (!input || typeof input !== "object" || Array.isArray(input)) input = {};

  const first = cleanTouch(input.first);
  const last = cleanTouch(input.last ?? input.first);
  const visitor = text(input.visitorId, 40);

  return {
    source: first.source || "unknown",
    visitorId: UUID_RE.test(visitor) ? visitor.toLowerCase() : null,
    attribution: { first, last },
  };
}
