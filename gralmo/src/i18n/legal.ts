import type { Lang } from "@/i18n";

export interface LegalSection {
  h: string;
  p: string;
}

export interface LegalDict {
  back: string;
  privacyTab: string;
  termsTab: string;
  privacyTitle: string;
  privacyUpdated: string;
  privacy: LegalSection[];
  termsTitle: string;
  termsUpdated: string;
  terms: LegalSection[];
}

export interface ConsentDict {
  text: string;
  link: string;
  err: string;
}

const en: LegalDict = {
  back: "Back to home",
  privacyTab: "Privacy policy",
  termsTab: "Terms & conditions",
  privacyTitle: "Privacy policy",
  privacyUpdated: "Last updated: October 2026",
  privacy: [
    { h: "Who we are", p: "Gralmo Air Ltd., Gralmo Air HQ, DIFC, Dubai, United Arab Emirates, e-mail: bookings@gralmo.com. We operate the website gralmo.com." },
    { h: "What we collect", p: "Partner applications and notification requests: your name, company and e-mail address. Technical data: browser type and anonymised usage statistics. We do not use tracking cookies for advertising." },
    { h: "Why we collect it", p: "We use your data solely to review partner applications, to grant verified partners access in stages and to answer your questions. We do not send marketing messages without your consent." },
    { h: "Storage and protection", p: "Data is stored on secured servers and kept for a maximum of 24 months or until you withdraw your consent, whichever comes first. We never sell your data to third parties." },
    { h: "Your rights", p: "You may request access to, correction or deletion of your personal data at any time by e-mail to bookings@gralmo.com. We respond within 30 days." },
  ],
  termsTitle: "Terms & conditions",
  termsUpdated: "Last updated: October 2026",
  terms: [
    { h: "Website preview", p: "This website presents Gralmo Air before the start of operations. Ticket sales and reservations open only after the approval of our registration. All schedules and fares shown are illustrative and do not constitute a binding offer." },
    { h: "Partner applications", p: "Submitting a partner application is free and non-binding. Our team verifies each company and grants access in stages; an application does not entitle you to book tickets." },
    { h: "Fares", p: "Fares are distributed exclusively to approved B2B partners through our own booking system, without middle layers or distribution fees. Final fare conditions are always shown at the time of purchase." },
    { h: "Intellectual property", p: "All content on this website (brand, texts, images) is the property of Gralmo Air Ltd. and may not be used without our written consent." },
    { h: "Liability", p: "The information on this website is provided without guarantee. Gralmo Air Ltd. accepts no liability for decisions made on the basis of preview content." },
    { h: "Applicable law", p: "These terms are governed by the laws of the United Arab Emirates. The place of jurisdiction is Dubai." },
  ],
};

const es: LegalDict = {
  back: "Volver al inicio",
  privacyTab: "Política de privacidad",
  termsTab: "Términos y condiciones",
  privacyTitle: "Política de privacidad",
  privacyUpdated: "Última actualización: octubre de 2026",
  privacy: [
    { h: "Quiénes somos", p: "Gralmo Air Ltd., Gralmo Air HQ, DIFC, Dubái, Emiratos Árabes Unidos, correo: bookings@gralmo.com. Operamos el sitio web gralmo.com." },
    { h: "Qué recopilamos", p: "Solicitudes de partner y de notificación: su nombre, empresa y correo electrónico. Datos técnicos: tipo de navegador y estadísticas de uso anonimizadas. No usamos cookies de publicidad." },
    { h: "Por qué lo recopilamos", p: "Usamos sus datos únicamente para revisar las solicitudes de partner, dar acceso por fases a los partners verificados y responder a sus preguntas. No enviamos mensajes de marketing sin su consentimiento." },
    { h: "Conservación y protección", p: "Los datos se guardan en servidores seguros durante un máximo de 24 meses o hasta que retire su consentimiento, lo que ocurra antes. Nunca vendemos sus datos a terceros." },
    { h: "Sus derechos", p: "Puede solicitar en cualquier momento el acceso, la rectificación o la supresión de sus datos escribiendo a bookings@gralmo.com. Respondemos en 30 días." },
  ],
  termsTitle: "Términos y condiciones",
  termsUpdated: "Última actualización: octubre de 2026",
  terms: [
    { h: "Vista previa del sitio", p: "Este sitio presenta a Gralmo Air antes del inicio de operaciones. La venta y reserva de billetes se abre solo tras la aprobación de nuestro registro. Los horarios y tarifas mostrados son ilustrativos y no constituyen una oferta vinculante." },
    { h: "Solicitudes de partner", p: "Enviar una solicitud de partner es gratuito y no vinculante. Nuestro equipo verifica cada empresa y concede acceso por fases; la solicitud no da derecho a reservar billetes." },
    { h: "Tarifas", p: "Las tarifas se distribuyen exclusivamente a partners B2B aprobados a través de nuestro propio sistema de reserva, sin intermediarios ni comisiones de distribución. Las condiciones finales se muestran siempre en el momento de la compra." },
    { h: "Propiedad intelectual", p: "Todo el contenido de este sitio (marca, textos, imágenes) es propiedad de Gralmo Air Ltd. y no puede utilizarse sin consentimiento escrito." },
    { h: "Responsabilidad", p: "La información de este sitio se ofrece sin garantía. Gralmo Air Ltd. no responde de decisiones tomadas con base en el contenido de la vista previa." },
    { h: "Legislación aplicable", p: "Estos términos se rigen por las leyes de los Emiratos Árabes Unidos. El fuero competente es Dubái." },
  ],
};

