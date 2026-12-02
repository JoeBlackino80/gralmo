import type { Lang } from "@/i18n";

export interface ModelDict {
  badge: string;
  title: string;
  sub: string;
  f1t: string;
  f1: string;
  f2t: string;
  f2: string;
  f3t: string;
  f3: string;
  note: string;
  cta: string;
  reqT: string;
  reqSub: string;
  reqName: string;
  reqEm: string;
  reqBtn: string;
  reqDone: string;
  psBadge: string;
  psTitle: string;
  psSub: string;
  psB1: string;
  psB2: string;
  psB3: string;
  psMail: string;
  psNote: string;
}

const en: ModelDict = {
  badge: "Our model",
  title: "Business fares. Approved partners.",
  sub: "GRALMO air distributes its fares exclusively through approved B2B partners — travel agencies, consolidators and companies that pass our registration and approval. Everyone can browse the schedule; booking is reserved for verified partners.",
  f1t: "Verified B2B partners only",
  f1: "Travel agencies, consolidators and companies. Every partner is registered and reviewed by our team before receiving access.",
  f2t: "Partner rates & hold ticketing",
  f2: "Approved partners access wholesale fares and can hold bookings for 48, 120 or 240 hours for their customers.",
  f3t: "Registration & approval",
  f3: "Public booking stays closed while our registration is being approved. Partners apply, we verify each company and grant access in stages.",
  note: "Booking opens for approved partners once our registration is approved.",
  cta: "Register as a partner",
  reqT: "Partner registration",
  reqSub: "Leave your company details. Our team reviews every application and approves qualified partners in stages.",
  reqName: "Company name",
  reqEm: "E-mail",
  reqBtn: "Send application",
  reqDone: "Application received. If your company is approved, you will receive access details by e-mail.",
  psBadge: "For partners",
  psTitle: "Partner API — built for your business",
  psSub: "Approved partners connect through the GRALMO air API: flight search, booking, PNR verification and hold ticketing — each partner receives their own secret key.",
  psB1: "Flight search, booking and PNR verification",
  psB2: "Hold ticketing 48 / 120 / 240 h",
  psB3: "Own secret API key per partner",
  psMail: "Partner applications:",
  psNote: "The partner zone is not public — access is granted after approval.",
};

const es: ModelDict = {
  badge: "Nuestro modelo",
  title: "Tarifas business. Partners aprobados.",
  sub: "GRALMO air distribuye sus tarifas exclusivamente a través de partners B2B aprobados — agencias de viajes, consolidadores y empresas que superan nuestro registro y aprobación. Cualquiera puede consultar el horario; la reserva queda reservada a partners verificados.",
  f1t: "Solo partners B2B verificados",
  f1: "Agencias de viajes, consolidadores y empresas. Cada partner se registra y es revisado por nuestro equipo antes de recibir acceso.",
  f2t: "Tarifas de partner y hold ticketing",
  f2: "Los partners aprobados acceden a tarifas mayoristas y pueden bloquear reservas durante 48, 120 o 240 horas para sus clientes.",
  f3t: "Registro y aprobación",
  f3: "La reserva pública sigue cerrada mientras se aprueba nuestro registro. Los partners solicitan acceso, verificamos cada empresa y lo concedemos por fases.",
  note: "La reserva se abre a los partners aprobados una vez aprobado nuestro registro.",
  cta: "Registrarse como partner",
  reqT: "Registro de partner",
  reqSub: "Deja los datos de tu empresa. Nuestro equipo revisa cada solicitud y aprueba a los partners cualificados por fases.",
  reqName: "Nombre de la empresa",
  reqEm: "Correo electrónico",
  reqBtn: "Enviar solicitud",
  reqDone: "Solicitud recibida. Si tu empresa es aprobada, recibirás los datos de acceso por correo.",
  psBadge: "Para partners",
  psTitle: "API de partner — pensada para tu negocio",
  psSub: "Los partners aprobados se conectan a la API de GRALMO air: búsqueda de vuelos, reservas, verificación de PNR y hold ticketing — cada partner recibe su propia clave secreta.",
  psB1: "Búsqueda de vuelos, reservas y verificación de PNR",
  psB2: "Hold ticketing 48 / 120 / 240 h",
  psB3: "Clave secreta propia por partner",
  psMail: "Solicitudes de partner:",
  psNote: "La zona de partners no es pública: el acceso se concede tras la aprobación.",
};

