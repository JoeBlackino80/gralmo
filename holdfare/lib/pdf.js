// ─── holdfare.com – PDF itinerár s QR kódom (airmail light v5) ─────────────
// Svetlá letecká téma: biely papier, modrá hlavička, oranžové akcenty,
// zaoblené kartičky. Čistý JS (pdfkit + qrcode).
// Jeden dokument = jeden príbeh: HoldFare doklad vystavuje (Pharmavita
// Bohemia s.r.o.), rezerváciu drží systém GRALMO air (overiteľné na
// gralmo.com/verify). Dátum vystavenia je vždy viditeľný v PNR kartičke.

import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { buildVerificationUrl } from "./verification-link.js";
import { gralmoFlightNumber } from "./gralmo-flight-number.js";

export function qrPayload(reservation) {
  return reservation.verifyUrl || buildVerificationUrl(
    reservation.pnr,
    reservation.lastName || String(reservation.name ?? "").split(" ").pop()
  );
}

const BLUE = "#2563eb";
const BLUE_DEEP = "#1d4ed8";
const SKY = "#eff6ff";
const SKY2 = "#dbeafe";
const ORANGE = "#f97316";
const INK = "#0f172a";
const MUTED = "#5b6472";
const LINE = "#e6eaf2";
const GREEN = "#15803d";

// ─── logo HoldFare (vektor, rovnaké ako logo.svg webu) ──────────────────────
// bx,by = ľavý horný roh odznaku; s = veľkosť odznaku v bodoch.
export function drawLogo(doc, bx, by, s, ink = INK) {
  const k = s / 48;
  const g = doc.linearGradient(bx, by, bx + s, by + s);
  g.stop(0, "#1d4ed8").stop(1, "#2563eb");
  doc.roundedRect(bx, by, s, s, 13 * k).fill(g);
  doc.save();
  doc.moveTo(bx + 8 * k, by + 32 * k);
  doc.bezierCurveTo(bx + 6 * k, by + 14 * k, bx + 34 * k, by + 6 * k, bx + 40 * k, by + 24 * k);
  doc.lineWidth(2.6 * k).lineCap("round");
  doc.dash(1 * k, { space: 6 * k });
  doc.stroke(ORANGE);
  doc.restore();
  doc.undash();
  doc.path(
    `M ${bx + 14.5 * k} ${by + 33.5 * k} L ${bx + 38 * k} ${by + 20.5 * k} ` +
    `L ${bx + 26.5 * k} ${by + 37 * k} L ${bx + 23.8 * k} ${by + 30.6 * k} Z`
  ).fill("#ffffff");
  doc.path(
    `M ${bx + 38 * k} ${by + 20.5 * k} L ${bx + 26.5 * k} ${by + 37 * k} ` +
    `L ${bx + 27.9 * k} ${by + 29.4 * k} Z`
  ).fill("#dbeafe");
  const wx = bx + s + 14 * k;
  doc.fillColor(ink).font("Helvetica-Bold").fontSize(s * 0.62)
    .text("Hold", wx, by + s * 0.30, { continued: true, lineBreak: false });
  doc.fillColor(ORANGE)
    .text("Fare", { lineBreak: false });
  return wx;
}

function fmtDate(iso) {
  try {
    return new Date(iso.length === 10 ? iso + "T00:00:00Z" : iso)
      .toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
  } catch { return iso; }
}

