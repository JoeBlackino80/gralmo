import type { DICTS, Lang } from "../i18n";
type Dict = (typeof DICTS)[Lang];

export const HOLDS: Record<Lang, {
  holdSec: Partial<Dict["holdSec"]>;
  flight: Partial<Dict["flight"]>;
  pr: Partial<Dict["pr"]>;
}> = {
  en: {
    holdSec: { badge: "Approved partners", title: "Reservation or hold", sub: "Reservations create a real order with the carrier. Holds create a GRALMO record for 72, 168 or 504 hours — the offer and price are re-verified at ticketing.", c1t: "72 h", c1fee: "free", c1: "3 days. Shortest hold.", c2t: "168 h", c2fee: "€12", c2: "7 days for visas and confirmations.", c3t: "504 h", c3fee: "€25", c3: "21 days. Longest hold." },
    flight: { holdNote: "Hold this fare for 72 / 168 / 504 hours" },
    pr: { apiText: "The GRALMO air partner API lets approved partners search offers, create reservations and hold for 72, 168 or 504 hours. Every request is authenticated with a partner key." },
  },
  es: {
    holdSec: { badge: "Socios aprobados", title: "Reserva o bloqueo", sub: "Las reservas crean un pedido real con la aerolínea. Los bloqueos crean un registro GRALMO de 72, 168 o 504 horas: la oferta y el precio se reconfirman al emitir.", c1t: "72 h", c1fee: "gratis", c1: "3 días. Bloqueo más corto.", c2t: "168 h", c2fee: "12 €", c2: "7 días para visados y confirmaciones.", c3t: "504 h", c3fee: "25 €", c3: "21 días. Bloqueo más largo." },
    flight: { holdNote: "Bloquee esta tarifa 72 / 168 / 504 horas" },
    pr: { apiText: "La API de socio de GRALMO air permite buscar ofertas, crear reservas y bloquear 72, 168 o 504 horas. Cada petición se autentica con una clave de socio." },
  },
  de: {
    holdSec: { badge: "Freigeschaltete Partner", title: "Reservierung oder Hold", sub: "Reservierungen erzeugen einen echten Auftrag bei der Airline. Holds erzeugen einen GRALMO-Datensatz für 72, 168 oder 504 Stunden — Angebot und Preis werden bei der Ausstellung erneut geprüft.", c1t: "72 Std.", c1fee: "kostenlos", c1: "3 Tage. Kürzester Hold.", c2t: "168 Std.", c2fee: "12 €", c2: "7 Tage für Visa und Bestätigungen.", c3t: "504 Std.", c3fee: "25 €", c3: "21 Tage. Längster Hold." },
    flight: { holdNote: "Diesen Tarif 72 / 168 / 504 Stunden halten" },
    pr: { apiText: "Die Partner-API von GRALMO air erlaubt freigeschalteten Partnern Angebote zu suchen, Reservierungen zu erstellen und 72, 168 oder 504 Stunden zu halten. Jede Anfrage wird mit einem Partner-Schlüssel authentifiziert." },
  },
  pt: {
    holdSec: { badge: "Parceiros aprovados", title: "Reserva ou bloqueio", sub: "As reservas criam um pedido real na companhia. Os bloqueios criam um registo GRALMO de 72, 168 ou 504 horas — oferta e preço são reconfirmados na emissão.", c1t: "72 h", c1fee: "grátis", c1: "3 dias. Bloqueio mais curto.", c2t: "168 h", c2fee: "12 €", c2: "7 dias para vistos e confirmações.", c3t: "504 h", c3fee: "25 €", c3: "21 dias. Bloqueio mais longo." },
    flight: { holdNote: "Bloqueie esta tarifa 72 / 168 / 504 horas" },
    pr: { apiText: "A API de parceiro da GRALMO air permite pesquisar ofertas, criar reservas e bloquear 72, 168 ou 504 horas. Cada pedido é autenticado com uma chave de parceiro." },
  },
  ru: {
    holdSec: { badge: "Одобренные партнёры", title: "Бронирование или холд", sub: "Бронирование создаёт реальный заказ у перевозчика. Холд создаёт запись GRALMO на 72, 168 или 504 часа — предложение и цена перепроверяются при выписке.", c1t: "72 ч", c1fee: "бесплатно", c1: "3 дня. Самый короткий холд.", c2t: "168 ч", c2fee: "12 €", c2: "7 дней на визы и подтверждения.", c3t: "504 ч", c3fee: "25 €", c3: "21 день. Самый долгий холд." },
    flight: { holdNote: "Удерживать тариф 72 / 168 / 504 часа" },
    pr: { apiText: "Партнёрский API GRALMO air позволяет искать предложения, создавать бронирования и удерживать 72, 168 или 504 часа. Каждый запрос аутентифицируется ключом партнёра." },
  },
  zh: {
    holdSec: { badge: "已认证合作伙伴", title: "预订或保留", sub: "预订会在承运人处生成真实订单。保留会在 GRALMO 生成 72、168 或 504 小时的记录——出票时重新核验报价与价格。", c1t: "72 小时", c1fee: "免费", c1: "3 天。最短保留。", c2t: "168 小时", c2fee: "€12", c2: "7 天，用于签证与确认。", c3t: "504 小时", c3fee: "€25", c3: "21 天。最长保留。" },
    flight: { holdNote: "将此票价保留 72 / 168 / 504 小时" },
    pr: { apiText: "GRALMO air 合作伙伴 API 允许查询报价、创建预订并保留 72、168 或 504 小时。每个请求均以合作伙伴密钥验证。" },
  },
  ar: {
    holdSec: { badge: "شركاء معتمدون", title: "حجز أو تعليق", sub: "الحجز ينشئ طلباً حقيقياً لدى الناقل. التعليق ينشئ سجلاً في GRALMO لمدة 72 أو 168 أو 504 ساعة — ويُعاد التحقق من العرض والسعر عند الإصدار.", c1t: "72 ساعة", c1fee: "مجاناً", c1: "3 أيام. أقصر تعليق.", c2t: "168 ساعة", c2fee: "12 €", c2: "7 أيام للتأشيرات والتأكيدات.", c3t: "504 ساعة", c3fee: "25 €", c3: "21 يوماً. أطول تعليق." },
    flight: { holdNote: "علّق هذا السعر لمدة 72 / 168 / 504 ساعة" },
    pr: { apiText: "تتيح واجهة الشركاء في GRALMO air البحث عن العروض وإنشاء الحجوزات والتعليق 72 أو 168 أو 504 ساعة. كل طلب مصادَق بمفتاح شريك." },
  },
};