const de: LegalDict = {
  back: "Zurück zur Startseite",
  privacyTab: "Datenschutzerklärung",
  termsTab: "Allgemeine Geschäftsbedingungen",
  privacyTitle: "Datenschutzerklärung",
  privacyUpdated: "Zuletzt aktualisiert: Oktober 2026",
  privacy: [
    { h: "Wir sind", p: "Gralmo Air Ltd., Gralmo Air HQ, DIFC, Dubai, Vereinigte Arabische Emirate, E-Mail: bookings@gralmo.com. Wir betreiben die Website gralmo.com." },
    { h: "Welche Daten wir erheben", p: "Partneranträge und Benachrichtigungswünsche: Ihr Name, Ihr Unternehmen und Ihre E-Mail-Adresse. Technische Daten: Browsertyp und anonymisierte Nutzungsstatistiken. Wir verwenden keine Werbe-Cookies." },
    { h: "Warum wir sie erheben", p: "Wir nutzen Ihre Daten ausschließlich zur Prüfung von Partneranträgen, zur gestuften Freischaltung verifizierter Partner und zur Beantwortung Ihrer Fragen. Ohne Ihre Einwilligung versenden wir keine Werbenachrichten." },
    { h: "Speicherung und Schutz", p: "Die Daten werden auf gesicherten Servern maximal 24 Monate oder bis zum Widerruf Ihrer Einwilligung gespeichert, je nachdem, was früher eintritt. Wir verkaufen Ihre Daten niemals an Dritte." },
    { h: "Ihre Rechte", p: "Sie können jederzeit Auskunft über, Berichtigung oder Löschung Ihrer Daten per E-Mail an bookings@gralmo.com verlangen. Wir antworten innerhalb von 30 Tagen." },
  ],
  termsTitle: "Allgemeine Geschäftsbedingungen",
  termsUpdated: "Zuletzt aktualisiert: Oktober 2026",
  terms: [
    { h: "Website-Vorschau", p: "Diese Website stellt Gralmo Air vor Betriebsaufnahme vor. Ticketverkauf und Reservierungen öffnen erst nach Genehmigung unserer Registrierung. Alle Flugpläne und Tarife sind illustrativ und stellen kein bindendes Angebot dar." },
    { h: "Partneranträge", p: "Das Senden eines Partnerantrags ist kostenlos und unverbindlich. Unser Team prüft jedes Unternehmen und schaltet in Stufen frei; ein Antrag berechtigt nicht zur Buchung von Tickets." },
    { h: "Tarife", p: "Die Tarife werden ausschließlich über unser eigenes Buchungssystem an freigeschaltete B2B-Partner verteilt – ohne Zwischenschichten oder Vertriebsgebühren. Endgültige Tarifbedingungen werden stets beim Kauf angezeigt." },
    { h: "Urheberrecht", p: "Alle Inhalte dieser Website (Marke, Texte, Bilder) sind Eigentum der Gralmo Air Ltd. und dürfen ohne schriftliche Zustimmung nicht verwendet werden." },
    { h: "Haftung", p: "Die Informationen auf dieser Website werden ohne Gewähr bereitgestellt. Die Gralmo Air Ltd. übernimmt keine Haftung für Entscheidungen auf Grundlage des Vorschau-Inhalts." },
    { h: "Anwendbares Recht", p: "Diese Bedingungen unterliegen dem Recht der Vereinigten Arabischen Emirate. Gerichtsstand ist Dubai." },
  ],
};

