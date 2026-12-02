// ─── holdfare.com – odosielanie e-mailov ─────────────────────────────────────
// Odosiela priamo aplikačný server. SPF záznam `a` domény ho autorizuje –
// netreba meniť SPF na Webhouse. help@holdfare.com zostáva prijímacia schránka.
// Bez SMTP konfigurácie sa e-mail len zaloguje – objednávka tým nikdy nepadne.

import nodemailer from "nodemailer";
import { readFileSync } from "node:fs";
import path from "node:path";
import { itineraryPdf } from "./pdf.js";
import { logSentEmail, lastSentEmailTo } from "./db.js";

// Logo v hlavičke e-mailu (CID príloha – funguje aj so zablokovanými obrázkami
// z internetu, lebo ide o vnútornú prílohu správy).
let logoCid = null;
function logoAttachment() {
  if (logoCid) return logoCid;
  const file = path.join(process.cwd(), "assets", "logo-email.png");
  logoCid = {
    filename: "holdfare-logo.png",
    content: readFileSync(file),
    contentType: "image/png",
    cid: "holdfarelogo",
  };
  return logoCid;
}

let transporter = null;

function transport() {
  if (transporter) return transporter;
  const host = process.env.MAIL_SMTP_HOST;
  if (!host) return null;
  transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.MAIL_SMTP_PORT ?? 587),
    secure: (process.env.MAIL_SMTP_PORT ?? "587") === "465",
    auth: process.env.MAIL_SMTP_USER
      ? { user: process.env.MAIL_SMTP_USER, pass: process.env.MAIL_SMTP_PASS }
      : undefined,
    tls: { servername: host },
  });
  return transporter;
}

/**
 * Itinerár s PNR a PDF. Posiela sa vždy cestujúcemu; pri zlyhaní/vrátení
//  aj platiteľovi (často nie je ten istý človek – poznámka zo zadania).
 */
export async function sendItinerary({ to, cc = [], subject, text: _text, html: _html, reservation, attachments: extra = [] }) {
  let text = _text;
  let html = _html;
  const t = transport();
  const attachments = [logoAttachment(), ...extra];
  if (reservation) {
    const pdf = await itineraryPdf(reservation);
    attachments.push({
      filename: `holdfare-itinerary-${reservation.pnr}.pdf`,
      content: pdf,
      contentType: "application/pdf",
    });
  }
  // Vlákno korešpondencie – pripojiť predchádzajúcu správu tej istej adresy.
  const prev = lastSentEmailTo(to);
  if (prev && prev.id) {
    const qText = (prev.text ?? "").split("\n").map((l) => "> " + l).join("\n");
    text = `${text ?? ""}\n\n----- Original message -----\nFrom: HoldFare <bookings@holdfare.com>\nSent: ${prev.created_at}\nSubject: ${prev.subject}\n\n${qText}`;
    const qHtml = prev.html ?? (prev.text ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>");
    html = `${html ?? ""}<br><br><div style="border-left:3px solid #cccccc;padding-left:10px;color:#5b6472;font-size:13px"><strong>From:</strong> HoldFare &lt;bookings@holdfare.com&gt;<br><strong>Sent:</strong> ${prev.created_at}<br><strong>Subject:</strong> ${prev.subject}<br><br>${qHtml}</div>`;
  }

  const msg = {
    from: process.env.MAIL_FROM ?? "HoldFare <bookings@holdfare.com>",
    to,
    cc,
    subject,
    text,
    html,
    attachments,
  };
  if (!t) {
    console.log("[mail] SMTP nie je nakonfigurovaný – e-mail len zalogovaný:", subject, "→", to);
    logSentEmail(to, subject, text, html, reservation?.pnr ?? null);
    return { ok: true, skipped: true };
  }
  try {
    await t.sendMail(msg);
    logSentEmail(to, subject, text, html, reservation?.pnr ?? null);
    return { ok: true };
  } catch (e) {
    // E-mail nesmie zvrátiť objednávku – chyba sa zaloguje, obsah zostáva v PDF/API
    console.error("[mail] odoslanie zlyhalo:", String(e.message ?? e));
    logSentEmail(to, "[FAILED] " + subject, text, html, reservation?.pnr ?? null);
    return { ok: false };
  }
}

/** Notifikácia majiteľovi (OWNER_EMAIL) – bez vlákna a PDF. */
export async function notifyOwner(subject, text, html = null) {
  const to = process.env.OWNER_EMAIL;
  if (!to) return { ok: false, skipped: true };
  const t = transport();
  const msg = {
    from: process.env.MAIL_FROM ?? "HoldFare <bookings@holdfare.com>",
    to,
    subject,
    text,
    html: html ?? undefined,
    attachments: [logoAttachment()],
  };
  if (!t) {
    console.log("[mail] OWNER notif (len zalogovaná):", subject);
    logSentEmail(to, subject, text, html, null);
    return { ok: true, skipped: true };
  }
  try {
    await t.sendMail(msg);
    logSentEmail(to, subject, text, html, null);
    return { ok: true };
  } catch (e) {
    console.error("[mail] owner notif zlyhala:", String(e.message ?? e));
    return { ok: false };
  }
}