const de: ModelDict = {
  badge: "Unser Modell",
  title: "Business-Tarife. Freigeschaltete Partner.",
  sub: "GRALMO air vertreibt seine Tarife ausschließlich über geprüfte B2B-Partner — Reisebüros, Konsolidatoren und Unternehmen, die Registrierung und Freigabe durchlaufen. Der Flugplan ist für alle sichtbar; die Buchung bleibt verifizierten Partnern vorbehalten.",
  f1t: "Nur verifizierte B2B-Partner",
  f1: "Reisebüros, Konsolidatoren und Unternehmen. Jeder Partner wird registriert und vor dem Zugang von unserem Team geprüft.",
  f2t: "Partnertarife & Hold Ticketing",
  f2: "Freigeschaltete Partner erhalten Großhandelstarife und können Buchungen für 48, 120 oder 240 Stunden für ihre Kunden halten.",
  f3t: "Registrierung & Freigabe",
  f3: "Die öffentliche Buchung bleibt geschlossen, bis unsere Registrierung genehmigt ist. Partner stellen einen Antrag, wir prüfen jedes Unternehmen und schalten in Stufen frei.",
  note: "Die Buchung öffnet für freigeschaltete Partner, sobald unsere Registrierung genehmigt ist.",
  cta: "Als Partner registrieren",
  reqT: "Partner-Registrierung",
  reqSub: "Hinterlassen Sie Ihre Unternehmensdaten. Unser Team prüft jede Anfrage und schaltet qualifizierte Partner in Stufen frei.",
  reqName: "Firmenname",
  reqEm: "E-Mail",
  reqBtn: "Anfrage senden",
  reqDone: "Anfrage erhalten. Wenn Ihr Unternehmen freigeschaltet wird, erhalten Sie die Zugangsdaten per E-Mail.",
  psBadge: "Für Partner",
  psTitle: "Partner-API — für Ihr Geschäft gebaut",
  psSub: "Freigeschaltete Partner nutzen die GRALMO air API: Flugsuche, Buchung, PNR-Prüfung und Hold Ticketing — jeder Partner erhält seinen eigenen geheimen Schlüssel.",
  psB1: "Flugsuche, Buchung und PNR-Prüfung",
  psB2: "Hold Ticketing 48 / 120 / 240 h",
  psB3: "Eigener geheimer API-Schlüssel pro Partner",
  psMail: "Partneranträge:",
  psNote: "Die Partnerzone ist nicht öffentlich — der Zugang wird nach Freigabe erteilt.",
};

