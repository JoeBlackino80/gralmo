import type { Lang } from "@/i18n";

export interface Qa {
  q: string;
  a: string;
}

export interface FaqDict {
  badge: string;
  title: string;
  sub: string;
  qa: Qa[];
}

const en: FaqDict = {
  badge: "FAQ",
  title: "Questions, answered",
  sub: "Everything you need to know about flight search and existing bookings.",
  qa: [
    { q: "How do I search for a flight?", a: "Choose your origin, destination, departure date and number of passengers. We show current airline offers supplied by our flight provider, including the operating carrier, schedule, available aircraft details and total price." },
    { q: "Can I make a reservation on this website?", a: "Flight and hotel reservations are currently unavailable. You can search current offers and manage an existing booking." },
    { q: "How do I manage an existing booking?", a: "Open Manage booking and enter your GRALMO order reference together with the passenger's last name. An airline PNR, when supplied for the order, is shown separately in the itinerary." },
    { q: "Which routes can I search?", a: "You can search available airline routes worldwide. Results depend on current provider availability and do not represent a GRALMO-operated route network." },
    { q: "Which fare details can I compare?", a: "Each result shows the total price and currency supplied for the selected offer. Fare conditions and included services depend on the airline offer returned by the provider." },
    { q: "How can I contact GRALMO air?", a: "For questions about an existing booking, email bookings@gralmo.com and include your GRALMO order reference." },
  ],
};

const es: FaqDict = {
  badge: "Preguntas",
  title: "Preguntas y respuestas",
  sub: "Todo lo que necesita saber sobre la búsqueda de vuelos y las reservas existentes.",
  qa: [
    { q: "¿Cómo busco un vuelo?", a: "Elija el origen, el destino, la fecha de salida y el número de pasajeros. Mostramos ofertas aéreas actuales facilitadas por nuestro proveedor de vuelos, con la aerolínea operadora, el horario, los datos disponibles del avión y el precio total." },
    { q: "¿Puedo hacer una reserva en este sitio web?", a: "Las reservas de vuelos y hoteles no están disponibles actualmente. Puede buscar ofertas actuales y gestionar una reserva existente." },
    { q: "¿Cómo gestiono una reserva existente?", a: "Abra Gestionar reserva e introduzca su referencia de pedido de GRALMO junto con el apellido del pasajero. El PNR de la aerolínea, si se facilita con el pedido, aparece por separado en el itinerario." },
    { q: "¿Qué rutas puedo buscar?", a: "Puede buscar rutas aéreas disponibles en todo el mundo. Los resultados dependen de la disponibilidad actual del proveedor y no representan una red de rutas operada por GRALMO." },
    { q: "¿Qué detalles de tarifa puedo comparar?", a: "Cada resultado muestra el precio total y la moneda facilitados para la oferta seleccionada. Las condiciones y los servicios incluidos dependen de la oferta de la aerolínea devuelta por el proveedor." },
    { q: "¿Cómo contacto con GRALMO air?", a: "Para consultas sobre una reserva existente, escriba a bookings@gralmo.com e incluya su referencia de pedido de GRALMO." },
  ],
};

