// ─── holdfare.com – HTML šablóna e-mailov (airmail light v4) ────────────────
// Svetlá letecká téma: modrá hlavička s oranžovým pruhom, biele zaoblené
// kartičky, modrý PNR. Tabuľkové rozloženie s inline štýlmi pre e-mailové
// klienty.

import { gralmoFlightNumber } from "./gralmo-flight-number.js";
import { buildVerificationUrl } from "./verification-link.js";

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const HEAD_FONT = "'Plus Jakarta Sans',Arial,sans-serif";
const BLUE = "#2563eb";
const BLUE_DEEP = "#1d4ed8";
const SKY = "#eff6ff";
const SKY2 = "#dbeafe";
const ORANGE = "#f97316";
const MUTED = "#5b6472";
const INK = "#0f172a";

/** Potvrdenie holdu – hlavný e-mail cestujúcemu. ret = voliteľný návratový let. */
export function holdConfirmHtml({ firstName, pnr, from, to, fromCity, toCity, stops, via, date, holdHours, holdUntil, verifyUrl, helpEmail, ret, createdAt }) {
  const routeLine = `GRALMO Air · Flight ${gralmoFlightNumber(pnr, createdAt)}` +
    (stops ? ` · 1 stop${via ? " via " + via : ""}` : "") +
    ` · ${date}`;
  const retLine = ret ? `GRALMO Air · Flight ${gralmoFlightNumber(ret.pnr, ret.createdAt)}` +
    (ret.stops ? ` · 1 stop${ret.via ? " via " + ret.via : ""}` : "") +
    ` · ${ret.date}` : "";
  const retBlock = ret ? `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">
      <tr>
        <td style="padding:16px 22px;background:#fff7ed;border:1.5px solid #fed7aa;border-radius:14px;">
          <p style="margin:0;font-size:10px;letter-spacing:2px;color:#9a3412;">RETURN FLIGHT – BOOKING REFERENCE (PNR)</p>
          <p style="margin:6px 0 12px;font-family:${HEAD_FONT};font-size:22px;font-weight:800;letter-spacing:4px;color:#9a3412;">${esc(ret.pnr)}</p>
          <p style="margin:0;font-size:15px;font-weight:700;color:${INK};">${esc(ret.fromCity)} (${esc(ret.from)}) &nbsp;&rarr;&nbsp; ${esc(ret.toCity)} (${esc(ret.to)})</p>
          <p style="margin:6px 0 0;font-size:13px;color:${MUTED};">${esc(retLine)}</p>
        </td>
      </tr>
    </table>` : "";
  return base(`
    <p style="margin:0 0 16px;font-size:15px;">Hello ${esc(firstName)},</p>
    <p style="margin:0 0 18px;font-size:15px;">your reservation is <strong>held and confirmed</strong>. The PDF itinerary is attached to this e-mail.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">
      <tr>
        <td style="padding:20px 22px;background:${SKY};border:1.5px solid ${SKY2};border-radius:14px;">
          <p style="margin:0;font-size:10px;letter-spacing:2px;color:${MUTED};">BOOKING REFERENCE (PNR) – OUTBOUND</p>
          <p style="margin:6px 0 14px;font-family:${HEAD_FONT};font-size:26px;font-weight:800;letter-spacing:5px;color:${BLUE_DEEP};">${esc(pnr)}</p>
          <p style="margin:0;font-size:15px;font-weight:700;color:${INK};">${esc(fromCity)} (${esc(from)}) &nbsp;&rarr;&nbsp; ${esc(toCity)} (${esc(to)})</p>
          <p style="margin:6px 0 0;font-size:13px;color:${MUTED};">${esc(routeLine)}</p>
        </td>
      </tr>
    </table>
    ${retBlock}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">
      <tr>
        <td style="padding:12px 16px;background:${BLUE};border-left:6px solid ${ORANGE};color:#ffffff;font-size:13px;border-radius:10px;">
          Held for <strong>${holdHours} hours</strong> &nbsp;&middot;&nbsp; valid until <strong>${esc(holdUntil)}</strong>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 6px;font-size:13px;color:${MUTED};">
      Verify this reservation any time at
      <a href="${esc(verifyUrl || "https://holdfare.com/en/verify")}" style="color:${BLUE_DEEP};font-weight:700;">Verify reservation ${esc(pnr)}</a>
      or via <a href="mailto:${esc(helpEmail)}" style="color:${INK};">${esc(helpEmail)}</a>.
    </p>
    <p style="margin:0;font-size:12px;color:#8b93a1;">
      This is a reservation hold, not a ticket. It cannot be used for check-in or boarding.
    </p>`);
}