const pt: ModelDict = {
  badge: "O nosso modelo",
  title: "Tarifas business. Parceiros aprovados.",
  sub: "A GRALMO air distribui as suas tarifas exclusivamente através de parceiros B2B aprovados — agências de viagens, consolidadores e empresas que passam pelo nosso registo e aprovação. Todos podem consultar o horário; a reserva fica reservada a parceiros verificados.",
  f1t: "Apenas parceiros B2B verificados",
  f1: "Agências de viagens, consolidadores e empresas. Cada parceiro regista-se e é analisado pela nossa equipa antes de receber acesso.",
  f2t: "Tarifas de parceiro e hold ticketing",
  f2: "Os parceiros aprovados acedem a tarifas grossistas e podem bloquear reservas durante 48, 120 ou 240 horas para os seus clientes.",
  f3t: "Registo e aprovação",
  f3: "A reserva pública mantém-se encerrada enquanto o nosso registo está em aprovação. Os parceiros candidatam-se, nós verificamos cada empresa e concedemos acesso por fases.",
  note: "A reserva abre para parceiros aprovados após a aprovação do nosso registo.",
  cta: "Registar como parceiro",
  reqT: "Registo de parceiro",
  reqSub: "Deixe os dados da sua empresa. A nossa equipa analisa cada pedido e aprova os parceiros qualificados por fases.",
  reqName: "Nome da empresa",
  reqEm: "E-mail",
  reqBtn: "Enviar pedido",
  reqDone: "Pedido recebido. Se a sua empresa for aprovada, receberá os dados de acesso por e-mail.",
  psBadge: "Para parceiros",
  psTitle: "API de parceiro — feita para o seu negócio",
  psSub: "Os parceiros aprovados ligam-se à API da GRALMO air: pesquisa de voos, reservas, verificação de PNR e hold ticketing — cada parceiro recebe a sua própria chave secreta.",
  psB1: "Pesquisa de voos, reservas e verificação de PNR",
  psB2: "Hold ticketing 48 / 120 / 240 h",
  psB3: "Chave secreta própria por parceiro",
  psMail: "Candidaturas de parceiros:",
  psNote: "A zona de parceiros não é pública — o acesso é concedido após aprovação.",
};

const ru: ModelDict = {
  badge: "Наша модель",
  title: "Бизнес-тарифы. Одобренные партнёры.",
  sub: "GRALMO air распределяет тарифы исключительно через одобренных B2B-партнёров — туристические агентства, консолидаторов и компании, прошедшие регистрацию и проверку. Расписание доступно всем; бронирование — только верифицированным партнёрам.",
  f1t: "Только проверенные B2B-партнёры",
  f1: "Турагентства, консолидаторы и компании. Каждый партнёр регистрируется и проходит проверку нашей командой перед получением доступа.",
  f2t: "Партнёрские тарифы и холд-бронирование",
  f2: "Одобренные партнёры получают оптовые тарифы и могут бронировать билеты с удержанием на 48, 120 или 240 часов для своих клиентов.",
  f3t: "Регистрация и одобрение",
  f3: "Публичное бронирование закрыто, пока идёт одобрение нашей регистрации. Партнёры подают заявку, мы проверяем каждую компанию и открываем доступ поэтапно.",
  note: "Бронирование откроется для одобренных партнёров после утверждения нашей регистрации.",
  cta: "Зарегистрироваться как партнёр",
  reqT: "Регистрация партнёра",
  reqSub: "Оставьте данные вашей компании. Наша команда проверяет каждую заявку и поэтапно одобряет квалифицированных партнёров.",
  reqName: "Название компании",
  reqEm: "Эл. почта",
  reqBtn: "Отправить заявку",
  reqDone: "Заявка получена. Если компания будет одобрена, вы получите данные доступа по эл. почте.",
  psBadge: "Партнёрам",
  psTitle: "Партнёрский API — создан для вашего бизнеса",
  psSub: "Одобренные партнёры работают через API GRALMO air: поиск рейсов, бронирование, проверка PNR и холд-билеты — каждый партнёр получает собственный секретный ключ.",
  psB1: "Поиск рейсов, бронирование и проверка PNR",
  psB2: "Холд-билеты 48 / 120 / 240 ч",
  psB3: "Собственный секретный API-ключ для каждого партнёра",
  psMail: "Заявки партнёров:",
  psNote: "Партнёрская зона не является публичной — доступ предоставляется после одобрения.",
};

