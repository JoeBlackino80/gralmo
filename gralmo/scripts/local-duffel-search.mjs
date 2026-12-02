import { readFile } from "node:fs/promises";

const SECRET_URL = new URL("../../.secrets/duffel.local.env", import.meta.url);
const SEARCH_PATH = "/functions/v1/flight-search";
const ORDER_PATH = "/functions/v1/provider-order";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, x-client-info, apikey, prefer",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function sendJson(res, status, body) {
  res.statusCode = status;
  for (const [key, value] of Object.entries(cors)) res.setHeader(key, value);
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

async function loadLocalConfig() {
  const raw = await readFile(SECRET_URL, "utf8");
  const config = {};
  for (const line of raw.split(/\r?\n/)) {
    const clean = line.trim();
    if (!clean || clean.startsWith("#")) continue;
    const separator = clean.indexOf("=");
    if (separator < 1) continue;
    config[clean.slice(0, separator).trim()] = clean.slice(separator + 1).trim();
  }
  if (config.DUFFEL_MODE !== "live") throw new Error("Local Duffel search requires DUFFEL_MODE=live.");
  if (config.SEARCH_ONLY_MODE !== "true") throw new Error("Local Duffel search requires SEARCH_ONLY_MODE=true.");
  if (config.BOOKING_OPEN !== "false") throw new Error("Local Duffel search requires BOOKING_OPEN=false.");
  return config;
}

export function localDuffelSearch() {
  return {
    name: "local-duffel-search",
    apply: "serve",
    async configureServer(server) {
      const config = await loadLocalConfig();
      let handler;

      // The real Edge Function stays server-side. Its Duffel credential never
      // enters Vite's client module graph or the production bundle.
      globalThis.Deno = {
        env: { get: (key) => config[key] },
        serve: (fn) => { handler = fn; },
      };
      const [{ build }, { fileURLToPath }] = await Promise.all([
        import("esbuild"),
        import("node:url"),
      ]);
      const compiled = await build({
        entryPoints: [fileURLToPath(new URL("../supabase/functions/flight-search/index.ts", import.meta.url))],
        bundle: true,
        write: false,
        format: "esm",
        platform: "node",
        logLevel: "silent",
      });
      const source = compiled.outputFiles[0].text;
      await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
      if (typeof handler !== "function") throw new Error("Local flight-search handler was not registered.");

      server.middlewares.use(async (req, res, next) => {
        const pathname = String(req.url ?? "").split("?")[0];

        // Even an accidental development order attempt cannot reach Supabase.
        if (pathname === ORDER_PATH) {
          if (req.method === "OPTIONS") {
            res.statusCode = 204;
            for (const [key, value] of Object.entries(cors)) res.setHeader(key, value);
            res.end();
          } else {
            sendJson(res, 403, { error: "booking_unavailable", searchOnly: true });
          }
          return;
        }
        if (pathname !== SEARCH_PATH) return next();

        try {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const method = String(req.method ?? "GET").toUpperCase();
          const body = chunks.length && method !== "GET" && method !== "HEAD"
            ? Buffer.concat(chunks)
            : undefined;
          const request = new Request(`http://localhost${SEARCH_PATH}`, {
            method,
            headers: { "Content-Type": String(req.headers["content-type"] ?? "application/json") },
            body,
          });
          const response = await handler(request);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          const output = Buffer.from(await response.arrayBuffer());
          res.end(output);
        } catch {
          sendJson(res, 502, { error: "provider_unavailable" });
        }
      });
    },
  };
}
