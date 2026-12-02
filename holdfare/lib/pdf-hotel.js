// ─── holdfare.com – hotelový PDF s QR kódom a mapou (airmail light v5) ──────
// Svetlá letecká téma zhodná s letenkovým itinerárom: modrá hlavička,
// oranžové akcenty, zaoblené kartičky, blok hotela s mapou a kontaktmi.
// Spoločné bloky (hlavička, verify karta, upozornenie, pätička) z pdf.js –
// jeden vizuálny jazyk a jedna právna identita pre oba doklady.

import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import {
  systemHeader,
  verifyCard,
  holdNotice,
  documentFooter,
} from "./pdf.js";
import { buildVerificationUrl } from "./verification-link.js";

const BLUE_DEEP = "#1d4ed8";
const SKY = "#eff6ff";
const SKY2 = "#dbeafe";
const INK = "#0f172a";
const MUTED = "#5b6472";
const LINE = "#e6eaf2";
const GREEN = "#15803d";

function fmtDate(iso) {
  try {
    return new Date(iso.length === 10 ? iso + "T00:00:00Z" : iso)
      .toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
  } catch { return iso; }
}

// Dátum vystavenia = holdUntil − dĺžka holdu (v dňoch); createdAt ak je k dispozícii.
function hotelIssuedDate(stay) {
  const created = Number(stay.createdAt);
  if (Number.isFinite(created) && created > 0) {
    return new Date(created).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
  }
  const until = Date.parse(String(stay.holdUntil ?? ""));
  const days = Number(stay.holdHours);
  if (!Number.isFinite(until) || !Number.isFinite(days)) return "";
  return new Date(until - days * 24 * 3600_000)
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

export function hotelVerificationLastName(stay) {
  return String(stay.verifyLastName ?? "").trim() || String(stay.guest).trim().split(/\s+/).pop() || "";
}

/**
 * stay: { code, hotelName, stars, address, phone, website?, mapPng? (Buffer),
 *         city, checkin, checkout, nights, rooms, guests, rate?, total?,
 *         guest, verifyLastName?, holdHours, holdUntil, fee?, createdAt? }
 * Vráti Buffer PDF (A4).
 */
export async function hotelPdf(stay) {
  const lastName = hotelVerificationLastName(stay);
  const qrText = buildVerificationUrl(stay.code, lastName);
  const qrPng = await QRCode.toBuffer(qrText, { width: 240, margin: 1 });
  const website = (stay.website ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 0 });
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const W = doc.page.width;
    const M = 50;

    // ─── hlavička ─────────────────────────────────────────────────────────
    systemHeader(doc, "HOTEL RESERVATION HOLD", "Confirmed hotel hold · verifiable booking reference", "GRALMO hotels");

    // ─── referencia / stav karta ──────────────────────────────────────────
    doc.roundedRect(M, 130, W - 2 * M, 84, 14).fill(SKY);
    doc.roundedRect(M, 130, W - 2 * M, 84, 14).lineWidth(1.5).stroke(SKY2);
    doc.fillColor(MUTED).font("Helvetica").fontSize(8)
      .text("BOOKING REFERENCE", M + 24, 146);
    doc.fillColor(BLUE_DEEP).font("Helvetica-Bold").fontSize(26)
      .text(stay.code, M + 24, 162, { characterSpacing: 4 });
    const issued = hotelIssuedDate(stay);
    if (issued) {
      doc.fillColor(MUTED).font("Helvetica").fontSize(8)
        .text(`ISSUED ${issued}`, M + 24, 198);
    }
    const rx = W - M - 190;
    doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("STATUS", rx, 146);
    doc.fillColor(GREEN).font("Helvetica-Bold").fontSize(11).text("CONFIRMED", rx, 160);
    doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("HELD FOR", rx, 180);
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(10).text(`${stay.holdHours} days`, rx, 192);
    doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("VALID UNTIL", rx + 95, 180);
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(10).text(String(stay.holdUntil).slice(0, 10), rx + 95, 192);
    doc.roundedRect(W - M - 96, 140, 76, 24, 12).fill("#f97316");
    doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(9)
      .text("ACTIVE HOLD", W - M - 96, 147, { width: 76, align: "center" });

    // ─── hotel ────────────────────────────────────────────────────────────
    const MAPW = stay.mapPng ? 200 : 0;
    const lw = W - 2 * M - MAPW - 18;
    let y = 228;
    doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("PROPERTY", M, y);
    doc.font("Helvetica-Bold").fontSize(20);
    const nameH = doc.heightOfString(stay.hotelName, { width: lw });
    doc.fillColor(INK).text(stay.hotelName, M, y + 10, { width: lw });
    doc.fillColor(BLUE_DEEP).font("Helvetica-Bold").fontSize(10)
      .text(`${stay.stars}-star hotel  ·  ${stay.city}`, M, y + 10 + nameH + 6);

    if (stay.mapPng) {
      doc.roundedRect(W - M - MAPW, y - 4, MAPW, MAPW * 0.64 + 8, 10).lineWidth(1).stroke(LINE);
      doc.image(stay.mapPng, W - M - MAPW + 4, y, { width: MAPW - 8 });
    }

    y = y + 10 + nameH + 6 + 18;
    doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("ADDRESS", M, y);
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(11)
      .text(stay.address, M, y + 12, { width: lw });
    const addrH = doc.heightOfString(stay.address, { width: lw, fontSize: 11, font: "Helvetica-Bold" });
    let ty = y + 12 + addrH + 6;
    doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("PHONE", M, ty);
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(11)
      .text(stay.phone || (website ? website : "available on request"), M, ty + 12, { width: lw });
    ty += 30;
    if (website) {
      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("WEBSITE", M, ty);
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(10)
        .text(website, M, ty + 12, { width: lw });
      ty += 28;
    }
    // mapa je vpravo vysoká ~MAPW*0.64+8 – deliaca čiara nesmie cez ňu ísť
    const mapBottom = stay.mapPng ? 224 + MAPW * 0.64 + 16 : 0;
    y = Math.max(y + 62, ty + 6, mapBottom);
    doc.moveTo(M, y).lineTo(W - M, y).lineWidth(0.75).stroke(LINE);
    y += 10;

    // ─── stay grid ────────────────────────────────────────────────────────
    doc.roundedRect(M, y, W - 2 * M, 92, 12).fill(SKY);
    const cw1 = (W - 2 * M) / 3;
    const cols1 = [
      ["CHECK-IN", fmtDate(stay.checkin)],
      ["CHECK-OUT", fmtDate(stay.checkout)],
      ["NIGHTS", String(stay.nights)],
    ];
    cols1.forEach(([label, val], i) => {
      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text(label, M + 20 + i * cw1, y + 14);
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(12).text(val, M + 20 + i * cw1, y + 29);
    });
    doc.moveTo(M + 20, y + 50).lineTo(W - M - 20, y + 50).lineWidth(0.75).stroke(SKY2);
    const cols2 = [
      ["ROOMS", String(stay.rooms)],
      ["GUESTS", String(stay.guests)],
      ["LEAD GUEST", stay.guest],
    ];
    cols2.forEach(([label, val], i) => {
      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text(label, M + 20 + i * cw1, y + 60);
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(11).text(val, M + 20 + i * cw1, y + 74);
    });
    y += 100;

    // ─── cena ─────────────────────────────────────────────────────────────
    doc.roundedRect(M, y, W - 2 * M, 54, 12).lineWidth(1).stroke(LINE);
    doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("RATE PER NIGHT", M + 20, y + 10);
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(12)
      .text(stay.rate != null ? `€${Number(stay.rate).toFixed(2)}` : "—", M + 20, y + 25);
    doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("STAY TOTAL", M + 170, y + 10);
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(12)
      .text(stay.total != null ? `€${Number(stay.total).toFixed(2)}` : "—", M + 170, y + 25);
    doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("PAYMENT", W - M - 170, y + 10, { width: 150, align: "right" });
    if (stay.fee != null) {
      doc.fillColor(GREEN).font("Helvetica-Bold").fontSize(9.5)
        .text("reservation fee paid", W - M - 170, y + 23, { width: 150, align: "right" });
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(9.5)
        .text("room payable at hotel", W - M - 170, y + 35, { width: 150, align: "right" });
    } else {
      doc.fillColor(INK).font("Helvetica-Bold").fontSize(11)
        .text("payable at hotel", W - M - 170, y + 25, { width: 150, align: "right" });
    }
    y += 64;

    // ─── QR + verify ──────────────────────────────────────────────────────
    y = verifyCard(doc, y, qrPng, stay.code, lastName, "guest");

    // ─── upozornenie – nesmie ísť cez pätičku ────────────────────────────
    if (y + 64 > 786) { doc.addPage(); y = 56; }
    holdNotice(doc, y, "RESERVATION HOLD – ACCOMMODATION NOT PREPAID",
      "This document confirms an active GRALMO hotels reservation hold. The stay has not been prepaid and the reservation is not valid for check-in.");

    // ─── pätička ──────────────────────────────────────────────────────────
    documentFooter(doc, "GRALMO hotels");

    doc.end();
  });
}
