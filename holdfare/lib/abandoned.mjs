// ─── holdfare.com – denné pripomenutie nezaplatených objednávok ─────────────
// Spúšťa sa cez cron raz denne. Pre objednávky so statusom "created" staršie
// ako 24 h pošle max. 2 pripomenutia (počítané na e-mailovú adresu).
import nodemailer from "nodemailer";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

for (const line of readFileSync("/opt/holdfare/.env", "utf8").split("\n")) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const MAX_REMINDERS = 2;
const SKIP_EMAILS = new Set(["check@holdfare.com", "test@example.com", "p3@test.com"]);
const SKIP_DOMAINS = ["example.com", "test.com", "bj.vv"];

const db = new DatabaseSync("/opt/holdfare/data/holdfare.db");
const now = Date.now();
const day = 86400000;

const rows = db.prepare(
  `SELECT id, plan, amount_cents, created_at, payload FROM orders
   WHERE status = 'created'
     AND created_at >= datetime('now', '-14 days')
     AND created_at <= datetime('now', '-24 hours')`
).all();

const tr = nodemailer.createTransport({
  host: process.env.MAIL_SMTP_HOST,
  port: Number(process.env.MAIL_SMTP_PORT ?? 587),
  secure: (process.env.MAIL_SMTP_PORT ?? "587") === "465",
  auth: { user: process.env.MAIL_SMTP_USER, pass: process.env.MAIL_SMTP_PASS },
  tls: { servername: process.env.MAIL_SMTP_HOST },
});

let sent = 0, skipped = 0;
for (const o of rows) {
  let p = {};
  try { p = JSON.parse(o.payload || "{}"); } catch {}
  const to = String(p.email ?? "").trim().toLowerCase();
  const name = `${p.firstName ?? ""} ${p.lastName ?? ""}`.trim();
  const domain = to.split("@")[1] ?? "";

  const isTest = SKIP_EMAILS.has(to)
    || SKIP_DOMAINS.includes(domain)
    || /^(test|testing|asd|xxx)/i.test(name)
    || to.includes("@bj.");
  if (isTest) { skipped++; console.log("skip(test):", to); continue; }

  const already = db.prepare(
    `SELECT COUNT(*) c FROM sent_emails WHERE lower("to") = lower(?) AND subject LIKE '%is waiting%'`
  ).get(to).c;
  if (already >= MAX_REMINDERS) { skipped++; console.log("skip(cap):", to); continue; }

  const route = `${p.fromCity ?? p.from ?? "?"} (${p.from ?? "?"}) → ${p.toCity ?? p.to ?? "?"} (${p.to ?? "?"})`;
  const dates = p.trip === "round" ? `${p.depart} – ${p.ret}` : `${p.depart}`;
  const planTxt = { "72h": "72 hours", "7d": "7 days", "21d": "21 days" }[o.plan] ?? o.plan;
  const price = (o.amount_cents / 100).toFixed(2);
  const firstName = p.firstName || "there";

  const subject = `Your HoldFare reservation is waiting – ${p.fromCity ?? p.from} → ${p.toCity ?? p.to}`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
<p style="font-size:15px">Hello ${firstName},</p>
<p style="font-size:15px">you started a flight reservation hold on HoldFare, but the payment was not completed, so your reservation was <strong>not created yet</strong>:</p>
<table style="border-collapse:collapse;margin:14px 0;font-size:14px">
<tr><td style="padding:4px 14px 4px 0;color:#5b6472">Route</td><td><strong>${route}</strong></td></tr>
<tr><td style="padding:4px 14px 4px 0;color:#5b6472">Dates</td><td><strong>${dates}</strong></td></tr>
<tr><td style="padding:4px 14px 4px 0;color:#5b6472">Hold length</td><td><strong>${planTxt}</strong> – verifiable booking reference (PNR)</td></tr>
<tr><td style="padding:4px 14px 4px 0;color:#5b6472">Service fee</td><td><strong>€${price}</strong>, one-time, paid by card</td></tr>
</table>
<p style="font-size:15px">If you still need a verifiable reservation for your visa application, you can finish your order here – it takes about two minutes and the printable PDF confirmation with QR code arrives by e-mail within minutes:</p>
<p style="font-size:15px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:12px 16px"><strong>Complete your reservation within 48 hours and save 20 %</strong> with code <strong>HOLDFARE-20</strong> – enter it in the “Partner code” field at checkout.</p>
<p style="font-size:15px"><a href="https://holdfare.com/en/order" style="background:#2563eb;color:#ffffff;padding:12px 26px;border-radius:10px;text-decoration:none;display:inline-block;font-weight:bold">Complete my reservation</a></p>
<p style="font-size:13px;color:#5b6472">Questions? Reply to this e-mail or write to <a href="mailto:help@holdfare.com" style="color:#1d4ed8">help@holdfare.com</a>.</p>
<p style="font-size:13px;color:#5b6472">Kind regards,<br>HoldFare team – holdfare.com</p>
</div>`;
  const text = `Hello ${firstName},

you started a flight reservation hold on HoldFare, but the payment was not completed, so your reservation was NOT created yet:

Route: ${route}
Dates: ${dates}
Hold length: ${planTxt} - verifiable booking reference (PNR)
Service fee: EUR ${price}, one-time, paid by card

Finish your order here (about two minutes, PDF confirmation with QR by e-mail):
https://holdfare.com/en/order

Save 20 % with code HOLDFARE-20 (enter in the Partner code field) if you complete within 48 hours.

Kind regards,
HoldFare team - holdfare.com`;

  try {
    await tr.sendMail({
      from: `"HoldFare" <${process.env.MAIL_FROM ?? "booking@holdfare.com"}>`,
      to, subject, text, html,
    });
    db.prepare(`INSERT INTO sent_emails ("to", subject, text, html, pnr) VALUES (?, ?, ?, ?, ?)`)
      .run(to, subject, text, html, o.id);
    sent++;
    console.log("sent:", to, o.id);
  } catch (e) {
    console.error("FAILED:", to, e.message);
  }
}
console.log(`done: ${sent} sent, ${skipped} skipped, ${rows.length} candidates`);
