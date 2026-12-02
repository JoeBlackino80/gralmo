import type { Lang } from "@/i18n";

export interface HoldDict {
  title: string;
  reservation: string;
  reservationNote: string;
  free: string;
  hours: string;
  days: string;
  disclaimer: string;
  expiredOffer: string;
  internalTag: string;
  internalNote: string;
}

const en: HoldDict = { title: "Reservation or hold", reservation: "Reservation", reservationNote: "Order at the carrier · real PNR", free: "no fee", hours: "h", days: "days", disclaimer: "Internal hold. No seat is held at the carrier — we re-verify the offer and price at ticketing.", expiredOffer: "The offer expired meanwhile. Please search again.", internalTag: "Internal hold", internalNote: "No seat held at the carrier" };
const es: HoldDict = { title: "Reserva o bloqueo", reservation: "Reserva", reservationNote: "Pedido a la aerolínea · PNR real", free: "sin cargo", hours: "h", days: "días", disclaimer: "Bloqueo interno. No se bloquea asiento en la aerolínea: verificamos la oferta y el precio al emitir.", expiredOffer: "La oferta caducó. Vuelve a buscar.", internalTag: "Bloqueo interno", internalNote: "Sin asiento bloqueado en la aerolínea" };
const de: HoldDict = { title: "Reservierung oder Option", reservation: "Reservierung", reservationNote: "Bestellung bei der Airline · echte PNR", free: "kostenlos", hours: "Std.", days: "Tage", disclaimer: "Interne Option. Kein Sitz bei der Airline reserviert — Angebot und Preis prüfen wir bei der Ausstellung erneut.", expiredOffer: "Das Angebot ist abgelaufen. Bitte neu suchen.", internalTag: "Interne Option", internalNote: "Kein Sitz bei der Airline reserviert" };
const pt: HoldDict = { title: "Reserva ou bloqueio", reservation: "Reserva", reservationNote: "Pedido à companhia · PNR real", free: "sem custo", hours: "h", days: "dias", disclaimer: "Bloqueio interno. Nenhum lugar é bloqueado na companhia — oferta e preço são reconfirmados na emissão.", expiredOffer: "A oferta expirou. Pesquise novamente.", internalTag: "Bloqueio interno", internalNote: "Nenhum lugar bloqueado na companhia" };
const ru: HoldDict = { title: "Бронирование или удержание", reservation: "Бронирование", reservationNote: "Заказ у перевозчика · реальный PNR", free: "без сбора", hours: "ч", days: "дн.", disclaimer: "Внутреннее удержание. Место у перевозчика не удерживается — предложение и цену проверяем при выписке.", expiredOffer: "Предложение истекло. Повторите поиск.", internalTag: "Внутреннее удержание", internalNote: "Место у перевозчика не удержано" };
const zh: HoldDict = { title: "预订或保留", reservation: "预订", reservationNote: "向承运人下单 · 真实 PNR", free: "免费", hours: "小时", days: "天", disclaimer: "内部保留。承运人处不占座——出票时重新核验报价与价格。", expiredOffer: "报价已失效，请重新搜索。", internalTag: "内部保留", internalNote: "承运人处未占座" };
const ar: HoldDict = { title: "حجز أو تعليق", reservation: "حجز", reservationNote: "طلب لدى الناقل · PNR حقيقي", free: "بدون رسم", hours: "س", days: "يوم", disclaimer: "تعليق داخلي. لا يُحجز مقعد لدى الناقل — نعيد التحقق من العرض والسعر عند الإصدار.", expiredOffer: "انتهى العرض. أعد البحث.", internalTag: "تعليق داخلي", internalNote: "لا مقعد محجوز لدى الناقل" };

export const HOLD: Record<Lang, HoldDict> = { en, es, de, pt, ru, zh, ar };