const pt: LegalDict = {
  back: "Voltar ao início",
  privacyTab: "Política de privacidade",
  termsTab: "Termos e condições",
  privacyTitle: "Política de privacidade",
  privacyUpdated: "Última atualização: outubro de 2026",
  privacy: [
    { h: "Quem somos", p: "Gralmo Air Ltd., Gralmo Air HQ, DIFC, Dubai, Emirados Árabes Unidos, e-mail: bookings@gralmo.com. Operamos o site gralmo.com." },
    { h: "O que recolhemos", p: "Pedidos de parceiro e de notificação: o seu nome, empresa e endereço de e-mail. Dados técnicos: tipo de navegador e estatísticas de utilização anonimizadas. Não utilizamos cookies de publicidade." },
    { h: "Porque os recolhemos", p: "Utilizamos os seus dados exclusivamente para analisar pedidos de parceiro, dar acesso por fases aos parceiros verificados e responder às suas perguntas. Não enviamos mensagens de marketing sem o seu consentimento." },
    { h: "Conservação e proteção", p: "Os dados são guardados em servidores seguros durante um máximo de 24 meses ou até retirar o seu consentimento, o que ocorrer primeiro. Nunca vendemos os seus dados a terceiros." },
    { h: "Os seus direitos", p: "Pode solicitar a qualquer momento o acesso, a retificação ou a eliminação dos seus dados através do e-mail bookings@gralmo.com. Respondemos em 30 dias." },
  ],
  termsTitle: "Termos e condições",
  termsUpdated: "Última atualização: outubro de 2026",
  terms: [
    { h: "Pré-visualização do site", p: "Este site apresenta a Gralmo Air antes do início das operações. A venda e reserva de bilhetes abre apenas após a aprovação do nosso registo. Os horários e tarifas apresentados são ilustrativos e não constituem uma oferta vinculativa." },
    { h: "Pedidos de parceiro", p: "Enviar um pedido de parceiro é gratuito e não vinculativo. A nossa equipa verifica cada empresa e concede acesso por fases; o pedido não confere o direito de reservar bilhetes." },
    { h: "Tarifas", p: "As tarifas são distribuídas exclusivamente a parceiros B2B aprovados através do nosso próprio sistema de reserva, sem intermediários nem taxas de distribuição. As condições finais são sempre apresentadas no momento da compra." },
    { h: "Propriedade intelectual", p: "Todos os conteúdos deste site (marca, textos, imagens) são propriedade da Gralmo Air Ltd. e não podem ser utilizados sem consentimento escrito." },
    { h: "Responsabilidade", p: "As informações deste site são fornecidas sem garantia. A Gralmo Air Ltd. não responde por decisões tomadas com base no conteúdo de pré-visualização." },
    { h: "Legislação aplicável", p: "Estes termos são regidos pelas leis dos Emirados Árabes Unidos. O foro competente é o Dubai." },
  ],
};