const zh: ModelDict = {
  badge: "我们的模式",
  title: "商务票价，认证合作伙伴。",
  sub: "GRALMO air 的票价仅通过经认证的 B2B 合作伙伴销售——旅行社、机票整合商及通过我们注册与审核的企业。所有人都可以查看航班时刻；预订仅限认证合作伙伴。",
  f1t: "仅限认证 B2B 合作伙伴",
  f1: "旅行社、机票整合商与企业。每位合作伙伴在获得权限前都需注册并通过我们的团队审核。",
  f2t: "合作伙伴票价与保留出票",
  f2: "获批合作伙伴可使用批发价，并可为客户保留预订 48、120 或 240 小时。",
  f3t: "注册与审核",
  f3: "在我们的注册获批前，公开预订保持关闭。合作伙伴提交申请，我们逐一审核企业并分批开放权限。",
  note: "注册获批后，预订将向获批合作伙伴开放。",
  cta: "注册成为合作伙伴",
  reqT: "合作伙伴注册",
  reqSub: "请留下您的公司信息。我们的团队会审核每份申请，并分批批准合格的合作伙伴。",
  reqName: "公司名称",
  reqEm: "电子邮箱",
  reqBtn: "提交申请",
  reqDone: "申请已收到。若您的公司获批，我们将通过电子邮件发送访问信息。",
  psBadge: "合作伙伴专区",
  psTitle: "合作伙伴 API——为您的业务而建",
  psSub: "获批合作伙伴通过 GRALMO air API 接入：航班查询、预订、PNR 核验与保留出票——每位合作伙伴都将获得专属密钥。",
  psB1: "航班查询、预订与 PNR 核验",
  psB2: "保留出票 48 / 120 / 240 小时",
  psB3: "每位合作伙伴拥有专属密钥",
  psMail: "合作伙伴申请:",
  psNote: "合作伙伴专区不对外开放——获批后方可访问。",
};

const ar: ModelDict = {
  badge: "نموذجنا",
  title: "أسعار أعمال. شركاء معتمدون.",
  sub: "توزّع GRALMO air أسعارها حصريًا عبر شركاء B2B معتمدين — وكالات سفر ومجمّعون وشركات تجتاز التسجيل والموافقة. يمكن للجميع تصفح الجدول؛ أما الحجز فيقتصر على الشركاء الموثّقين.",
  f1t: "شركاء B2B موثّقون فقط",
  f1: "وكالات سفر ومجمّعون وشركات. كل شريك يسجّل ويراجعه فريقنا قبل منحه الوصول.",
  f2t: "أسعار الشركاء وحجز بالتعليق",
  f2: "الشركاء المعتمدون يحصلون على أسعار جملة ويمكنهم تعليق الحجوزات 48 أو 120 أو 240 ساعة لعملائهم.",
  f3t: "التسجيل والموافقة",
  f3: "يبقى الحجز العام مغلقًا إلى أن تُعتمد تسجيلتنا. يتقدم الشركاء بالطلب، ونوثّق كل شركة ونفتح الوصول على مراحل.",
  note: "يُفتح الحجز للشركاء المعتمدين بعد الموافقة على تسجيلنا.",
  cta: "سجّل كشريك",
  reqT: "تسجيل الشركاء",
  reqSub: "اترك بيانات شركتك. يراجع فريقنا كل طلب ويعتمد الشركاء المؤهلين على مراحل.",
  reqName: "اسم الشركة",
  reqEm: "البريد الإلكتروني",
  reqBtn: "إرسال الطلب",
  reqDone: "تم استلام الطلب. إذا اعتُمدت شركتك، ستصلك بيانات الوصول عبر البريد الإلكتروني.",
  psBadge: "للشركاء",
  psTitle: "واجهة برمجة للشركاء — صُممت لأعمالك",
  psSub: "يتصل الشركاء المعتمدون عبر واجهة GRALMO air البرمجية: بحث الرحلات والحجز والتحقق من PNR وحجز بالتعليق — ويحصل كل شريك على مفتاحه السري الخاص.",
  psB1: "بحث الرحلات والحجز والتحقق من PNR",
  psB2: "حجز بالتعليق 48 / 120 / 240 ساعة",
  psB3: "مفتاح برمجي سري خاص بكل شريك",
  psMail: "طلبات الشراكة:",
  psNote: "منطقة الشركاء ليست عامة — يُمنح الوصول بعد الموافقة.",
};

export const MODEL: Record<Lang, ModelDict> = { en, es, de, pt, ru, zh, ar };