function fmtIssued(ms) {
  const t = Number(ms);
  if (!Number.isFinite(t) || t <= 0) return "";
  return new Date(t).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

// Dátum vystavenia: preferuje createdAt; inak holdUntil − holdHours (hodiny).
export function flightIssuedDate(leg, reservation) {
  if (Number.isFinite(Number(leg.createdAt)) && Number(leg.createdAt) > 0) return fmtIssued(leg.createdAt);
  const until = Date.parse(String(leg.holdUntil ?? reservation.holdUntil ?? ""));
  const hours = Number(leg.holdHours ?? reservation.holdHours);
  if (Number.isFinite(until) && Number.isFinite(hours)) return fmtIssued(until - hours * 3600_000);
  return "";
}

// ─── spoločné bloky (hlavička, verify karta, upozornenie, pätička) ──────────
export function systemHeader(doc, docTitle, subtitle, systemName) {
  const W = doc.page.width;
  const M = 50;
  doc.rect(0, 0, W, 110).fill(BLUE);
  doc.rect(0, 110, W, 5).fill(ORANGE);
  drawLogo(doc, M, 27, 44, "#ffffff");
  doc.fillColor("#bfdbfe").font("Helvetica").fontSize(9)
    .text(docTitle.split("").join(" "), M, 84);
  doc.fillColor("#dbeafe").font("Helvetica").fontSize(9)
    .text(subtitle, M, 98);
  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(11)
    .text(systemName, W - M - 130, 40, { width: 130, align: "right" });
}

export function verifyCard(doc, y, qrPng, refLabel, leadLast, guestWord = "passenger") {
  const W = doc.page.width;
  const M = 50;
  const H = 128;
  doc.roundedRect(M, y, W - 2 * M, H, 12).fill(SKY);
  doc.roundedRect(M, y, W - 2 * M, H, 12).lineWidth(1.5).stroke(SKY2);
  doc.image(qrPng, M + 16, y + 16, { width: 96 });
  const tx = M + 132;
  const tw = W - M - tx - 16;
  doc.fillColor(INK).font("Helvetica-Bold").fontSize(10).text("VERIFY THIS RESERVATION", tx, y + 16);
  doc.fillColor(MUTED).font("Helvetica").fontSize(9)
    .text(
      `Booking reference ${refLabel} is verifiable at any time – enter the reference and the lead ${guestWord}'s last name (${leadLast}). Consulates and border authorities can also verify it by e-mail via help@holdfare.com.`,
      tx, y + 33, { width: tw, lineGap: 3 }
    );
  doc.fillColor(BLUE_DEEP).font("Helvetica-Bold").fontSize(11)
    .text("gralmo.com/verify", tx, y + H - 22);
  return y + H + 16;
}

export function holdNotice(doc, y, title, body) {
  const W = doc.page.width;
  const M = 50;
  doc.roundedRect(M, y, W - 2 * M, 64, 12).fill("#fff7ed");
  doc.roundedRect(M, y, W - 2 * M, 64, 12).lineWidth(1).stroke("#fed7aa");
  doc.rect(M + 4, y + 11, 4, 42).fill(ORANGE);
  doc.fillColor("#9a3412").font("Helvetica-Bold").fontSize(9.5).text(title, M + 20, y + 12);
  doc.fillColor("#7c2d12").font("Helvetica").fontSize(9)
    .text(body, M + 20, y + 27, { width: W - 2 * M - 40, lineGap: 3 });
}

export function documentFooter(doc, systemName) {
  const W = doc.page.width;
  const M = 50;
  doc.rect(0, 792, W, 50).fill("#10233f");
  doc.fillColor("#8ea3c2").fontSize(7.5).font("Helvetica")
    .text("Issued by HoldFare · Pharmavita Bohemia s.r.o. · Vratislavská 396/6, 181 00 Praha, Czech Republic · Company ID 23554240 · VAT CZ23554240", M, 802, { width: W - 2 * M })
    .text(`Reservation held by ${systemName} (gralmo.com) · help@holdfare.com · generated ${new Date().toISOString().slice(0, 10)}`, M, 818, { width: W - 2 * M });
}

/**
 * reservation: { pnr, from, to, fromCity, toCity, flightNo, date, time?,
 *                 duration?, name (môže byť "A / B"), holdHours, holdUntil, total,
 *                 createdAt?,
 *                 return?: { pnr, from, to, fromCity, toCity, flightNo, date, time?,
 *                 duration?, airline?, aircraft?, stops?, via?, createdAt? } }
 * Spiatočná rezervácia = druhá strana PDF. Vráti Buffer PDF (A4).
 */
export async function itineraryPdf(reservation) {
  const paxList = String(reservation.name).split("/").map((s) => s.trim()).filter(Boolean);
  const leadLast = paxList[0]?.split(" ").pop() ?? "";
  const legs = [{ ...reservation, tag: "OUTBOUND", pnr: reservation.pnr }];
  if (reservation.return && reservation.return.flightNo) {
    legs.push({ ...reservation.return, tag: "RETURN", pnr: reservation.return.pnr ?? reservation.pnr });
  }
  const qrPngs = await Promise.all(legs.map((leg) => {
    const qrText = qrPayload({ ...leg, lastName: leg.lastName || leadLast });
    leg.verifyUrl = qrText;
    return QRCode.toBuffer(qrText, { width: 240, margin: 1 });
  }));

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 0 });
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const W = doc.page.width;
    const M = 50;

    function pnrCard(leg, otherPnr, otherTag) {
      const legHoldHours = leg.holdHours ?? reservation.holdHours;
      const legHoldUntil = leg.holdUntil ?? reservation.holdUntil;
      doc.roundedRect(M, 140, W - 2 * M, 92, 14).fill(SKY);
      doc.roundedRect(M, 140, W - 2 * M, 92, 14).lineWidth(1.5).stroke(SKY2);
      doc.fillColor(MUTED).font("Helvetica").fontSize(8)
        .text(`BOOKING REFERENCE (PNR) – ${leg.tag}`, M + 24, 156);
      doc.fillColor(BLUE_DEEP).font("Helvetica-Bold").fontSize(26)
        .text(leg.pnr, M + 24, 172, { characterSpacing: 4 });
      const issued = flightIssuedDate(leg, reservation);
      const subLines = [];
      if (otherPnr) subLines.push(`${otherTag} PNR: ${otherPnr}`);
      if (issued) subLines.push(`ISSUED ${issued}`);
      doc.fillColor(MUTED).font("Helvetica").fontSize(8)
        .text(subLines.join("   ·   "), M + 24, 208);
      const rx = W - M - 190;
      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("STATUS", rx, 156);
      doc.fillColor(GREEN).font("Helvetica-Bold").fontSize(11).text("CONFIRMED", rx, 170);
      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("HELD FOR", rx, 190);
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(10).text(`${legHoldHours} hours`, rx, 202);
      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("VALID UNTIL", rx + 95, 190);
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(10).text(String(legHoldUntil).slice(0, 10), rx + 95, 202);
      doc.roundedRect(W - M - 96, 150, 76, 24, 12).fill(ORANGE);
      doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(9)
        .text("ACTIVE HOLD", W - M - 96, 157, { width: 76, align: "center" });
    }

    function drawLeg(leg) {
      let y = 268;
      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("FROM", M, y);
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(46).text(leg.from, M, y + 14);
      doc.fillColor(MUTED).font("Helvetica").fontSize(12).text(leg.fromCity, M, y + 62);

      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("TO", W - M - 150, y, { width: 150, align: "right" });
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(46)
        .text(leg.to, W - M - 150, y + 14, { width: 150, align: "right" });
      doc.fillColor(MUTED).font("Helvetica").fontSize(12)
        .text(leg.toCity, W - M - 150, y + 62, { width: 150, align: "right" });

      const cy = y + 40;
      doc.moveTo(M + 140, cy).lineTo(W - M - 150, cy).lineWidth(2.5).stroke(ORANGE);
      doc.moveTo(W - M - 162, cy - 7).lineTo(W - M - 146, cy).lineTo(W - M - 162, cy + 7)
        .lineWidth(2.5).stroke(ORANGE);
      doc.circle(M + 140, cy, 3.5).fill(ORANGE);
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(11)
        .text(fmtDate(leg.date), M + 150, cy - 26, { width: W - 2 * M - 300, align: "center" });
      doc.fillColor(MUTED).font("Helvetica").fontSize(9)
        .text(
          leg.stops
            ? `1 stop via ${leg.via || "—"}`
            : "direct",
          M + 150, cy + 10, { width: W - 2 * M - 300, align: "center" }
        );

      y = cy + 52;
      doc.moveTo(M, y).lineTo(W - M, y).lineWidth(0.75).stroke(LINE);
      y += 14;

      const customerFlightNo = gralmoFlightNumber(leg.pnr, leg.createdAt);
      const cols = [
        ["FLIGHT", customerFlightNo],
        ["DEPARTS", leg.time ?? "—"],
        ["DURATION", leg.duration ?? "—"],
        ["AIRCRAFT", leg.aircraft ?? "—"],
        ["FARE", "Light"],
      ];
      const cw = (W - 2 * M) / cols.length;
      cols.forEach(([label, val], i) => {
        doc.fillColor(MUTED).font("Helvetica").fontSize(8).text(label, M + i * cw, y);
        let fs = 11;
        doc.font("Helvetica-Bold").fontSize(fs);
        while (fs > 8 && doc.widthOfString(String(val)) > cw - 8) { fs -= 0.5; doc.fontSize(fs); }
        doc.fillColor(INK).text(String(val), M + i * cw, y + 14, { lineBreak: false });
      });
      doc.fillColor(MUTED).font("Helvetica").fontSize(7.5)
        .text("GRALMO Air", M, y + 28, { width: cw * 2 - 10, lineBreak: false });
      return y + 46;
    }

    function passengersBox(y) {
      doc.roundedRect(M, y, W - 2 * M, 36 + paxList.length * 20, 12).fill(SKY);
      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("PASSENGERS", M + 20, y + 12);
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(12).text(paxList.join("   ·   "), M + 20, y + 27);
      return y + 36 + paxList.length * 20 + 22;
    }

    // ─── strana 1: outbound (+ všetko spoločné) ───────────────────────────
    systemHeader(doc, "FLIGHT RESERVATION HOLD", "Confirmed reservation · verifiable booking reference", "GRALMO air");
    pnrCard(legs[0], legs[1]?.pnr, legs[1]?.tag);
    let y = drawLeg(legs[0]);
    y = passengersBox(y);
    y = verifyCard(doc, y, qrPngs[0], legs[0].pnr, leadLast);
    holdNotice(doc, y, "RESERVATION HOLD – NO TICKET ISSUED",
      "This document confirms an active GRALMO Air reservation hold. A ticket has not been issued and the reservation is not valid for check-in or boarding.");
    documentFooter(doc, "GRALMO air");

    // ─── strana 2: návratový let ──────────────────────────────────────────
    if (legs[1]) {
      doc.addPage();
      systemHeader(doc, "FLIGHT RESERVATION HOLD", "Confirmed reservation · verifiable booking reference", "GRALMO air");
      pnrCard(legs[1], legs[0].pnr, legs[0].tag);
      y = drawLeg(legs[1]);
      doc.fillColor(MUTED).font("Helvetica").fontSize(10)
        .text(`Same passengers as on the outbound reservation (${paxList.join(", ")}). This return hold is valid for ${legs[1].holdHours ?? reservation.holdHours} hours, until ${String(legs[1].holdUntil ?? reservation.holdUntil).slice(0, 10)}.`, M, y + 10, { width: W - 2 * M, lineGap: 3 });
      y = verifyCard(doc, y + 58, qrPngs[1], legs[1].pnr, leadLast);
      holdNotice(doc, y, "RESERVATION HOLD – NO TICKET ISSUED",
        "This document confirms an active GRALMO Air reservation hold. A ticket has not been issued and the reservation is not valid for check-in or boarding.");
      documentFooter(doc, "GRALMO air");
    }

    doc.end();
  });
}