const ru: LegalDict = {
  back: "На главную",
  privacyTab: "Политика конфиденциальности",
  termsTab: "Условия использования",
  privacyTitle: "Политика конфиденциальности",
  privacyUpdated: "Последнее обновление: октябрь 2026 г.",
  privacy: [
    { h: "Кто мы", p: "Gralmo Air Ltd., Gralmo Air HQ, DIFC, Дубай, Объединённые Арабские Эмираты, e-mail: bookings@gralmo.com. Мы управляем сайтом gralmo.com." },
    { h: "Какие данные мы собираем", p: "Заявки партнёров и запросы уведомлений: имя, компания и адрес эл. почты. Технические данные: тип браузера и обезличенная статистика. Мы не используем рекламные cookie." },
    { h: "Зачем мы их собираем", p: "Мы используем ваши данные исключительно для проверки заявок партнёров, поэтапного доступа верифицированных партнёров и ответов на вопросы. Без вашего согласия мы не отправляем рекламные сообщения." },
    { h: "Хранение и защита", p: "Данные хранятся на защищённых серверах не более 24 месяцев или до отзыва согласия, в зависимости от того, что наступит раньше. Мы никогда не продаём данные третьим лицам." },
    { h: "Ваши права", p: "Вы можете в любой момент запросить доступ к своим данным, их исправление или удаление по адресу bookings@gralmo.com. Мы отвечаем в течение 30 дней." },
  ],
  termsTitle: "Условия использования",
  termsUpdated: "Последнее обновление: октябрь 2026 г.",
  terms: [
    { h: "Предварительный просмотр", p: "Этот сайт представляет Gralmo Air до начала операций. Продажа и бронирование билетов откроются только после одобрения нашей регистрации. Все расписания и тарифы носят иллюстративный характер и не являются обязывающим предложением." },
    { h: "Заявки партнёров", p: "Отправка заявки бесплатна и ни к чему не обязывает. Наша команда проверяет каждую компанию и открывает доступ поэтапно; заявка не даёт права бронировать билеты." },
    { h: "Тарифы", p: "Тарифы распределяются исключительно одобренным B2B-партнёрам через нашу собственную систему бронирования — без посредников и сборов за дистрибуцию. Окончательные условия всегда показываются при покупке." },
    { h: "Интеллектуальная собственность", p: "Все материалы сайта (бренд, тексты, изображения) являются собственностью Gralmo Air Ltd. и не могут использоваться без письменного согласия." },
    { h: "Ответственность", p: "Информация на сайте предоставляется без гарантий. Gralmo Air Ltd. не несёт ответственности за решения, принятые на основе пробного контента." },
    { h: "Применимое право", p: "Настоящие условия регулируются законодательством Объединённых Арабских Эмиратов. Подсудность — Дубай." },
  ],
};

const zh: LegalDict = {
  back: "返回首页",
  privacyTab: "隐私政策",
  termsTab: "条款与条件",
  privacyTitle: "隐私政策",
  privacyUpdated: "最后更新:2026 年 10 月",
  privacy: [
    { h: "我们是谁", p: "Gralmo Air Ltd.,Gralmo Air 总部,迪拜国际金融中心(DIFC),阿拉伯联合酋长国,邮箱:bookings@gralmo.com。我们运营 gralmo.com 网站。" },
    { h: "我们收集什么", p: "合作伙伴申请与通知请求:您的姓名、公司和电子邮箱。技术数据:浏览器类型和匿名化使用统计。我们不使用广告跟踪 Cookie。" },
    { h: "为什么收集", p: "我们仅在审核合作伙伴申请、分批向认证合作伙伴开放权限和回答您的问题时使用您的数据。未经您的同意,我们不会发送营销信息。" },
    { h: "存储与保护", p: "数据存储在安全服务器上,最多保存 24 个月或直至您撤回同意(以较早者为准)。我们绝不会向第三方出售您的数据。" },
    { h: "您的权利", p: "您可以随时通过 bookings@gralmo.com 请求访问、更正或删除您的个人数据。我们会在 30 天内回复。" },
  ],
  termsTitle: "条款与条件",
  termsUpdated: "最后更新:2026 年 10 月",
  terms: [
    { h: "网站预览", p: "本网站在运营开始前展示 Gralmo Air。机票销售和预订仅在我们的注册获批后开放。所示时刻表和票价仅供参考,不构成具有约束力的要约。" },
    { h: "合作伙伴申请", p: "提交合作伙伴申请免费且不具约束力。我们的团队会逐一审核企业并分批开放权限;申请并不代表您有权预订机票。" },
    { h: "票价", p: "票价仅通过我们自己的预订系统分发给经认证的 B2B 合作伙伴,没有中间环节和分销费用。最终票价条件始终在购买时显示。" },
    { h: "知识产权", p: "本网站的所有内容(品牌、文本、图片)均为 Gralmo Air Ltd. 的财产,未经书面许可不得使用。" },
    { h: "责任", p: "本网站信息按“原样”提供,不作保证。Gralmo Air Ltd. 不对基于预览内容作出的决定承担责任。" },
    { h: "适用法律", p: "本条款受阿拉伯联合酋长国法律管辖。管辖法院为迪拜。" },
  ],
};