const de: FaqDict = {
  badge: "FAQ",
  title: "Fragen und Antworten",
  sub: "Alles Wichtige zur Flugsuche und zu bestehenden Buchungen.",
  qa: [
    { q: "Wie suche ich einen Flug?", a: "Wählen Sie Abflugort, Ziel, Reisedatum und Anzahl der Passagiere. Wir zeigen aktuelle Flugangebote unseres Fluganbieters, einschließlich ausführender Fluggesellschaft, Flugzeiten, verfügbarer Angaben zum Flugzeug und Gesamtpreis." },
    { q: "Kann ich auf dieser Website eine Reservierung vornehmen?", a: "Flug- und Hotelreservierungen sind derzeit nicht verfügbar. Sie können aktuelle Angebote suchen und eine bestehende Buchung verwalten." },
    { q: "Wie verwalte ich eine bestehende Buchung?", a: "Öffnen Sie Buchung verwalten und geben Sie Ihre GRALMO-Bestellreferenz sowie den Nachnamen des Passagiers ein. Eine zur Bestellung gelieferte PNR der Fluggesellschaft wird separat im Reiseplan angezeigt." },
    { q: "Welche Strecken kann ich suchen?", a: "Sie können weltweit verfügbare Flugstrecken suchen. Die Ergebnisse hängen von der aktuellen Verfügbarkeit des Anbieters ab und stellen kein von GRALMO betriebenes Streckennetz dar." },
    { q: "Welche Tarifdetails kann ich vergleichen?", a: "Jedes Ergebnis zeigt den Gesamtpreis und die Währung des ausgewählten Angebots. Tarifbedingungen und enthaltene Leistungen hängen vom jeweiligen Angebot der Fluggesellschaft ab." },
    { q: "Wie kontaktiere ich GRALMO air?", a: "Bei Fragen zu einer bestehenden Buchung schreiben Sie an bookings@gralmo.com und geben Sie Ihre GRALMO-Bestellreferenz an." },
  ],
};

const pt: FaqDict = {
  badge: "Perguntas",
  title: "Perguntas e respostas",
  sub: "Tudo o que precisa de saber sobre a pesquisa de voos e reservas existentes.",
  qa: [
    { q: "Como pesquiso um voo?", a: "Escolha a origem, o destino, a data de partida e o número de passageiros. Mostramos ofertas de voos atuais fornecidas pelo nosso fornecedor, incluindo a companhia aérea operadora, o horário, os dados disponíveis da aeronave e o preço total." },
    { q: "Posso fazer uma reserva neste site?", a: "As reservas de voos e hotéis estão atualmente indisponíveis. Pode pesquisar ofertas atuais e gerir uma reserva existente." },
    { q: "Como giro uma reserva existente?", a: "Abra Gerir reserva e introduza a sua referência de pedido GRALMO juntamente com o apelido do passageiro. O PNR da companhia aérea, quando fornecido com o pedido, é apresentado separadamente no itinerário." },
    { q: "Que rotas posso pesquisar?", a: "Pode pesquisar rotas aéreas disponíveis em todo o mundo. Os resultados dependem da disponibilidade atual do fornecedor e não representam uma rede de rotas operada pela GRALMO." },
    { q: "Que detalhes tarifários posso comparar?", a: "Cada resultado mostra o preço total e a moeda fornecidos para a oferta selecionada. As condições tarifárias e os serviços incluídos dependem da oferta da companhia aérea devolvida pelo fornecedor." },
    { q: "Como contacto a GRALMO air?", a: "Para questões sobre uma reserva existente, envie um e-mail para bookings@gralmo.com e inclua a sua referência de pedido GRALMO." },
  ],
};

const ru: FaqDict = {
  badge: "Вопросы",
  title: "Вопросы и ответы",
  sub: "Всё о поиске рейсов и управлении существующими бронированиями.",
  qa: [
    { q: "Как найти рейс?", a: "Выберите аэропорт вылета, назначение, дату и число пассажиров. Мы показываем актуальные предложения авиакомпаний от нашего поставщика: оператора рейса, расписание, доступные сведения о самолёте и общую стоимость." },
    { q: "Можно ли сделать бронирование на этом сайте?", a: "Бронирование авиабилетов и отелей в настоящее время недоступно. Вы можете искать актуальные предложения и управлять существующим бронированием." },
    { q: "Как управлять существующим бронированием?", a: "Откройте раздел «Управление бронированием» и введите номер заказа GRALMO и фамилию пассажира. PNR авиакомпании, если он предоставлен для заказа, отображается отдельно в маршруте." },
    { q: "Какие маршруты можно искать?", a: "Вы можете искать доступные авиамаршруты по всему миру. Результаты зависят от текущей доступности у поставщика и не представляют собой маршрутную сеть, эксплуатируемую GRALMO." },
    { q: "Какие условия тарифов можно сравнить?", a: "В каждом результате указаны общая стоимость и валюта выбранного предложения. Условия тарифа и включённые услуги зависят от предложения авиакомпании, полученного от поставщика." },
    { q: "Как связаться с GRALMO air?", a: "По вопросам существующего бронирования напишите на bookings@gralmo.com и укажите номер заказа GRALMO." },
  ],
};

