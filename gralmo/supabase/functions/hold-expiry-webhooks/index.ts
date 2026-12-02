// GRALMO air – hold-expiry-webhooks (Supabase Edge Function)
// Volá ju pg_cron každú hodinu (23. minúta).
// Nájde aktívne rezervácie s vypršaným holdom, označí ich ako expired
// a odošle udalosť hold.expired všetkým aktívnym webhook odberom.
// Dedupe: webhook_deliveries unique(event,pnr,url) – každá udalosť raz.

const cors = { "Access-Control-Allow-Origin": "*" };
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const db = async (path: string, init?: RequestInit) =>
    fetch(`${supabaseUrl}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
        ...(init?.headers ?? {}),
      },
    });

  // Webhooky sú podpísané: X-GRALMO-Signature = HMAC-SHA256
  // (secret, `${timestamp}.${body}`), timestamp v X-GRALMO-Timestamp (ms).
  const hmacSign = async (secret: string, timestamp: string, body: string) => {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sig = await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(`${timestamp}.${body}`)
    );
    return Array.from(new Uint8Array(sig), (b) =>
      b.toString(16).padStart(2, "0")
    ).join("");
  };

  const dispatchWebhook = async (payload: Record<string, unknown>) => {
    const subs = await db(
      "webhook_subscriptions?active=eq.true&select=partner,url,secret,events"
    );
    if (!subs.ok) return;
    const list = (await subs.json().catch(() => [])) as {
      partner: string;
      url: string;
      secret: string;
      events: string[];
    }[];
    for (const s of list) {
      if (!Array.isArray(s.events) || !s.events.includes("hold.expired"))
        continue;
      const mark = await db("webhook_deliveries", {
        method: "POST",
        body: JSON.stringify({
          event: "hold.expired",
          pnr: payload.pnr,
          url: s.url,
        }),
      });
      if (!mark.ok) continue; // už odoslané
      let status = 0;
      let ok = false;
      try {
        const body = JSON.stringify({
          event: "hold.expired",
          ...payload,
          secret: s.secret,
        });
        const timestamp = String(Date.now());
        const signature = await hmacSign(s.secret, timestamp, body);
        const r = await fetch(s.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-GRALMO-Timestamp": timestamp,
            "X-GRALMO-Signature": signature,
          },
          body,
          signal: AbortSignal.timeout(10000),
        });
        status = r.status;
        ok = r.ok;
      } catch {
        ok = false;
      }
      void db(
        `webhook_deliveries?event=eq.hold.expired&pnr=eq.${payload.pnr}&url=eq.${encodeURIComponent(s.url)}`,
        { method: "PATCH", body: JSON.stringify({ status, ok }) }
      ).catch(() => {});
    }
  };

  // 1) označ aktívne rezervácie s vypršaným holdom; vráti ich
  const upd = await db(
    "reservations?status=eq.active&hold_until=lt." +
      encodeURIComponent(new Date().toISOString()) +
      "&select=code,total,pax,hold_until",
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ status: "expired" }),
    }
  );
  if (!upd.ok) return json({ error: "db_error" }, 500);

  const rows = (await upd.json().catch(() => [])) as {
    code: string;
    total: number;
    pax: number;
    hold_until: string;
  }[];

  let sent = 0;
  for (const r of rows) {
    try {
      await dispatchWebhook({
        pnr: r.code,
        status: "expired",
        holdUntil: r.hold_until,
        total: r.total,
        pax: r.pax,
      });
      sent++;
    } catch {
      /* pokračuj ďalej */
    }
  }

  return json({ expired: rows.length, notified: sent });
});