const ar: LegalDict = {
  back: "العودة إلى الرئيسية",
  privacyTab: "سياسة الخصوصية",
  termsTab: "الشروط والأحكام",
  privacyTitle: "سياسة الخصوصية",
  privacyUpdated: "آخر تحديث: أكتوبر 2026",
  privacy: [
    { h: "من نحن", p: "Gralmo Air Ltd.، المقر الرئيسي لطيران غرالمو، مركز دبي المالي العالمي، دبي، الإمارات العربية المتحدة، البريد: bookings@gralmo.com. ندير موقع gralmo.com." },
    { h: "ما الذي نجمعه", p: "طلبات الشراكة والتنبيهات: اسمك وشركتك وبريدك الإلكتروني. بيانات تقنية: نوع المتصفح وإحصاءات استخدام مجهولة المصدر. لا نستخدم ملفات تعريف ارتباط للإعلانات." },
    { h: "لماذا نجمعها", p: "نستخدم بياناتك حصريًا لمراجعة طلبات الشراكة وفتح الوصول على مراحل للشركاء الموثّقين والإجابة عن أسئلتك. لا نرسل رسائل تسويقية دون موافقتك." },
    { h: "التخزين والحماية", p: "تُخزَّن البيانات على خوادم مؤمَّنة لمدة 24 شهرًا كحد أقصى أو حتى تسحب موافقتك، أيهما أسبق. لا نبيع بياناتك لأطراف ثالثة أبدًا." },
    { h: "حقوقك", p: "يمكنك في أي وقت طلب الوصول إلى بياناتك أو تصحيحها أو حذفها عبر bookings@gralmo.com. نرد خلال 30 يومًا." },
  ],
  termsTitle: "الشروط والأحكام",
  termsUpdated: "آخر تحديث: أكتوبر 2026",
  terms: [
    { h: "معاينة الموقع", p: "يعرض هذا الموقع طيران غرالمو قبل بدء التشغيل. يُفتح بيع تذاكر وحجز الرحلات فقط بعد الموافقة على تسجيلنا. الجداول والأسعار المعروضة توضيحية ولا تُعد عرضًا ملزمًا." },
    { h: "طلبات الشراكة", p: "إرسال طلب شراكة مجاني وغير ملزم. يوثّق فريقنا كل شركة ويفتح الوصول على مراحل؛ الطلب لا يمنح حق حجز التذاكر." },
    { h: "الأسعار", p: "تُوزَّع الأسعار حصريًا على شركاء B2B معتمدين عبر نظام الحجز الخاص بنا، دون وسطاء أو رسوم توزيع. تُعرض الشروط النهائية دائمًا عند الشراء." },
    { h: "الملكية الفكرية", p: "جميع محتويات هذا الموقع (العلامة التجارية والنصوص والصور) ملك لشركة Gralmo Air Ltd. ولا يجوز استخدامها دون موافقة خطية." },
    { h: "المسؤولية", p: "تُقدَّم معلومات هذا الموقع دون ضمان. لا تتحمل Gralmo Air Ltd. مسؤولية القرارات المبنية على محتوى المعاينة." },
    { h: "القانون الواجب التطبيق", p: "تخضع هذه الشروط لقوانين الإمارات العربية المتحدة. ومحل الاختصاص هو دبي." },
  ],
};

const withProviderTerms = (dict: LegalDict, section: LegalSection): LegalDict => ({
  ...dict,
  terms: [section, ...dict.terms.slice(1)],
});