const zh: FaqDict = {
  badge: "常见问题",
  title: "常见问题解答",
  sub: "了解航班查询和现有预订管理的相关信息。",
  qa: [
    { q: "如何查询航班？", a: "请选择出发地、目的地、出发日期和乘客人数。我们会显示航班数据提供商提供的当前航班报价，包括实际承运航空公司、时刻、可用的机型信息和总价。" },
    { q: "我可以在本网站进行预订吗？", a: "目前暂不提供航班和酒店预订。您可以查询当前报价并管理现有预订。" },
    { q: "如何管理现有预订？", a: "请打开“管理预订”，输入 GRALMO 订单编号以及乘客姓氏。如果订单包含航空公司 PNR，行程中会单独显示。" },
    { q: "可以查询哪些航线？", a: "您可以查询全球可用的航空公司航线。结果取决于数据提供商当前的可用情况，并不表示这些航线由 GRALMO 运营。" },
    { q: "可以比较哪些票价信息？", a: "每项结果都会显示所选报价的总价和币种。票价条件和包含的服务取决于数据提供商返回的航空公司报价。" },
    { q: "如何联系 GRALMO air？", a: "如需咨询现有预订，请发送电子邮件至 bookings@gralmo.com，并注明 GRALMO 订单编号。" },
  ],
};

const ar: FaqDict = {
  badge: "الأسئلة",
  title: "أسئلة وأجوبة",
  sub: "كل ما تحتاج معرفته عن البحث عن الرحلات وإدارة الحجوزات الحالية.",
  qa: [
    { q: "كيف أبحث عن رحلة؟", a: "اختر المغادرة والوجهة وتاريخ السفر وعدد المسافرين. نعرض عروض الرحلات الحالية المقدمة من مزود بيانات الرحلات، بما في ذلك شركة الطيران المشغلة والمواعيد ومعلومات الطائرة المتاحة والسعر الإجمالي." },
    { q: "هل يمكنني إجراء حجز على هذا الموقع؟", a: "حجوزات الرحلات والفنادق غير متاحة حالياً. يمكنك البحث في العروض الحالية وإدارة حجز قائم." },
    { q: "كيف أدير حجزاً قائماً؟", a: "افتح إدارة الحجز وأدخل مرجع طلب GRALMO مع اسم عائلة المسافر. ويظهر رمز PNR الخاص بشركة الطيران، عند توفره للطلب، بشكل منفصل في برنامج الرحلة." },
    { q: "ما المسارات التي يمكنني البحث عنها؟", a: "يمكنك البحث عن مسارات الرحلات المتاحة حول العالم. تعتمد النتائج على التوفر الحالي لدى المزود ولا تمثل شبكة مسارات تشغلها GRALMO." },
    { q: "ما تفاصيل الأسعار التي يمكنني مقارنتها؟", a: "تعرض كل نتيجة السعر الإجمالي والعملة المقدمين للعرض المحدد. وتعتمد شروط السعر والخدمات المشمولة على عرض شركة الطيران الذي يعيده المزود." },
    { q: "كيف أتواصل مع GRALMO air؟", a: "للاستفسار عن حجز قائم، راسل bookings@gralmo.com واذكر مرجع طلب GRALMO." },
  ],
};

export const FAQ: Record<Lang, FaqDict> = { en, es, de, pt, ru, zh, ar };