/** Zlyhanie + refund. */
export function refundHtml({ firstName, from, to, date, amount, helpEmail }) {
  return base(`
    <p style="margin:0 0 16px;font-size:15px;">Hello ${esc(firstName)},</p>
    <p style="margin:0 0 16px;font-size:15px;">
      unfortunately the airline could not hold <strong>${esc(from)} &rarr; ${esc(to)}</strong> on ${esc(date)}.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">
      <tr>
        <td style="padding:16px 18px;background:${SKY};border:1.5px solid ${SKY2};border-radius:14px;font-size:14px;">
          Your payment of <strong>&euro;${esc(amount)}</strong> was refunded automatically in full.
          Depending on the bank, it may take 3&ndash;10 business days to appear.
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:13px;color:${MUTED};">
      Questions? <a href="mailto:${esc(helpEmail)}" style="color:${INK};">${esc(helpEmail)}</a>
    </p>`);
}

/** Potvrdenie hotelového holdu – platba kartou prebehla cez Stripe. */
export function hotelConfirmHtml({ firstName, lastName, code, hotelName, hotelCity, stars, checkin, checkout, rooms, holdHours, holdUntil, amount, fullAmount, pack, helpEmail }) {
  const starsTxt = "&#9733;".repeat(Number(stars) || 0);
  const verifyUrl = buildVerificationUrl(code, lastName);
  return base(`
    <p style="margin:0 0 16px;font-size:15px;">Hello ${esc(firstName)},</p>
    <p style="margin:0 0 18px;font-size:15px;">your hotel hold is <strong>confirmed</strong>.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">
      <tr>
        <td style="padding:20px 22px;background:${SKY};border:1.5px solid ${SKY2};border-radius:14px;">
          <p style="margin:0;font-size:10px;letter-spacing:2px;color:${MUTED};">HOTEL HOLD REFERENCE</p>
          <p style="margin:6px 0 14px;font-family:${HEAD_FONT};font-size:26px;font-weight:800;letter-spacing:5px;color:${BLUE_DEEP};">${esc(code)}</p>
          <p style="margin:0;font-size:15px;font-weight:700;color:${INK};">${esc(hotelName)}${starsTxt ? ` <span style="color:${ORANGE};">${starsTxt}</span>` : ""}</p>
          <p style="margin:6px 0 0;font-size:13px;color:${MUTED};">${esc(hotelCity)} &middot; ${esc(checkin)} &rarr; ${esc(checkout)} &middot; ${rooms} room(s)</p>
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">
      <tr>
        <td style="padding:12px 16px;background:${BLUE};border-left:6px solid ${ORANGE};color:#ffffff;font-size:13px;border-radius:10px;">
          Held for <strong>${holdHours} days</strong> &nbsp;&middot;&nbsp; until <strong>${esc(holdUntil)}</strong>
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">
      <tr>
        <td style="padding:16px 18px;background:${SKY};border:1.5px solid ${SKY2};border-radius:14px;font-size:14px;">
          Service fee:
          ${pack ? `<span style="text-decoration:line-through;color:#8b93a1;">&euro;${esc(fullAmount)}</span> <strong>&euro;${esc(amount)}</strong> <span style="color:${MUTED};">(half price &ndash; package with a flight hold)</span>` : `<strong>&euro;${esc(amount)}</strong>`}
          <br>Paid by card &ndash; thank you.
        </td>
      </tr>
    </table>
    <p style="margin:0 0 6px;font-size:13px;color:${MUTED};">
      Verify this hold any time at
      <a href="${esc(verifyUrl)}" style="color:${BLUE_DEEP};font-weight:700;">gralmo.com/verify</a>
      or via <a href="mailto:${esc(helpEmail)}" style="color:${INK};">${esc(helpEmail)}</a>.
    </p>
    <p style="margin:0;font-size:12px;color:#8b93a1;">
      This is a hold reservation only, not a paid booking. The hotel is not paid; the room is held in the guest's name until the hold expiry and released afterwards.
    </p>`);
}