export const LEGAL: Record<Lang, LegalDict> = {
  en: withProviderTerms(en, {
    h: "Current provider offers",
    p: "Current schedules, operating carriers, aircraft and prices come from the selected provider response and are shown with a check timestamp. Availability and final conditions must be revalidated before an order is created. Public booking remains closed until registration approval; authenticated partner access does not make GRALMO the operating carrier.",
  }),
  es: withProviderTerms(es, {
    h: "Ofertas actuales del proveedor",
    p: "Los horarios, operadores, aviones y precios actuales proceden de la respuesta del proveedor seleccionada y muestran su hora de comprobación. La disponibilidad y las condiciones finales se vuelven a validar antes de crear un pedido. La reserva pública permanece cerrada hasta la aprobación del registro; el acceso de partners no convierte a GRALMO en operador.",
  }),
  de: withProviderTerms(de, {
    h: "Aktuelle Anbieterangebote",
    p: "Aktuelle Flugpläne, betreibende Airlines, Flugzeuge und Preise stammen aus der ausgewählten Anbieterantwort und zeigen einen Prüfzeitpunkt. Verfügbarkeit und endgültige Bedingungen werden vor der Auftragserstellung erneut geprüft. Die öffentliche Buchung bleibt bis zur Registrierungsgenehmigung geschlossen; authentifizierter Partnerzugang macht GRALMO nicht zur betreibenden Airline.",
  }),
  pt: withProviderTerms(pt, {
    h: "Ofertas atuais do fornecedor",
    p: "Os horários, operadores, aeronaves e preços atuais provêm da resposta do fornecedor selecionada e incluem a hora de verificação. A disponibilidade e as condições finais são revalidadas antes da criação do pedido. A reserva pública permanece fechada até à aprovação do registo; o acesso de parceiros não torna a GRALMO a operadora.",
  }),
  ru: withProviderTerms(ru, {
    h: "Актуальные предложения поставщика",
    p: "Актуальные расписания, операторы, самолёты и цены получены из выбранного ответа поставщика и имеют время проверки. Доступность и окончательные условия повторно проверяются перед созданием заказа. Публичное бронирование закрыто до одобрения регистрации; партнёрский доступ не делает GRALMO эксплуатирующим перевозчиком.",
  }),
  zh: withProviderTerms(zh, {
    h: "供应商当前报价",
    p: "当前时刻、承运人、机型和价格来自所选供应商响应，并显示检查时间。创建订单前会重新验证可用性和最终条件。公开预订在注册获批前保持关闭；合作伙伴认证访问不代表 GRALMO 是承运人。",
  }),
  ar: withProviderTerms(ar, {
    h: "عروض المزود الحالية",
    p: "تأتي الجداول والمشغّلون والطائرات والأسعار الحالية من استجابة المزود المختارة وتظهر مع وقت التحقق. تُعاد مراجعة التوفر والشروط النهائية قبل إنشاء الطلب. يبقى الحجز العام مغلقاً حتى الموافقة على التسجيل؛ ولا يجعل وصول الشركاء GRALMO مشغّلاً للرحلة.",
  }),
};

const enC: ConsentDict = {
  text: "I agree to the processing of my data in accordance with the",
  link: "privacy policy",
  err: "Please confirm your consent.",
};

const esC: ConsentDict = {
  text: "Acepto el tratamiento de mis datos según la",
  link: "política de privacidad",
  err: "Confirme su consentimiento.",
};

const deC: ConsentDict = {
  text: "Ich stimme der Verarbeitung meiner Daten gemäß der",
  link: "Datenschutzerklärung",
  err: "Bitte bestätigen Sie Ihre Einwilligung.",
};

const ptC: ConsentDict = {
  text: "Aceito o tratamento dos meus dados de acordo com a",
  link: "política de privacidade",
  err: "Confirme o seu consentimento.",
};

const ruC: ConsentDict = {
  text: "Я соглашаюсь с обработкой моих данных в соответствии с",
  link: "политикой конфиденциальности",
  err: "Подтвердите своё согласие.",
};

const zhC: ConsentDict = {
  text: "我同意按照",
  link: "隐私政策",
  err: "请确认您的同意。",
};

const arC: ConsentDict = {
  text: "أوافق على معالجة بياناتي وفقًا لـ",
  link: "سياسة الخصوصية",
  err: "يرجى تأكيد موافقتك.",
};

export const CONSENT: Record<Lang, ConsentDict> = {
  en: enC,
  es: esC,
  de: deC,
  pt: ptC,
  ru: ruC,
  zh: zhC,
  ar: arC,
};
