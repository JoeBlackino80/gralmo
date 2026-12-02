import { GA4_MEASUREMENT_ID } from "./config";

export type AcquisitionChannel =
  | "ai"
  | "organic_search"
  | "social"
  | "email"
  | "paid"
  | "partner"
  | "campaign"
  | "referral"
  | "direct";

export interface Attribution {
  channel: AcquisitionChannel;
  source: string;
  medium: string;
  campaign: string;
  aiPlatform: string;
  referrerHost: string;
  landingPage: string;
  capturedAt: string;
}

type AttributionStorage = Pick<Storage, "getItem" | "setItem">;
type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: Gtag;
  }
}

const ATTRIBUTION_KEY = "gralmo-attribution-v1";

const AI_PLATFORMS = [
  { hosts: ["chatgpt.com", "chat.openai.com"], source: "chatgpt", label: "ChatGPT" },
  { hosts: ["perplexity.ai"], source: "perplexity", label: "Perplexity" },
  { hosts: ["gemini.google.com"], source: "gemini", label: "Gemini" },
  { hosts: ["copilot.microsoft.com"], source: "copilot", label: "Microsoft Copilot" },
  { hosts: ["claude.ai"], source: "claude", label: "Claude" },
  { hosts: ["deepseek.com"], source: "deepseek", label: "DeepSeek" },
  { hosts: ["grok.com", "x.ai"], source: "grok", label: "Grok" },
  { hosts: ["chat.mistral.ai"], source: "mistral", label: "Mistral" },
  { hosts: ["meta.ai"], source: "meta_ai", label: "Meta AI" },
] as const;

const SEARCH_ENGINES = [
  { hosts: ["google.com"], source: "google" },
  { hosts: ["bing.com"], source: "bing" },
  { hosts: ["yahoo.com"], source: "yahoo" },
  { hosts: ["duckduckgo.com"], source: "duckduckgo" },
  { hosts: ["yandex.com", "yandex.ru"], source: "yandex" },
  { hosts: ["baidu.com"], source: "baidu" },
  { hosts: ["ecosia.org"], source: "ecosia" },
  { hosts: ["brave.com"], source: "brave" },
] as const;

const SOCIAL_NETWORKS = [
  { hosts: ["instagram.com", "l.instagram.com"], source: "instagram" },
  { hosts: ["facebook.com", "fb.com", "l.facebook.com"], source: "facebook" },
  { hosts: ["tiktok.com"], source: "tiktok" },
  { hosts: ["linkedin.com", "lnkd.in"], source: "linkedin" },
  { hosts: ["x.com", "twitter.com", "t.co"], source: "x" },
  { hosts: ["youtube.com", "youtu.be"], source: "youtube" },
  { hosts: ["reddit.com"], source: "reddit" },
  { hosts: ["pinterest.com"], source: "pinterest" },
] as const;

function clean(value: string | null | undefined, maxLength = 100): string {
  return (value ?? "").trim().slice(0, maxLength);
}

function hostname(value: string): string {
  if (!value) return "";
  try {
    return new URL(value).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

function matchesHost(host: string, candidate: string): boolean {
  return host === candidate || host.endsWith(`.${candidate}`);
}

function findByHost<T extends { readonly hosts: readonly string[] }>(
  entries: readonly T[],
  host: string
): T | undefined {
  return entries.find((entry) => entry.hosts.some((candidate) => matchesHost(host, candidate)));
}

export function resolveAttribution(urlInput: string, referrerInput = ""): Attribution {
  const url = new URL(urlInput);
  const utmSource = clean(url.searchParams.get("utm_source")).toLowerCase();
  const utmMedium = clean(url.searchParams.get("utm_medium")).toLowerCase();
  const campaign = clean(url.searchParams.get("utm_campaign"));
  const referrerHost = hostname(referrerInput);

  const ai =
    findByHost(AI_PLATFORMS, referrerHost) ??
    AI_PLATFORMS.find((platform) => platform.source === utmSource);
  const search = findByHost(SEARCH_ENGINES, referrerHost);
  const social = findByHost(SOCIAL_NETWORKS, referrerHost);
  const hasCampaign = Boolean(utmSource || utmMedium || campaign);

  let channel: AcquisitionChannel = "direct";
  if (ai) channel = "ai";
  else if (hasCampaign && /email|newsletter/.test(utmMedium)) channel = "email";
  else if (hasCampaign && /cpc|ppc|paid|display|ads/.test(utmMedium)) channel = "paid";
  else if (hasCampaign && /partner|affiliate/.test(`${utmSource} ${utmMedium}`)) channel = "partner";
  else if (hasCampaign) channel = "campaign";
  else if (search) channel = "organic_search";
  else if (social) channel = "social";
  else if (referrerHost) channel = "referral";

  const source =
    utmSource || ai?.source || search?.source || social?.source || referrerHost || "direct";
  const medium =
    utmMedium ||
    (search ? "organic" : ai || social || referrerHost ? "referral" : "(none)");

  return {
    channel,
    source,
    medium,
    campaign,
    aiPlatform: ai?.label ?? "",
    referrerHost,
    landingPage: `${url.origin}${url.pathname}${url.hash.split("?")[0]}`,
    capturedAt: new Date().toISOString(),
  };
}

function isAttribution(value: unknown): value is Attribution {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Attribution>;
  return (
    typeof item.channel === "string" &&
    typeof item.source === "string" &&
    typeof item.medium === "string" &&
    typeof item.landingPage === "string"
  );
}

export function captureAttribution(
  urlInput: string,
  referrerInput: string,
  storage: AttributionStorage
): Attribution {
  const current = resolveAttribution(urlInput, referrerInput);
  try {
    const saved = JSON.parse(storage.getItem(ATTRIBUTION_KEY) ?? "null") as unknown;
    if (current.channel === "direct" && isAttribution(saved) && saved.channel !== "direct") {
      return saved;
    }
    storage.setItem(ATTRIBUTION_KEY, JSON.stringify(current));
  } catch {
    // Analytics must never block searching or booking when storage is unavailable.
  }
  return current;
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined") return resolveAttribution("https://gralmo.com/");
  try {
    return captureAttribution(window.location.href, document.referrer, window.localStorage);
  } catch {
    return resolveAttribution(window.location.href, document.referrer);
  }
}

export function initAnalytics(): void {
  if (typeof window === "undefined") return;
  getAttribution();
  if (!GA4_MEASUREMENT_ID) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };
  window.gtag("js", new Date());
  window.gtag("config", GA4_MEASUREMENT_ID, { send_page_view: false });

  if (document.getElementById("gralmo-ga4")) return;
  const script = document.createElement("script");
  script.id = "gralmo-ga4";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export function trackEvent(
  name: string,
  parameters: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === "undefined") return;
  if (!GA4_MEASUREMENT_ID) return;
  const attribution = getAttribution();
  window.gtag?.("event", name, {
    ...parameters,
    gralmo_channel: attribution.channel,
    gralmo_source: attribution.source,
    gralmo_medium: attribution.medium,
    gralmo_campaign: attribution.campaign,
    gralmo_ai_platform: attribution.aiPlatform || "none",
  });
}
