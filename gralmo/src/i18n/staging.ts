import type { DICTS, Lang } from "../i18n";
import { HOLDS } from "./staging-holds";

type Dict = (typeof DICTS)[Lang];
type Overrides = {
  hero: Partial<Dict["hero"]>;
  dest: Partial<Dict["dest"]>;
  why: Partial<Dict["why"]>;
  stats: Partial<Dict["stats"]>;
  cta: Partial<Dict["cta"]>;
  footer: Partial<Dict["footer"]>;
  mg: Partial<Dict["mg"]>;
  x: Partial<Dict["x"]>;
  holdSec?: Partial<Dict["holdSec"]>;
  flight?: Partial<Dict["flight"]>;
  pr?: Partial<Dict["pr"]>;
};

const overrides: Record<Lang, Overrides> = {
  en: {
    hero: {
      badge: "Approved partners · 72–504 h holds",
      t1: "Hold a seat.",
      t2: "Up to 21 days.",
      sub: "Approved partners sell real carrier inventory under one brand. Reservations, holds and every PNR stay with GRALMO air.",
    },
    dest: { badge: "Global search", text: "Explore current airline offers from Abu Dhabi and other airports worldwide." },
    why: {
      f1t: "Real offer details",
      f1: "Operating carrier, flight number, schedule, aircraft and price come from the current provider response.",
      f3: "Prices use the currency and total supplied for the selected offer — no invented fare bundles.",
    },
    stats: { base: "planned home base" },
    cta: { text: "Enter your GRALMO order reference and a passenger's last name to verify your itinerary." },
    footer: {
      tag: "GRALMO air is a sales brand, not an airline. Flights are operated by partner carriers named on every offer.",
      operator: "Sales brand of Ardelis Consulting Limited (Seychelles) · Company no. 117245 · no AOC",
      b2: "Reservation verification",
    },
    mg: { sub: "Enter your GRALMO order reference and a passenger's last name to verify your itinerary.", ph: "GRLABCDE" },
    x: { stSub: "Search current airline schedules. Delays, gates and boarding status are not inferred." },
  },
  es: {
    hero: {
      badge: "Socios aprobados · bloqueos 72–504 h",
      t1: "Retén un asiento.",
      t2: "Hasta 21 días.",
      sub: "Los socios aprobados venden inventario real de aerolíneas bajo una marca. Reservas, bloqueos y cada PNR quedan en GRALMO air.",
    },
    dest: { badge: "Búsqueda global", text: "Explore ofertas actuales de aerolíneas desde Abu Dabi y otros aeropuertos del mundo." },
    why: {
      f1t: "Datos reales de la oferta",
      f1: "El operador, número de vuelo, horario, avión y precio proceden de la respuesta actual del proveedor.",
      f3: "Los precios usan la moneda y el total de la oferta seleccionada, sin paquetes tarifarios inventados.",
    },
    stats: { base: "base prevista" },
    cta: { text: "Introduzca su referencia de pedido GRALMO y el apellido de un pasajero para verificar su itinerario." },
    footer: {
      tag: "GRALMO air es una marca de viajes registrada en Dubái con una base prevista en Abu Dabi. Busque ofertas actuales y verifique reservas en línea.",
      b2: "Verificación de reservas",
    },
    mg: { sub: "Introduzca su referencia de pedido GRALMO y el apellido de un pasajero para verificar su itinerario.", ph: "GRLABCDE" },
    x: { stSub: "Consulte horarios actuales de aerolíneas. No se deducen retrasos, puertas ni estados de embarque." },
  },
  de: {
    hero: {
      badge: "Freigeschaltete Partner · Holds 72–504 Std.",
      t1: "Sitzplatz halten.",
      t2: "Bis zu 21 Tage.",
      sub: "Freigeschaltete Partner verkaufen echte Airline-Kapazität unter einer Marke. Reservierungen, Holds und jede PNR bleiben bei GRALMO air."
    },
    dest: { badge: "Globale Suche", text: "Entdecken Sie aktuelle Airline-Angebote ab Abu Dhabi und anderen Flughäfen weltweit." },
    why: {
      f1t: "Echte Angebotsdaten",
      f1: "Betreibende Airline, Flugnummer, Flugplan, Flugzeug und Preis stammen aus der aktuellen Anbieterantwort.",
      f3: "Preise verwenden Währung und Gesamtbetrag des gewählten Angebots — keine erfundenen Tarifpakete.",
    },
    stats: { base: "geplante Heimatbasis" },
    cta: { text: "Geben Sie Ihre GRALMO-Auftragsreferenz und den Nachnamen eines Passagiers ein, um Ihre Reiseroute zu prüfen." },
    footer: {
      tag: "GRALMO air ist eine Verkaufsmarke, keine Airline. Flüge werden von Partner-Airlines durchgeführt, die bei jedem Angebot genannt werden.",
      operator: "Verkaufsmarke der Ardelis Consulting Limited (Seychellen) · Registernummer 117245 · kein AOC",
      b2: "Reservierungsprüfung",
    },
    mg: { sub: "Geben Sie Ihre GRALMO-Auftragsreferenz und den Nachnamen eines Passagiers ein, um Ihre Reiseroute zu prüfen.", ph: "GRLABCDE" },
    x: { stSub: "Suchen Sie aktuelle Airline-Flugpläne. Verspätungen, Gates und Boarding-Status werden nicht geschätzt." },
  },
  pt: {
    hero: {
      badge: "Parceiros aprovados · bloqueios 72–504 h",
      t1: "Retenha um lugar.",
      t2: "Até 21 dias.",
      sub: "Parceiros aprovados vendem inventário real das companhias sob uma marca. Reservas, bloqueios e cada PNR ficam na GRALMO air.",
    },
    dest: { badge: "Pesquisa global", text: "Explore ofertas atuais das companhias aéreas a partir de Abu Dhabi e de outros aeroportos do mundo." },
    why: {
      f1t: "Dados reais da oferta",
      f1: "Operador, número do voo, horário, aeronave e preço provêm da resposta atual do fornecedor.",
      f3: "Os preços usam a moeda e o total da oferta selecionada — sem pacotes tarifários inventados.",
    },
    stats: { base: "base prevista" },
    cta: { text: "Introduza a sua referência de pedido GRALMO e o apelido de um passageiro para verificar o itinerário." },
    footer: {
      tag: "A GRALMO air é uma marca de viagens registada no Dubai com uma base prevista em Abu Dhabi. Pesquise ofertas atuais e verifique reservas online.",
      b2: "Verificação de reservas",
    },
    mg: { sub: "Introduza a sua referência de pedido GRALMO e o apelido de um passageiro para verificar o itinerário.", ph: "GRLABCDE" },
    x: { stSub: "Pesquise horários atuais das companhias aéreas. Atrasos, portas e estado de embarque não são deduzidos." },
  },
  ru: {
    hero: {
      badge: "Одобренные партнёры · холды 72–504 ч",
      t1: "Удержите место.",
      t2: "До 21 дня.",
      sub: "Одобренные партнёры продают реальную ёмкость перевозчиков под одной маркой. Бронирования, холды и каждый PNR остаются в GRALMO air.",
    },
    dest: { badge: "Глобальный поиск", text: "Изучайте актуальные предложения авиакомпаний из Абу-Даби и других аэропортов мира." },
    why: {
      f1t: "Реальные данные предложения",
      f1: "Оператор, номер рейса, расписание, самолёт и цена получены из текущего ответа поставщика.",
      f3: "Цены используют валюту и итоговую сумму выбранного предложения — без выдуманных тарифных пакетов.",
    },
    stats: { base: "планируемая база" },
    cta: { text: "Введите ссылку заказа GRALMO и фамилию пассажира, чтобы проверить маршрут." },
    footer: {
      tag: "GRALMO air — зарегистрированный в Дубае туристический бренд с планируемой базой в Абу-Даби. Ищите актуальные предложения и проверяйте бронирования онлайн.",
      b2: "Проверка бронирования",
    },
    mg: { sub: "Введите ссылку заказа GRALMO и фамилию пассажира, чтобы проверить маршрут.", ph: "GRLABCDE" },
    x: { stSub: "Поиск актуальных расписаний авиакомпаний. Задержки, выходы и статус посадки не предполагаются." },
  },
  zh: {
    hero: {
      badge: "已认证合作伙伴 · 保留 72–504 小时",
      t1: "保留座位。",
      t2: "最长 21 天。",
      sub: "已认证合作伙伴以同一品牌销售真实的承运人舱位。预订、保留与每个 PNR 都留在 GRALMO air。",
    },
    dest: { badge: "全球搜索", text: "探索从阿布扎比及全球其他机场出发的航空公司当前报价。" },
    why: {
      f1t: "真实报价详情",
      f1: "承运人、航班号、时刻、机型和价格均来自供应商当前响应。",
      f3: "价格采用所选报价的币种和总额，不虚构票价套餐。",
    },
    stats: { base: "计划主基地" },
    cta: { text: "输入 GRALMO 订单编号和乘客姓氏，以验证您的行程。" },
    footer: {
      tag: "GRALMO air 是注册于迪拜的旅行品牌，计划以阿布扎比为基地。搜索当前航空公司报价并在线验证预订。",
      b2: "预订验证",
    },
    mg: { sub: "输入 GRALMO 订单编号和乘客姓氏，以验证您的行程。", ph: "GRLABCDE" },
    x: { stSub: "搜索航空公司当前时刻表，不推测延误、登机口或登机状态。" },
  },
  ar: {
    hero: {
      badge: "شركاء معتمدون · تعليق 72–504 ساعة",
      t1: "احجز مقعدك.",
      t2: "حتى 21 يوماً.",
      sub: "يبيع الشركاء المعتمدون سعة ناقلين حقيقية تحت علامة واحدة. الحجوزات والتعليقات وكل PNR تبقى لدى GRALMO air.",
    },
    dest: { badge: "بحث عالمي", text: "استكشف عروض شركات الطيران الحالية من أبوظبي والمطارات الأخرى حول العالم." },
    why: {
      f1t: "تفاصيل العرض الفعلية",
      f1: "يأتي المشغّل ورقم الرحلة والجدول والطائرة والسعر من استجابة المزود الحالية.",
      f3: "تستخدم الأسعار عملة العرض المختار وإجماليه، دون باقات أسعار مختلقة.",
    },
    stats: { base: "القاعدة المخططة" },
    cta: { text: "أدخل مرجع طلب GRALMO واسم عائلة المسافر للتحقق من مسار الرحلة." },
    footer: {
      tag: "GRALMO air علامة سفر مسجلة في دبي ولها قاعدة مخططة في أبوظبي. ابحث عن العروض الحالية وتحقق من الحجوزات عبر الإنترنت.",
      b2: "التحقق من الحجز",
    },
    mg: { sub: "أدخل مرجع طلب GRALMO واسم عائلة المسافر للتحقق من مسار الرحلة.", ph: "GRLABCDE" },
    x: { stSub: "ابحث في جداول شركات الطيران الحالية. لا نستنتج التأخير أو البوابات أو حالة الصعود." },
  },
};

export function localizeDict(lang: Lang, base: Dict): Dict {
  const override = overrides[lang];
  return {
    ...base,
    holdSec: { ...base.holdSec, ...override.holdSec, ...HOLDS[lang].holdSec },
    flight: { ...base.flight, ...override.flight, ...HOLDS[lang].flight },
    pr: { ...base.pr, ...override.pr, ...HOLDS[lang].pr },
    hero: { ...base.hero, ...override.hero },
    dest: { ...base.dest, ...override.dest },
    why: { ...base.why, ...override.why },
    stats: { ...base.stats, ...override.stats },
    cta: { ...base.cta, ...override.cta },
    footer: { ...base.footer, ...override.footer },
    mg: { ...base.mg, ...override.mg },
    x: { ...base.x, ...override.x },
  };
}