/** Referral e-mail – zákazníkovi postúpenej objednávky (platobný claim link). */
export function referralHtml({ r, name, partner, lines, feeLine, link, helpEmail, rtl = false }) {
  const dir = rtl ? ' dir="rtl" style="text-align:right;"' : "";
  const rows = lines
    .map((l) => `<p style="margin:0 0 6px;font-size:15px;font-weight:700;color:${INK};"${dir}>${esc(l)}</p>`)
    .join("");
  return base(`
    <p style="margin:0 0 16px;font-size:15px;"${dir}>${esc(r.hello)} ${esc(name)},</p>
    <p style="margin:0 0 18px;font-size:15px;"${dir}>${esc(r.intro.replace("{partner}", partner))}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">
      <tr>
        <td style="padding:20px 22px;background:${SKY};border:1.5px solid ${SKY2};border-radius:14px;"${dir}>
          ${rows}
          <p style="margin:12px 0 0;font-size:13px;color:${MUTED};"${dir}>${esc(feeLine)}</p>
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">
      <tr>
        <td align="center" style="padding:14px 16px;background:${BLUE};border-left:6px solid ${ORANGE};border-radius:12px;">
          <a href="${esc(link)}" style="display:inline-block;font-family:${HEAD_FONT};font-size:16px;font-weight:800;color:#ffffff;text-decoration:none;">${esc(r.cta)} &nbsp;&rarr;</a>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 10px;font-size:12px;color:${MUTED};line-height:1.6;"${dir}>${esc(r.small)}</p>
    <p style="margin:0;font-size:12px;color:#8b93a1;"${dir}>${esc(r.optout.replace("{email}", helpEmail))}</p>`);
}

function base(content) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:#f2f6fd;">
  <div style="display:none;max-height:0;overflow:hidden;">HoldFare reservation confirmation</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f6fd;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
        <tr>
          <td style="background:${BLUE};padding:16px 28px;border-bottom:5px solid ${ORANGE};border-radius:14px 14px 0 0;">
            <img src="cid:holdfarelogo" width="132" alt="HoldFare" style="display:block;border:0;">
            <span style="float:right;font-size:10px;letter-spacing:2px;color:#bfdbfe;padding-top:12px;">RESERVATION HOLD</span>
          </td>
        </tr>
        <tr>
          <td style="background:#ffffff;padding:28px;border:1px solid ${SKY2};border-top:none;">${content}</td>
        </tr>
        <tr>
          <td style="background:#10233f;padding:18px 28px;border-radius:0 0 14px 14px;font-size:11px;color:#8ea3c2;line-height:1.6;">
            Pharmavita Bohemia s.r.o. &middot; Vratislavsk&aacute; 396/6, 181 00 Praha - Bohnice, Czech Republic &middot; I&#268;O 23554240<br>
            <a href="https://holdfare.com" style="color:#93c5fd;">holdfare.com</a> &middot; <a href="mailto:help@holdfare.com" style="color:#93c5fd;">help@holdfare.com</a>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
