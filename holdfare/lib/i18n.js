// ─── holdfare.com – obsah v 5 jazykoch ───────────────────────────────────────
// Preklady podľa významu (nie doslovne), en = zadanie. ar je RTL.

import { countriesExtra } from "./guides-countries.js";
import { postsExtra, EXTRA_POST_SLUGS } from "./blog-extra.js";

export const LANGS = ["en", "es", "fr", "pt", "ar"];
export const RTL = new Set(["ar"]);

export const COMPANY = {
  name: "Pharmavita Bohemia s.r.o.",
  street: "Vratislavská 396/6",
  city: "181 00 Praha - Bohnice",
  country: "Czech Republic",
  ico: "23554240",
  dic: "CZ23554240",
  vat: true,
  email: "help@holdfare.com",
};

export const PLANS = [
  { key: "72h", hours: 72, price: "9.90", stripe: "STRIPE_PRICE_72H" },
  { key: "7d", hours: 168, price: "19.90", stripe: "STRIPE_PRICE_7D" },
  { key: "21d", hours: 504, price: "49.90", stripe: "STRIPE_PRICE_21D" },
];

const en = {
  langName: "English",
  nav: { flights: "Flights", how: "How it works", verify: "Verify", faq: "FAQ", terms: "Terms", order: "Get a reservation" },
  meta: { title: "HoldFare – real flight & hotel reservation holds (72 h – 21 days)", desc: "A genuine flight or hotel reservation held in your name for 72 hours, 7 or 21 days – one booking reference (PNR) for visa applications and proof of onward travel. Verifiable, not a ticket." },
  hero: {
    badge: "For visa applications and proof of onward travel",
    title: "A real booking reference – without buying a ticket",
    sub: "We create a genuine flight or hotel reservation in the traveller's name and hold it for 72 hours, 7 or 21 days. Consulates and border authorities can verify it live through us – and you keep your money until you decide to actually fly.",
    bullets: [
      "One reference – 72 hours, 7 days or 21 days",
      "Held in the airline's own reservation system",
      "Printable PDF in your inbox within 15 minutes, at any hour",
    ],
    cta: "Get a reservation",
    trust: "Free cancellation · Money-back guarantee · No hidden fees",
  },
  plans: {
    title: "Choose how long you need it held",
    sub: "One payment, nothing else, ever. No credits, no subscription.",
    per: "one-time",
    cta: "Choose",
    items: {
      "72h": { name: "72 hours", desc: "For appointments and short deadlines." },
      "7d": { name: "7 days", desc: "Covers the usual consulate waiting week." },
      "21d": { name: "21 days", desc: "Three weeks – the longest hold available anywhere." },
    },
    note: "Hotel reservation holds are available too – 7, 14 or 31 days, 20 % off when held with a flight in one payment.",
  },
  how: {
    title: "How it works",
    steps: [
      "You choose how long you need the reservation held – 72 hours, 7 days or 21 days – and pay the service fee. Nothing else, ever.",
      "We create a real reservation with the airline in the traveller's name. No ticket is issued and the airline is never paid.",
      "The itinerary with the booking reference and a printable PDF arrives in your inbox within 15 minutes, at any hour. If you told us the date you need it for, we create it the day before instead.",
      "The reference does not change for the entire period you paid for. When the hold ends, the airline releases the booking and nothing is charged.",
    ],
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      {
        q: "Is this legal?",
        a: "Yes. A reservation without a ticket is a standard industry product – airlines themselves offer fare holds. You submit a real booking made in your name; you do not submit a forged document.",
      },
      {
        q: "Will the consulate accept it?",
        a: "A reservation is the document consulates ask for as proof of onward travel. The decision is always theirs, and no service can influence it – but the booking is genuine, made in the airline's own reservation system, and verifiable through us at any time (see the next question).",
      },
      {
        q: "Can I check the reservation myself?",
        a: "Often not on the airline's website: most airlines only display reservations once a ticket is issued, so an unpaid booking is invisible there. That is normal airline behaviour, not a defect. The reliable way to verify is through us – send the booking reference to help@holdfare.com and we confirm the reservation, its route and its validity directly to you or to the authority asking.",
      },
      {
        q: "Why not just renew a shorter reservation?",
        a: "Because renewing means cancelling the old booking and creating a new one with a new reference. When a consulate checks weeks later, it looks up the number on the document you submitted – and that number no longer exists. We hold one single reference for the entire period you paid for, so the document you submit still checks out months later.",
      },
      {
        q: "What if you cannot create the reservation?",
        a: "You are refunded automatically, in full, within minutes. If a departure is too close for the airline to hold, the form tells you before you pay – never after.",
      },
      {
        q: "Can I board the flight with it?",
        a: "No. It is a reservation, not a ticket. No airline is paid, no seat is yours, and you cannot check in or board with it. To fly, buy a ticket separately.",
      },
      {
        q: "Do I need a hotel reservation too?",
        a: "Many consulates ask for one. You can hold a real hotel reservation with us for 7, 14 or 31 days – from €2.00 when held in one payment with your flight (20 % off). It is a genuine hold in the hotel's reservation system, verifiable like the flight.",
      },
      {
        q: "Is a dummy ticket accepted for a Schengen visa?",
        a: "Consulates increasingly reject edited or fake tickets. What they accept is a genuine booking reference (PNR) in your name. HoldFare creates exactly that – a real reservation in the airline's reservation system, held for 72 hours, 7 or 21 days, verifiable by the consulate at any time. It is the verifiable alternative to a risky dummy ticket.",
      },
      {
        q: "How long does the booking reference stay valid?",
        a: "You choose: 72 hours for €9.90, 7 days for €19.90 or 21 days for €49.90. The reference is held in the airline's reservation system for the whole period and can be verified at any time until the expiry date shown on your PDF itinerary. Hotel holds run for 7, 14 or 31 days.",
      },
      {
        q: "What is proof of onward travel and why is it required?",
        a: "Many countries require visitors to show that they intend to leave – an onward or return reservation. Airlines can deny boarding without it. A HoldFare hold is a real reservation in your name that satisfies this requirement without you having to buy an expensive refundable ticket upfront.",
      },
      {
        q: "How much does a flight reservation hold cost?",
        a: "A one-time fee, regardless of the number of passengers on the reservation: €9.90 (72 hours), €19.90 (7 days) or €49.90 (21 days). If we cannot create the hold, you are refunded automatically in full.",
      },
    ],
  },
  verify: {
    title: "Verify a reservation",
    sub: "Consulates, border authorities and travellers can check any HoldFare reference here, or by e-mail.",
    pnr: "Booking reference (PNR)",
    lastName: "Traveller's last name",
    btn: "Verify",
  },
  legal: {
    guaranteeTitle: "What we guarantee",
    termsIntro: "Plain terms, because they get read.",
  },
  ord: {
    tripOne: "One-way", tripRound: "Round trip",
    from: "From (airport or city)", to: "To (airport or city)",
    depart: "Departure date", ret: "Return date", retHint: "Must be after the departure date.",
    plan: "Hold length", choosePlan: "Choose how long the reference must stay valid.",
      packT: "Add a hotel at your destination (optional)",
      packHint: "Held together with your flight at 20 % off – one payment for both. Search hotels in your arrival city and pick one, or leave empty for a flight-only hold.",
      packPlanT: "Hotel hold length",
      packPlanHint: "Charged at 20 % off as part of the package.",
      heldHotel: "Hotel hold reference:",
    flight: "Flight", search: "Find flights", noFlights: "No flights on this route and date.",
    paxF: "Traveller first name", paxL: "Traveller last name",
    paxT: "Travellers", paxHint: "Everyone listed here is on the same reservation.", paxN: "Traveller", addPax: "Add another traveller", rmPax: "Remove",
    email: "E-mail (itinerary is delivered here)", phone: "Phone (optional)",
    needBy: "Needed for date (optional)", needByHint: "If set, we create the reservation the day before.",
    submit: "Continue to payment",
    errReq: "Please fill in all required fields.", errEmail: "Invalid e-mail address.",
    errDate: "Please choose a departure date.",
    errNationality: "Please select the nationality (as in the passport).",
    errNames: "Please enter the first and last name of at least one passenger (exactly as in the passport).",
    errSame: "Origin and destination must differ.",
    errClose: "Departure is too soon to hold – choose a later date or contact us.",
    errReturn: "The return date must be after the departure date.",
    doneT: "Thank you", doneTxt: "Your payment was received. The reservation with your booking reference is being created and the itinerary with a printable PDF will arrive by e-mail within 15 minutes.",
    heldT: "Reservation held", heldTxt: "Your booking reference is",
    refundedT: "Payment refunded", refundedTxt: "The airline could not hold this route and date. Your payment was refunded automatically in full.",
    pendingT: "Payment received", pendingTxt: "Your reservation is being created – the e-mail with the booking reference follows within 15 minutes.",
  },
  footer: {
    service: "Real airline reservation holds for visa applications and proof of onward travel. Not tickets – you cannot board with them.",
    contact: "Contact",
    legal: "Legal",
    rights: "All rights reserved.",
  },
};

const es = {
  langName: "Español",
  nav: { flights: "Vuelos", how: "Cómo funciona", verify: "Verificar", faq: "Preguntas", terms: "Condiciones", order: "Obtener reserva" },
  meta: { title: "HoldFare – reservas reales de vuelo y hotel (72 h – 21 días)", desc: "Una reserva de vuelo u hotel real a tu nombre durante 72 horas, 7 o 21 días – una localización (PNR) para visados y prueba de viaje de salida. Verificable, no es un billete." },
  hero: {
    badge: "Para visados y prueba de tránsito",
    title: "Un localizador real – sin comprar billete",
    sub: "Creamos una reserva de vuelo u hotel real a nombre del viajero y la mantenemos 72 horas, 7 o 21 días. Consulados y autoridades fronterizas pueden verificarla en vivo a través de nosotros, y tú conservas tu dinero hasta decidir volar de verdad.",
    bullets: [
      "Un solo localizador – 72 horas, 7 días o 21 días",
      "En el sistema de reservas de la propia aerolínea",
      "PDF imprimible en tu correo en 15 minutos, a cualquier hora",
    ],
    cta: "Obtener reserva",
    trust: "Cancelación gratuita · Garantía de reembolso · Sin costes ocultos",
  },
  plans: {
    title: "Elige cuánto tiempo la necesitas",
    sub: "Un solo pago, nada más. Sin créditos, sin suscripción.",
    per: "pago único",
    cta: "Elegir",
    items: {
      "72h": { name: "72 horas", desc: "Para citas y plazos cortos." },
      "7d": { name: "7 días", desc: "Cubre la semana habitual de espera del consulado." },
      "21d": { name: "21 días", desc: "Tres semanas: la reserva continua más larga que existe." },
    },
    note: "También hay holds de hotel – 7, 14 o 31 días, con un 20 % de descuento si se retiene junto con el vuelo en un solo pago.",
  },
  how: {
    title: "Cómo funciona",
    steps: [
      "Eliges cuánto tiempo necesitas la reserva – 72 horas, 7 días o 21 días – y pagas la tarifa del servicio. Nada más, nunca.",
      "Creamos una reserva real con la aerolínea a nombre del viajero. No se emite billete y la aerolínea nunca cobra.",
      "El itinerario con el localizador y un PDF imprimible llega a tu correo en 15 minutos, a cualquier hora. Si nos indicas la fecha para la que la necesitas, la creamos el día anterior.",
      "El localizador no cambia durante todo el periodo pagado. Al terminar, la aerolínea libera la reserva y no se cobra nada.",
    ],
  },
  faq: {
    title: "Preguntas frecuentes",
    items: [
      {
        q: "¿Es legal?",
        a: "Sí. Una reserva sin billete es un producto habitual del sector; las propias aerolíneas ofrecen retenciones de tarifa. Presentas una reserva real hecha a tu nombre, no un documento falsificado.",
      },
      {
        q: "¿El consulado la aceptará?",
        a: "La reserva es el documento que los consulados piden como prueba de tránsito. La decisión siempre es suya y ningún servicio puede influir en ella, pero la reserva es genuina, está en el sistema de la aerolínea y se puede verificar a través de nosotros en cualquier momento.",
      },
      {
        q: "¿Puedo comprobarla yo mismo?",
        a: "A menudo no en la web de la aerolínea: la mayoría solo muestra reservas una vez emitido el billete, así que una reserva sin pagar es invisible allí. Es el comportamiento normal de las aerolíneas, no un defecto. La vía fiable es a través de nosotros: envía el localizador a help@holdfare.com y confirmamos la reserva, su ruta y su validez directamente a ti o a la autoridad que lo pida.",
      },
      {
        q: "¿Por qué no renovar una reserva más corta?",
        a: "Porque renovar significa cancelar la reserva antigua y crear otra con un localizador nuevo. Cuando el consulado verifica semanas después, busca el número del documento presentado, y ese número ya no existe. Nosotros mantenemos un solo localizador durante todo el periodo pagado, así el documento que presentas sigue comprobándose meses después.",
      },
      {
        q: "¿Y si no podéis crear la reserva?",
        a: "Te devolvemos el importe automáticamente, íntegro, en minutos. Si el vuelo sale demasiado pronto para retenerlo, el formulario te lo dice antes de pagar, nunca después.",
      },
      {
        q: "¿Puedo volar con ella?",
        a: "No. Es una reserva, no un billete. La aerolínea no cobra, el asiento no es tuyo y no se puede facturar ni embarcar con ella. Para volar, compra un billete aparte.",
      },
      {
        q: "¿Necesito también reserva de hotel?",
        a: "Muchos consulados la piden. Puedes retener una reserva de hotel real con nosotros durante 7, 14 o 31 días – desde 2,00 € al retenerla en un solo pago con tu vuelo (20 % de descuento). Es un hold genuino en el sistema de reservas del hotel, verificable como el vuelo.",
      },
      {
        q: "¿Aceptan un dummy ticket para el visado Schengen?",
        a: "Los consulados rechazan cada vez más los billetes falsos o editados. Lo que aceptan es una localización de reserva (PNR) genuina a tu nombre. HoldFare crea exactamente eso: una reserva real en el sistema de la aerolínea, retenida durante 72 horas, 7 u 21 días, verificable por el consulado en cualquier momento. Es la alternativa verificable al arriesgado dummy ticket.",
      },
      {
        q: "¿Cuánto tiempo sigue válida la localización de reserva?",
        a: "Tú eliges: 72 horas por 9,90 €, 7 días por 19,90 € o 21 días por 49,90 €. La referencia se retiene en el sistema de reservas de la aerolínea durante todo el período y puede verificarse hasta la fecha de caducidad indicada en tu itinerario PDF. Los holds de hotel duran 7, 14 o 31 días.",
      },
      {
        q: "¿Qué es el comprobante de viaje de salida y por qué lo exigen?",
        a: "Muchos países exigen a los visitantes demostrar que piensan marcharse: una reserva de salida o de vuelta. Las aerolíneas pueden negar el embarque sin ella. Un hold de HoldFare es una reserva real a tu nombre que cumple este requisito sin tener que comprar por adelantado un billete reembolsable caro.",
      },
      {
        q: "¿Cuánto cuesta retener una reserva de vuelo?",
        a: "Una tarifa única, con independencia del número de pasajeros: 9,90 € (72 horas), 19,90 € (7 días) o 49,90 € (21 días). Si no podemos crear el hold, te reembolsamos el importe íntegro automáticamente.",
      },
    ],
  },
  verify: {
    title: "Verificar una reserva",
    sub: "Consulados, autoridades fronterizas y viajeros pueden comprobar cualquier localizador HoldFare aquí o por correo.",
    pnr: "Localizador (PNR)",
    lastName: "Apellido del viajero",
    btn: "Verificar",
  },
  legal: {
    guaranteeTitle: "Lo que garantizamos",
    termsIntro: "Condiciones claras, porque se leen.",
  },
  ord: {
    tripOne: "Solo ida", tripRound: "Ida y vuelta",
    from: "Origen (aeropuerto o ciudad)", to: "Destino (aeropuerto o ciudad)",
    depart: "Fecha de salida", ret: "Fecha de regreso", retHint: "Debe ser posterior a la salida.",
    plan: "Duración del bloqueo", choosePlan: "Elige cuánto tiempo debe seguir válido el localizador.",
      packT: "Añade un hotel en tu destino (opcional)",
      packHint: "Se bloquea junto con tu vuelo con un 20 % de descuento – un solo pago para ambos. Busca hoteles en tu ciudad de llegada y elige uno, o déjalo vacío para solo el vuelo.",
      packPlanT: "Duración del bloqueo del hotel",
      packPlanHint: "Se cobra con un 20 % de descuento como parte del paquete.",
      heldHotel: "Referencia del hotel:",
    flight: "Vuelo", search: "Buscar vuelos", noFlights: "No hay vuelos en esta ruta y fecha.",
    paxF: "Nombre del viajero", paxL: "Apellidos del viajero",
    paxT: "Viajeros", paxHint: "Todos los viajeros figuran en la misma reserva.", paxN: "Viajero", addPax: "Añadir otro viajero", rmPax: "Quitar",
    email: "Correo (aquí llega el itinerario)", phone: "Teléfono (opcional)",
    needBy: "Fecha de uso (opcional)", needByHint: "Si la indicas, creamos la reserva el día anterior.",
    submit: "Continuar al pago",
    errReq: "Completa todos los campos obligatorios.", errEmail: "Correo electrónico no válido.",
    errDate: "Elige una fecha de salida.",
    errNationality: "Selecciona la nacionalidad (como en el pasaporte).",
    errNames: "Introduce el nombre y los apellidos de al menos un pasajero (exactamente como en el pasaporte).",
    errSame: "El origen y el destino deben ser distintos.",
    errClose: "La salida es demasiado próxima para bloquearla – elige otra fecha o contáctanos.",
    errReturn: "La fecha de regreso debe ser posterior a la salida.",
    doneT: "Gracias", doneTxt: "Hemos recibido tu pago. La reserva con tu localizador se está creando y el itinerario con PDF imprimible llegará por correo en 15 minutos.",
    heldT: "Reserva bloqueada", heldTxt: "Tu localizador es",
    refundedT: "Pago devuelto", refundedTxt: "La aerolínea no pudo bloquear esta ruta y fecha. Tu pago se ha devuelto automáticamente e íntegramente.",
    pendingT: "Pago recibido", pendingTxt: "Tu reserva se está creando – el correo con el localizador llegará en 15 minutos.",
  },
  footer: {
    service: "Reservas aéreas reales mantenidas para visados y prueba de tránsito. No son billetes: no se puede volar con ellas.",
    contact: "Contacto",
    legal: "Legal",
    rights: "Todos los derechos reservados.",
  },
};

const fr = {
  langName: "Français",
  nav: { flights: "Vols", how: "Comment ça marche", verify: "Vérifier", faq: "Questions", terms: "Conditions", order: "Obtenir une réservation" },
  meta: { title: "HoldFare – réservations d'avion et d'hôtel réelles (72 h – 21 jours)", desc: "Une réservation de vol ou d'hôtel réelle à votre nom pendant 72 heures, 7 ou 21 jours – une référence (PNR) pour les visas et la preuve de voyage de sortie. Vérifiable, pas un billet." },
  hero: {
    badge: "Pour les visas et la preuve de transit",
    title: "Une vraie référence – sans acheter de billet",
    sub: "Nous créons une réservation de vol ou d'hôtel réelle au nom du voyageur et la maintenons 72 heures, 7 ou 21 jours. Consulats et autorités frontalières peuvent la vérifier en direct via nous – et vous gardez votre argent jusqu'à décider de vraiment partir.",
    bullets: [
      "Une seule référence – 72 heures, 7 jours ou 21 jours",
      "Dans le système de réservation de la compagnie elle-même",
      "PDF imprimable dans votre boîte mail sous 15 minutes, à toute heure",
    ],
    cta: "Obtenir une réservation",
    trust: "Annulation gratuite · Garantie de remboursement · Aucun frais caché",
  },
  plans: {
    title: "Choisissez la durée dont vous avez besoin",
    sub: "Un seul paiement, rien d'autre, jamais. Sans crédits, sans abonnement.",
    per: "paiement unique",
    cta: "Choisir",
    items: {
      "72h": { name: "72 heures", desc: "Pour les rendez-vous et les délais courts." },
      "7d": { name: "7 jours", desc: "Couvre la semaine d'attente habituelle au consulat." },
      "21d": { name: "21 jours", desc: "Trois semaines – le blocage continu le plus long qui existe." },
    },
    note: "Des holds hôtel sont aussi disponibles – 7, 14 ou 31 jours, 20 % de réduction lorsqu'ils sont retenus avec le vol en un seul paiement.",
  },
  how: {
    title: "Comment ça marche",
    steps: [
      "Vous choisissez la durée de maintien – 72 heures, 7 jours ou 21 jours – et vous payez les frais de service. Rien d'autre, jamais.",
      "Nous créons une réservation réelle chez la compagnie au nom du voyageur. Aucun billet n'est émis et la compagnie n'est jamais payée.",
      "L'itinéraire avec la référence et un PDF imprimable arrivent dans votre boîte mail sous 15 minutes, à toute heure. Si vous nous avez indiqué la date d'utilisation, nous la créons la veille.",
      "La référence ne change pas pendant toute la durée payée. À la fin du maintien, la compagnie libère la réservation et rien n'est débité.",
    ],
  },
  faq: {
    title: "Questions fréquentes",
    items: [
      {
        q: "Est-ce légal ?",
        a: "Oui. Une réservation sans billet est un produit courant du secteur ; les compagnies elles-mêmes proposent des blocages de tarif. Vous déposez une réservation réelle faite à votre nom, pas un document falsifié.",
      },
      {
        q: "Le consulat l'acceptera-t-il ?",
        a: "La réservation est le document que les consulats demandent comme preuve de transit. La décision leur appartient toujours et aucun service ne peut l'influencer – mais la réservation est authentique, elle est dans le système de la compagnie et elle est vérifiable par nous à tout moment.",
      },
      {
        q: "Puis-je vérifier la réservation moi-même ?",
        a: "Souvent pas sur le site de la compagnie : la plupart n'affichent les réservations qu'une fois le billet émis, donc une réservation non payée y est invisible. C'est le comportement normal des compagnies, pas un défaut. Le moyen fiable est de passer par nous : envoyez la référence à help@holdfare.com et nous confirmons la réservation, son trajet et sa validité directement à vous ou à l'autorité qui le demande.",
      },
      {
        q: "Pourquoi ne pas simplement renouveler une réservation plus courte ?",
        a: "Parce que renouveler, c'est annuler l'ancienne réservation et en créer une nouvelle avec une nouvelle référence. Quand le consulat vérifie des semaines plus tard, il cherche le numéro du document déposé – et ce numéro n'existe plus. Nous maintenons une seule référence pendant toute la durée payée, donc le document déposé reste vérifiable des mois plus tard.",
      },
      {
        q: "Et si vous ne pouvez pas créer la réservation ?",
        a: "Vous êtes remboursé automatiquement, intégralement, en quelques minutes. Si le départ est trop proche pour être bloqué, le formulaire vous le dit avant le paiement – jamais après.",
      },
      {
        q: "Puis-je embarquer avec ?",
        a: "Non. C'est une réservation, pas un billet. La compagnie n'est pas payée, le siège ne vous appartient pas, et on ne peut ni s'enregistrer ni embarquer avec. Pour voler, achetez un billet séparément.",
      },
      {
        q: "Ai-je aussi besoin d'une réservation d'hôtel ?",
        a: "De nombreux consulats en demandent une. Vous pouvez retenir une réservation d'hôtel réelle chez nous pendant 7, 14 ou 31 jours – dès 2,00 € lorsqu'elle est retenue en un seul paiement avec votre vol (20 % de réduction). C'est un hold authentique dans le système de réservation de l'hôtel, vérifiable comme le vol.",
      },
      {
        q: "Un dummy ticket est-il accepté pour un visa Schengen ?",
        a: "Les consulats rejettent de plus en plus les billets falsifiés ou modifiés. Ce qu'ils acceptent, c'est une véritable référence de réservation (PNR) à votre nom. HoldFare crée exactement cela – une réservation réelle dans le système de la compagnie, maintenue 72 heures, 7 ou 21 jours, vérifiable par le consulat à tout moment. C'est l'alternative vérifiable au dummy ticket risqué.",
      },
      {
        q: "Combien de temps la référence de réservation reste-t-elle valide ?",
        a: "À vous de choisir : 72 heures pour 9,90 €, 7 jours pour 19,90 € ou 21 jours pour 49,90 €. La référence est maintenue dans le système de réservation de la compagnie pendant toute la période et reste vérifiable jusqu'à la date d'expiration indiquée sur votre itinéraire PDF. Les holds hôtel durent 7, 14 ou 31 jours.",
      },
      {
        q: "Qu'est-ce que la preuve de voyage de sortie et pourquoi est-elle exigée ?",
        a: "De nombreux pays exigent des visiteurs une preuve qu'ils comptent partir – une réservation de sortie ou de retour. Les compagnies peuvent refuser l'embarquement sans elle. Un hold HoldFare est une réservation réelle à votre nom qui satisfait cette exigence sans acheter à l'avance un billet remboursable coûteux.",
      },
      {
        q: "Combien coûte la retenue d'une réservation de vol ?",
        a: "Un paiement unique, quel que soit le nombre de passagers : 9,90 € (72 heures), 19,90 € (7 jours) ou 49,90 € (21 jours). Si nous ne pouvons pas créer le hold, vous êtes remboursé intégralement et automatiquement.",
      },
    ],
  },
  verify: {
    title: "Vérifier une réservation",
    sub: "Les consulats, les autorités frontalières et les voyageurs peuvent vérifier toute référence HoldFare ici ou par e-mail.",
    pnr: "Référence (PNR)",
    lastName: "Nom du voyageur",
    btn: "Vérifier",
  },
  legal: {
    guaranteeTitle: "Ce que nous garantissons",
    termsIntro: "Des conditions claires, parce qu'on les lit.",
  },
  ord: {
    tripOne: "Aller simple", tripRound: "Aller-retour",
    from: "Départ (aéroport ou ville)", to: "Arrivée (aéroport ou ville)",
    depart: "Date de départ", ret: "Date de retour", retHint: "Doit être postérieure au départ.",
    plan: "Durée du blocage", choosePlan: "Choisissez combien de temps la référence doit rester valable.",
      packT: "Ajoutez un hôtel à votre destination (optionnel)",
      packHint: "Bloqué avec votre vol avec 20 % de réduction – un seul paiement pour les deux. Recherchez des hôtels dans votre ville d'arrivée et choisissez-en un, ou laissez vide pour le vol seul.",
      packPlanT: "Durée du blocage de l'hôtel",
      packPlanHint: "Facturé avec 20 % de réduction dans le cadre du forfait.",
      heldHotel: "Référence de l'hôtel :",
    flight: "Vol", search: "Rechercher les vols", noFlights: "Aucun vol sur cet itinéraire à cette date.",
    paxF: "Prénom du voyageur", paxL: "Nom du voyageur",
    paxT: "Voyageurs", paxHint: "Tous les voyageurs figurent sur la même réservation.", paxN: "Voyageur", addPax: "Ajouter un voyageur", rmPax: "Retirer",
    email: "E-mail (l'itinéraire arrive ici)", phone: "Téléphone (facultatif)",
    needBy: "Date d'utilisation (facultatif)", needByHint: "Si indiquée, nous créons la réservation la veille.",
    submit: "Continuer vers le paiement",
    errReq: "Veuillez remplir tous les champs obligatoires.", errEmail: "Adresse e-mail invalide.",
    errDate: "Veuillez choisir une date de départ.",
    errNationality: "Veuillez sélectionner la nationalité (comme sur le passeport).",
    errNames: "Veuillez saisir le prénom et le nom d’au moins un passager (exactement comme sur le passeport).",
    errSame: "Le départ et l'arrivée doivent être différents.",
    errClose: "Le départ est trop proche pour être bloqué – choisissez une autre date ou contactez-nous.",
    errReturn: "La date de retour doit être postérieure au départ.",
    doneT: "Merci", doneTxt: "Votre paiement est reçu. La réservation avec votre référence est en cours de création et l'itinéraire avec PDF imprimable arrivera par e-mail sous 15 minutes.",
    heldT: "Réservation bloquée", heldTxt: "Votre référence est",
    refundedT: "Paiement remboursé", refundedTxt: "La compagnie n'a pas pu bloquer cet itinéraire à cette date. Votre paiement a été remboursé automatiquement et intégralement.",
    pendingT: "Paiement reçu", pendingTxt: "Votre réservation est en cours de création – l'e-mail avec la référence suivra sous 15 minutes.",
  },
  footer: {
    service: "Véritables réservations aériennes maintenues pour les visas et la preuve de transit. Pas des billets – on ne peut pas embarquer avec.",
    contact: "Contact",
    legal: "Mentions",
    rights: "Tous droits réservés.",
  },
};

const pt = {
  langName: "Português",
  nav: { flights: "Voos", how: "Como funciona", verify: "Verificar", faq: "Perguntas", terms: "Termos", order: "Obter reserva" },
  meta: { title: "HoldFare – reservas reais de voo e hotel (72 h – 21 dias)", desc: "Uma reserva de voo ou hotel real em seu nome por 72 horas, 7 ou 21 dias – uma referência (PNR) para vistos e prova de viagem de saída. Verificável, não é uma passagem." },
  hero: {
    badge: "Para vistos e prova de trânsito",
    title: "Uma localizador real – sem comprar bilhete",
    sub: "Criamos uma reserva de voo ou hotel real em nome do viajante e mantemo-la por 72 horas, 7 ou 21 dias. Consulados e autoridades fronteiriças podem verificá-la ao vivo connosco – e você guarda o seu dinheiro até decidir voar de verdade.",
    bullets: [
      "Uma só localizador – 72 horas, 7 dias ou 21 dias",
      "No sistema de reservas da própria companhia",
      "PDF imprimível no seu e-mail em 15 minutos, a qualquer hora",
    ],
    cta: "Obter reserva",
    trust: "Cancelamento gratuito · Garantia de reembolso · Sem taxas ocultas",
  },
  plans: {
    title: "Escolha por quanto tempo precisa",
    sub: "Um único pagamento, nada mais, nunca. Sem créditos, sem subscrição.",
    per: "pagamento único",
    cta: "Escolher",
    items: {
      "72h": { name: "72 horas", desc: "Para marcações e prazos curtos." },
      "7d": { name: "7 dias", desc: "Cobre a semana habitual de espera no consulado." },
      "21d": { name: "21 dias", desc: "Três semanas: a retenção contínua mais longa que existe." },
    },
    note: "Também existem holds de hotel – 7, 14 ou 31 dias, com 20 % de desconto quando retidos juntamente com o voo num único pagamento.",
  },
  how: {
    title: "Como funciona",
    steps: [
      "Escolhe por quanto tempo precisa da reserva – 72 horas, 7 dias ou 21 dias – e paga a taxa de serviço. Nada mais, nunca.",
      "Criamos uma reserva real com a companhia em nome do viajante. Nenhum bilhete é emitido e a companhia nunca é paga.",
      "O itinerário com a localizador e um PDF imprimível chegam ao seu e-mail em 15 minutos, a qualquer hora. Se indicou a data em que precisa dela, criamo-la no dia anterior.",
      "A localizador não muda durante todo o período pago. Quando a retenção termina, a companhia liberta a reserva e nada é cobrado.",
    ],
  },
  faq: {
    title: "Perguntas frequentes",
    items: [
      {
        q: "Isto é legal?",
        a: "Sim. Uma reserva sem bilhete é um produto habitual do setor; as próprias companhias oferecem retenções de tarifa. Apresenta uma reserva real feita em seu nome, não um documento falsificado.",
      },
      {
        q: "O consulado vai aceitar?",
        a: "A reserva é o documento que os consulados pedem como prova de trânsito. A decisão é sempre deles e nenhum serviço pode influenciá-la – mas a reserva é genuína, está no sistema da companhia e é verificável connosco a qualquer momento.",
      },
      {
        q: "Posso verificar a reserva eu mesmo?",
        a: "Muitas vezes não no site da companhia: a maioria só exibe reservas depois de emitido o bilhete, por isso uma reserva não paga é invisível ali. É o comportamento normal das companhias, não um defeito. O caminho fiável é através de nós: envie a localizador para help@holdfare.com e confirmamos a reserva, a rota e a validade diretamente consigo ou com a autoridade que pedir.",
      },
      {
        q: "Porque não renovar uma reserva mais curta?",
        a: "Porque renovar significa cancelar a reserva antiga e criar uma nova com uma localizador nova. Quando o consulado verifica semanas depois, procura o número do documento apresentado – e esse número já não existe. Nós mantemos uma única localizador durante todo o período pago, por isso o documento que apresenta continua verificável meses depois.",
      },
      {
        q: "E se não conseguirem criar a reserva?",
        a: "É reembolsado automaticamente, integralmente, em minutos. Se a partida estiver demasiado próxima para reter, o formulário diz-lho antes de pagar – nunca depois.",
      },
      {
        q: "Posso embarcar com ela?",
        a: "Não. É uma reserva, não um bilhete. A companhia não é paga, o lugar não é seu e não é possível fazer check-in nem embarcar com ela. Para voar, compre um bilhete à parte.",
      },
      {
        q: "Preciso também de reserva de hotel?",
        a: "Muitos consulados pedem uma. Podes reter uma reserva de hotel real connosco durante 7, 14 ou 31 dias – desde 2,00 € quando retida num único pagamento com o teu voo (20 % de desconto). É um hold genuíno no sistema de reservas do hotel, verificável como o voo.",
      },
      {
        q: "Um dummy ticket é aceite para o visto Schengen?",
        a: "Os consulados rejeitam cada vez mais bilhetes falsificados ou editados. O que aceitam é uma referência de reserva (PNR) genuína em teu nome. A HoldFare cria exatamente isso – uma reserva real no sistema da companhia, retida durante 72 horas, 7 ou 21 dias, verificável pelo consulado a qualquer momento. É a alternativa verificável ao arriscado dummy ticket.",
      },
      {
        q: "Quanto tempo permanece válida a referência da reserva?",
        a: "Escolhes tu: 72 horas por 9,90 €, 7 dias por 19,90 € ou 21 dias por 49,90 €. A referência é retida no sistema de reservas da companhia durante todo o período e pode ser verificada até à data de validade indicada no teu itinerário PDF. Os holds de hotel duram 7, 14 ou 31 dias.",
      },
      {
        q: "O que é a prova de viagem de saída e por que é exigida?",
        a: "Muitos países exigem aos visitantes uma prova de que pretendem sair – uma reserva de saída ou de regresso. As companhias podem recusar o embarque sem ela. Um hold da HoldFare é uma reserva real em teu nome que cumpre este requisito sem teres de comprar antecipadamente um bilhete reembolsável caro.",
      },
      {
        q: "Quanto custa reter uma reserva de voo?",
        a: "Uma taxa única, independentemente do número de passageiros: 9,90 € (72 horas), 19,90 € (7 dias) ou 49,90 € (21 dias). Se não conseguirmos criar o hold, o valor é reembolsado automaticamente e na íntegra.",
      },
    ],
  },
  verify: {
    title: "Verificar uma reserva",
    sub: "Consulados, autoridades fronteiriças e viajantes podem verificar qualquer localizador HoldFare aqui ou por e-mail.",
    pnr: "Localizador (PNR)",
    lastName: "Apelido do viajante",
    btn: "Verificar",
  },
  legal: {
    guaranteeTitle: "O que garantimos",
    termsIntro: "Termos claros, porque são lidos.",
  },
  ord: {
    tripOne: "Só ida", tripRound: "Ida e volta",
    from: "Origem (aeroporto ou cidade)", to: "Destino (aeroporto ou cidade)",
    depart: "Data de partida", ret: "Data de regresso", retHint: "Tem de ser posterior à partida.",
    plan: "Duração do bloqueio", choosePlan: "Escolha por quanto tempo o localizador deve continuar válido.",
      packT: "Adicione um hotel no seu destino (opcional)",
      packHint: "Bloqueado juntamente com o seu voo a a 20 % de desconto – um único pagamento para ambos. Pesquise hotéis na sua cidade de chegada e escolha um, ou deixe vazio para apenas o voo.",
      packPlanT: "Duração do bloqueio do hotel",
      packPlanHint: "Cobrado a a 20 % de desconto como parte do pacote.",
      heldHotel: "Referência do hotel:",
    flight: "Voo", search: "Procurar voos", noFlights: "Sem voos nesta rota e data.",
    paxF: "Nome do viajante", paxL: "Apelido do viajante",
    paxT: "Viajantes", paxHint: "Todos os viajantes ficam na mesma reserva.", paxN: "Viajante", addPax: "Adicionar outro viajante", rmPax: "Remover",
    email: "E-mail (o itinerário chega aqui)", phone: "Telefone (opcional)",
    needBy: "Data de utilização (opcional)", needByHint: "Se indicada, criamos a reserva no dia anterior.",
    submit: "Continuar para o pagamento",
    errReq: "Preenche todos os campos obrigatórios.", errEmail: "Endereço de e-mail inválido.",
    errDate: "Escolhe uma data de partida.",
    errNationality: "Seleciona a nacionalidade (como no passaporte).",
    errNames: "Introduz o nome e apelido de pelo menos um passageiro (exatamente como no passaporte).",
    errSame: "A origem e o destino têm de ser diferentes.",
    errClose: "A partida é demasiado próxima para bloquear – escolhe outra data ou contacta-nos.",
    errReturn: "A data de regresso tem de ser posterior à partida.",
    doneT: "Obrigado", doneTxt: "O teu pagamento foi recebido. A reserva com o teu localizador está a ser criada e o itinerário com PDF imprimível chegará por e-mail em 15 minutos.",
    heldT: "Reserva bloqueada", heldTxt: "O teu localizador é",
    refundedT: "Pagamento reembolsado", refundedTxt: "A companhia não conseguiu bloquear esta rota e data. O teu pagamento foi reembolsado automaticamente e integralmente.",
    pendingT: "Pagamento recebido", pendingTxt: "A tua reserva está a ser criada – o e-mail com o localizador seguirá em 15 minutos.",
  },
  footer: {
    service: "Reservas aéreas reais mantidas para vistos e prova de trânsito. Não são bilhetes – não se pode embarcar com elas.",
    contact: "Contacto",
    legal: "Legal",
    rights: "Todos os direitos reservados.",
  },
};

const ar = {
  langName: "العربية",
  nav: { flights: "الطيران", how: "كيف يعمل", verify: "التحقق", faq: "الأسئلة", terms: "الشروط", order: "احجز الآن" },
  meta: { title: "HoldFare – حجوزات طيران وفنادق حقيقية (72 ساعة – 21 يومًا)", desc: "حجز طيران أو فندق حقيقي باسمك لمدة 72 ساعة أو 7 أو 21 يومًا – رقم حجز (PNR) للتأشيرات وإثبات السفر. قابل للتحقق، وليس تذكرة." },
  hero: {
    badge: "للتأشيرات وإثبات عبور الحدود",
    title: "رقم حجز حقيقي — دون شراء تذكرة",
    sub: "ننشئ حجز طيران أو فندق حقيقي باسم المسافر ونحفظه لمدة 72 ساعة أو 7 أو 21 يومًا. يمكن للقنصليات وسلطات الحدود التحقق منه مباشرة عبرنا — وأنت تحتفظ بأموالك حتى تقرر السفر فعلًا.",
    bullets: [
      "رقم واحد – 72 ساعة أو 7 أيام أو 21 يومًا",
      "في نظام حجوزات شركة الطيران نفسه",
      "ملف PDF قابل للطباعة في بريدك خلال 15 دقيقة، في أي ساعة",
    ],
    cta: "احجز الآن",
    trust: "إلغاء مجاني · ضمان استرداد الأموال · لا رسوم خفية",
  },
  plans: {
    title: "اختر المدة التي تحتاجها",
    sub: "دفعة واحدة فقط، لا شيء آخر أبدًا. لا رصيد مسبق، لا اشتراك.",
    per: "دفعة واحدة",
    cta: "اختيار",
    items: {
      "72h": { name: "72 ساعة", desc: "للمواعيد والمهلات القصيرة." },
      "7d": { name: "7 أيام", desc: "تغطي أسبوع الانتظار المعتاد في القنصلية." },
      "21d": { name: "21 يومًا", desc: "ثلاثة أسابيع – أطول فترة حجز متواصلة متوفرة على الإطلاق." },
    },
    note: "تتوفر أيضًا تحجيزات الفنادق – 7 أو 14 أو 31 يومًا، بخصم 20% عند حجزها مع الرحلة في دفعة واحدة.",
  },
  how: {
    title: "كيف يعمل",
    steps: [
      "تختار مدة الحفظ التي تحتاجها – 72 ساعة أو 7 أيام أو 21 يومًا – وتدفع رسوم الخدمة. لا شيء آخر أبدًا.",
      "ننشئ حجزًا حقيقيًا لدى شركة الطيران باسم المسافر. لا يُصدر أي تذكرة ولا تُدفع الشركة الناقلة أبدًا.",
      "يصل المسار مع رقم الحجز وملف PDF قابل للطباعة إلى بريدك خلال 15 دقيقة، في أي ساعة. إذا أخبرتنا بالتاريخ الذي تحتاجه، ننشئه في اليوم السابق.",
      "لا يتغير الرقم طوال المدة المدفوعة. وعند انتهاء الحفظ، تُفرج شركة الطيران عن الحجز ولا يُخصم شيء.",
    ],
  },
  faq: {
    title: "الأسئلة الشائعة",
    items: [
      {
        q: "هل هذا قانوني؟",
        a: "نعم. الحجز دون تذكرة منتج معتاد في القطاع؛ فشركات الطيران نفسها تقدم تجميد الأسعار. أنت تقدّم حجزًا حقيقيًا باسمك، لا مستندًا مزورًا.",
      },
      {
        q: "هل تقبله القنصلية؟",
        a: "الحجز هو المستند الذي تطلبه القنصليات كدليل على العبور. القرار قرارها دائمًا ولا يمكن لأي خدمة التأثير فيه – لكن الحجز حقيقي، وهو في نظام شركة الطيران، ويمكن التحقق منه عبرنا في أي وقت.",
      },
      {
        q: "هل يمكنني التحقق من الحجز بنفسي؟",
        a: "غالبًا لا على موقع شركة الطيران: معظم الشركات لا تعرض الحجوزات إلا بعد إصدار التذكرة، فيكون الحجز غير المدفوع غير ظاهر هناك. هذا سلوك طبيعي للشركات، وليس عيبًا. الطريق الموثوق هو عبرنا: أرسل رقم الحجز إلى help@holdfare.com ونؤكد الحجز ومساره وصلاحيته مباشرةً لك أو للجهة الطالبة.",
      },
      {
        q: "لماذا لا أجدد حجزًا أقصر؟",
        a: "لأن التجديد يعني إلغاء الحجز القديم وإنشاء حجز جديد برقم جديد. وحين تتحقق القنصلية بعد أسابيع، تبحث عن الرقم الموجود في المستند الذي قدّمته – وهذا الرقم لم يعد موجودًا. نحن نحفظ رقمًا واحدًا طوال المدة المدفوعة، فيبقى المستند الذي تقدمه قابلًا للتحقق بعد شهور.",
      },
      {
        q: "ماذا لو تعذر إنشاء الحجز؟",
        a: "تُعاد أموالك تلقائيًا وكاملةً خلال دقائق. وإذا كانت المغادرة قريبة جدًا ليتم حفظها، يخبرك النموذج بذلك قبل الدفع – لا بعده.",
      },
      {
        q: "هل يمكنني الصعود إلى الطائرة به؟",
        a: "لا. إنه حجز وليس تذكرة. الشركة الناقلة لا تُدفع، والمقعد ليس لك، ولا يمكن إنجاز إجراءات السفر أو الصعود به. للسفر، اشترِ تذكرة منفصلة.",
      },
      {
        q: "هل أحتاج أيضًا إلى حجز فندق؟",
        a: "تطلب العديد من القنصليات حجز فندق. يمكنك حجز حقيقي معنا لمدة 7 أو 14 أو 31 يومًا – ابتداءً من 2.00 يورو عند حجزه في دفعة واحدة مع رحلتك (خصم 20%). إنه حجز حقيقي في نظام حجوزات الفندق، ويمكن التحقق منه مثل الرحلة.",
      },
      {
        q: "هل يُقبل التذكرة الوهمية (dummy ticket) لتأشيرة شنغن؟",
        a: "ترفض القنصليات بشكل متزايد التذاكر المزورة أو المعدّلة. ما يقبلونه هو مرجع حجز (PNR) حقيقي باسمك. ينشئ HoldFare بالضبط ذلك – حجز حقيقي في نظام شركة الطيران، يُحجز لمدة 72 ساعة أو 7 أو 21 يومًا، ويمكن للقنصلية التحقق منه في أي وقت. إنه البديل الموثوق للتذكرة الوهمية المحفوفة بالمخاطر.",
      },
      {
        q: "كم يبقى مرجع الحجز صالحًا؟",
        a: "الخيار لك: 72 ساعة مقابل 9.90 يورو، أو 7 أيام مقابل 19.90 يورو، أو 21 يومًا مقابل 49.90 يورو. يبقى المرجع محجوزًا في نظام حجوزات شركة الطيران طوال المدة ويمكن التحقق منه في أي وقت حتى تاريخ الانتهاء المذكور في مسار رحلتك بصيغة PDF. تحجيزات الفنادق تستمر 7 أو 14 أو 31 يومًا.",
      },
      {
        q: "ما هو إثبات سفر المغادرة ولماذا يُطلب؟",
        a: "تطلب العديد من الدول من الزوار إثبات نية المغادرة – حجز مغادرة أو عودة. يمكن لشركات الطيران رفض الصعود إلى الطائرة بدونه. تحجيز HoldFare حجز حقيقي باسمك يفي بهذا الشرط دون الحاجة إلى شراء تذكرة قابلة للاسترداد مسبقًا.",
      },
      {
        q: "كم يكلف حجز تذكرة طيران؟",
        a: "رسوم لمرة واحدة، بغض النظر عن عدد المسافرين: 9.90 يورو (72 ساعة) أو 19.90 يورو (7 أيام) أو 49.90 يورو (21 يومًا). إذا تعذّر إنشاء الحجز، نعيد لك المبلغ كاملًا تلقائيًا.",
      },
    ],
  },
  verify: {
    title: "التحقق من حجز",
    sub: "يمكن للقنصليات وسلطات الحدود والمسافرين التحقق من أي رقم HoldFare هنا أو عبر البريد.",
    pnr: "رقم الحجز (PNR)",
    lastName: "اسم عائلة المسافر",
    btn: "تحقق",
  },
  legal: {
    guaranteeTitle: "ما نضمنه",
    termsIntro: "شروط واضحة، لأنها تُقرأ.",
  },
  ord: {
    tripOne: "ذهاب فقط", tripRound: "ذهاب وعودة",
    from: "من (مطار أو مدينة)", to: "إلى (مطار أو مدينة)",
    depart: "تاريخ المغادرة", ret: "تاريخ العودة", retHint: "يجب أن يكون بعد المغادرة.",
    plan: "مدة الحفظ", choosePlan: "اختر المدة التي يجب أن يبقى فيها الرقم صالحًا.",
      packT: "أضف فندقًا في وجهتك (اختياري)",
      packHint: "يُحفظ مع رحلتك بخصم 20 % – دفعة واحدة لكليهما. ابحث عن فنادق في مدينة وصولك واختر واحدًا، أو اتركه فارغًا لحفظ الطيران فقط.",
      packPlanT: "مدة حفظ الفندق",
      packPlanHint: "يُحاسب بخصم 20 % كجزء من الباقة.",
      heldHotel: "رقم حفظ الفندق:",
    flight: "الرحلة", search: "ابحث عن الرحلات", noFlights: "لا توجد رحلات على هذا المسار في هذا التاريخ.",
    paxF: "اسم المسافر", paxL: "اسم عائلة المسافر",
    paxT: "المسافرون", paxHint: "جميع المسافرين مدرجون في نفس الحجز.", paxN: "مسافر", addPax: "إضافة مسافر آخر", rmPax: "إزالة",
    email: "البريد الإلكتروني (يصل إليه المسار)", phone: "الهاتف (اختياري)",
    needBy: "تاريخ الاستخدام (اختياري)", needByHint: "إذا حددته، ننشئ الحجز في اليوم السابق.",
    submit: "المتابعة إلى الدفع",
    errReq: "يرجى تعبئة جميع الحقول المطلوبة.", errEmail: "عنوان بريد إلكتروني غير صالح.",
    errDate: "يرجى اختيار تاريخ المغادرة.",
    errNationality: "يرجى اختيار الجنسية (كما في جواز السفر).",
    errNames: "يرجى إدخال الاسم الأول واسم العائلة لمسافر واحد على الأقل (كما في جواز السفر تمامًا).",
    errSame: "يجب أن يختلف المغادرة عن الوصول.",
    errClose: "المغادرة قريبة جدًا للحفظ – اختر تاريخًا آخر أو اتصل بنا.",
    errReturn: "يجب أن يكون تاريخ العودة بعد المغادرة.",
    doneT: "شكرًا", doneTxt: "تم استلام دفعتك. جارٍ إنشاء الحجز برقمك، وسيصل المسار مع ملف PDF قابل للطباعة إلى بريدك خلال 15 دقيقة.",
    heldT: "تم حفظ الحجز", heldTxt: "رقم حجزك هو",
    refundedT: "تم استرداد الدفعة", refundedTxt: "تعذر على شركة الطيران حفظ هذا المسار في هذا التاريخ. أُعيدت دفعتك تلقائيًا وكاملةً.",
    pendingT: "تم استلام الدفعة", pendingTxt: "جارٍ إنشاء حجزك – سيصل البريد برقم الحجز خلال 15 دقيقة.",
  },
  footer: {
    service: "حجوزات طيران حقيقية محفوظة للتأشيرات وإثبات العبور. ليست تذاكر – لا يمكن الصعود بها.",
    contact: "اتصل بنا",
    legal: "قانوني",
    rights: "جميع الحقوق محفوظة.",
  },
};

export const STRINGS = { en, es, fr, pt, ar };

// ─── Hotely (fáza 2) – doplnené k existujúcim reťazcom všetkých jazykov ─────
// Návestie nav, poznámka pod cenníkom, FAQ položka o hoteloch (vždy posledná
// v poli), celá sekcia ht pre /hotels a spresnenie footera.
const hotelExtra = {
  en: {
    navHotels: "Hotels",
    plansNote: "Hotel reservation holds too – 7, 14 or 31 days from €2.00, 20 % off when held together with a flight.",
    faqQ: "Do I need a hotel reservation too?",
    faqA: "Some consulates ask for one. We hold hotel reservations too – 7, 14 or 31 days from €2.00 – and when you hold your flight with us, the hotel hold is 20 % off. See “Hotels” in the menu.",
    footerService: "Real airline and hotel reservation holds for visa applications and proof of onward travel and accommodation. Not tickets or paid stays – you cannot board or check in with them.",
    ht: {
      title: "Hotel reservation holds",
      packLabel: "with a flight hold – 20 % off",
      sub: "A genuine hotel booking held in the guest's name for 7, 14 or 31 days – for visa applications and proof of accommodation. Flat prices. It is not a paid stay: the hotel is not paid and the room is released when the hold ends.",
      city: "City", checkin: "Check-in", checkout: "Check-out",
      guests: "Guests", rooms: "Rooms", search: "Find hotels",
      noHotels: "No available hotels in this city for these dates.",
      nights: "nights", perNight: "per night", total: "stay total", unavailable: "Unavailable",
      plan: "Hold length", planHint: "One service fee, paid by card. Nothing else, ever.",
      planNote: "This is a hold reservation only – not a paid booking. The room is held in the guest's name until the hold expiry and released afterwards.",
      paxF: "Guest first name", paxL: "Guest last name",
      email: "E-mail (confirmation is delivered here)", phone: "Phone (optional)",
      flightPnr: "HoldFare flight reference (optional)",
      flightPnrHint: "Holding a flight with us? Enter its booking reference (PNR) and this hotel hold is 20 % off. We check the reference automatically.", packApplied: "Package price applied – 20 % off with your flight reference.",
      packBadge: "Package applied – hotel hold at 20 % off.",
      submit: "Create hotel hold",
      errReq: "Please fill in all required fields.", errEmail: "Invalid e-mail address.",
      errDates: "Check-out must be after check-in.", errCity: "Please find and choose a hotel first.",
      errPnr: "We could not find an active flight hold under this reference. Leave the field empty to pay the standard price, or check the reference in your flight confirmation e-mail.",
      doneT: "Hotel hold created",
      doneCode: "Your hotel hold reference is",
      heldUntil: "The room is held until",
      payT: "Payment by bank transfer",
      payTxt: "The service fee is payable by bank transfer to the account below – use the hold reference as the payment note. The hold is already active and the confirmation is on its way to your e-mail.",
      iban: "IBAN", payNote: "Payment note",
      plans: {
        "7d": { name: "7 days", desc: "€2.00 – the room is held in your name for a full week." },
        "14d": { name: "14 days", desc: "€6.00 – two weeks for applications with longer processing." },
        "31d": { name: "31 days", desc: "€8.00 – a full month, maximum coverage for slow consulates." },
      },
      verifyHint: "Verify this hold any time on the Verify page, with the reference and the guest's last name.",
    },
  },
  es: {
    navHotels: "Hoteles",
    plansNote: "También bloqueamos reservas de hotel – 7, 14 o 31 días desde 2,00 €, un 20 % de descuento junto con un vuelo.",
    faqQ: "¿Necesito también una reserva de hotel?",
    faqA: "Algunos consulados la piden. También bloqueamos reservas de hotel – 7, 14 o 31 días desde 2,00 € – y si bloqueas tu vuelo con nosotros, el hotel tiene un 20 % de descuento. Ver “Hoteles” en el menú.",
    footerService: "Reservas aéreas y de hotel reales mantenidas para visados y prueba de tránsito y alojamiento. No son billetes ni estancias pagadas: no se puede volar ni alojarse con ellas.",
    ht: {
      title: "Bloqueos de reservas de hotel",
      packLabel: "con un vuelo bloqueado – 20 % de descuento",
      sub: "Una reserva de hotel genuina a nombre del viajero, mantenida 7, 14 o 31 días – para visados y prueba de alojamiento. Precio único. No es una estancia pagada: el hotel no cobra y la habitación se libera al terminar el bloqueo.",
      city: "Ciudad", checkin: "Entrada", checkout: "Salida",
      guests: "Huéspedes", rooms: "Habitaciones", search: "Buscar hoteles",
      noHotels: "No hay hoteles disponibles en esta ciudad para estas fechas.",
      nights: "noches", perNight: "por noche", total: "total de la estancia", unavailable: "No disponible",
      plan: "Duración del bloqueo", planHint: "Una sola tarifa de servicio, pagada con tarjeta. Nada más, nunca.",
      planNote: "Esto es solo un bloqueo de reserva, no una reserva pagada. La habitación queda a nombre del viajero hasta que expira el bloqueo y después se libera.",
      paxF: "Nombre del huésped", paxL: "Apellidos del huésped",
      email: "Correo (aquí llega la confirmación)", phone: "Teléfono (opcional)",
      flightPnr: "Localizador de vuelo HoldFare (opcional)",
      flightPnrHint: "¿Tienes un vuelo bloqueado con nosotros? Introduce su localizador (PNR) y este hotel tiene un 20 % de descuento. Comprobamos el localizador automáticamente.", packApplied: "Precio de paquete aplicado: un 20 % de descuento con tu localizador de vuelo.",
      packBadge: "Paquete aplicado: hotel con un 20 % de descuento.",
      submit: "Crear bloqueo de hotel",
      errReq: "Completa todos los campos obligatorios.", errEmail: "Correo electrónico no válido.",
      errDates: "La salida debe ser posterior a la entrada.", errCity: "Busca y elige primero un hotel.",
      errPnr: "No encontramos una reserva de vuelo activa con este localizador. Déjalo vacío para pagar el precio estándar, o revísalo en el correo de confirmación de tu vuelo.",
      doneT: "Bloqueo de hotel creado",
      doneCode: "Tu localizador de hotel es",
      heldUntil: "La habitación está bloqueada hasta",
      payT: "Pago por transferencia bancaria",
      payTxt: "La tarifa del servicio se paga por transferencia a la cuenta siguiente – usa el localizador como concepto. El bloqueo ya está activo y la confirmación va en camino a tu correo.",
      iban: "IBAN", payNote: "Concepto",
      plans: {
        "7d": { name: "7 días", desc: "2,00 € – la habitación queda retenida a tu nombre una semana completa." },
        "14d": { name: "14 días", desc: "6,00 € – dos semanas para solicitudes con tramitación más larga." },
        "31d": { name: "31 días", desc: "8,00 € – un mes completo, máxima cobertura para consulados lentos." },
      },
      verifyHint: "Verifica este bloqueo cuando quieras en la página Verificar, con el localizador y el apellido del huésped.",
    },
  },
  fr: {
    navHotels: "Hôtels",
    plansNote: "Nous bloquons aussi les réservations d'hôtel – 7, 14 ou 31 jours dès 2,00 €, 20 % de réduction avec un blocage de vol.",
    faqQ: "Ai-je aussi besoin d'une réservation d'hôtel ?",
    faqA: "Certains consulats la demandent. Nous bloquons aussi les réservations d'hôtel – 7, 14 ou 31 jours dès 2,00 € – et si vous bloquez votre vol chez nous, l'hôtel coûte 20 % de moins. Voir « Hôtels » dans le menu.",
    footerService: "Véritables réservations aériennes et hôtelières maintenues pour les visas et la preuve de transit et d'hébergement. Pas des billets ni des séjours payés – on ne peut ni embarquer ni se présenter à l'hôtel avec.",
    ht: {
      title: "Blocages de réservation d'hôtel",
      packLabel: "avec un vol bloqué – 20 % de réduction",
      sub: "Une véritable réservation d'hôtel au nom du voyageur, maintenue 7, 14 ou 31 jours – pour les visas et la preuve d'hébergement. Prix unique. Ce n'est pas un séjour payé : l'hôtel n'est pas payé et la chambre est libérée à la fin du blocage.",
      city: "Ville", checkin: "Arrivée", checkout: "Départ",
      guests: "Voyageurs", rooms: "Chambres", search: "Rechercher des hôtels",
      noHotels: "Aucun hôtel disponible dans cette ville à ces dates.",
      nights: "nuits", perNight: "par nuit", total: "total du séjour", unavailable: "Indisponible",
      plan: "Durée du blocage", planHint: "Des frais de service uniques, payés par carte. Rien d'autre, jamais.",
      planNote: "Ceci est un blocage de réservation, pas une réservation payée. La chambre est tenue au nom du voyageur jusqu'à l'expiration du blocage, puis libérée.",
      paxF: "Prénom du voyageur", paxL: "Nom du voyageur",
      email: "E-mail (la confirmation arrive ici)", phone: "Téléphone (facultatif)",
      flightPnr: "Référence de vol HoldFare (facultatif)",
      flightPnrHint: "Vous bloquez un vol chez nous ? Saisissez sa référence (PNR) et cet hôtel coûte 20 % de moins. Nous vérifions la référence automatiquement.", packApplied: "Prix forfait appliqué : 20 % de réduction avec votre référence de vol.",
      packBadge: "Forfait appliqué : hôtel avec 20 % de réduction.",
      submit: "Créer le blocage hôtel",
      errReq: "Veuillez remplir tous les champs obligatoires.", errEmail: "Adresse e-mail invalide.",
      errDates: "Le départ doit être postérieur à l'arrivée.", errCity: "Cherchez et choisissez d'abord un hôtel.",
      errPnr: "Nous n'avons trouvé aucun blocage de vol actif sous cette référence. Laissez le champ vide pour payer le tarif standard, ou vérifiez-la dans l'e-mail de confirmation de votre vol.",
      doneT: "Blocage hôtel créé",
      doneCode: "Votre référence hôtel est",
      heldUntil: "La chambre est maintenue jusqu'au",
      payT: "Paiement par virement bancaire",
      payTxt: "Les frais de service se paient par virement sur le compte ci-dessous – indiquez la référence en libellé. Le blocage est déjà actif et la confirmation arrive par e-mail.",
      iban: "IBAN", payNote: "Libellé",
      plans: {
        "7d": { name: "7 jours", desc: "2,00 € – la chambre est bloquée à votre nom pendant une semaine complète." },
        "14d": { name: "14 jours", desc: "6,00 € – deux semaines pour les dossiers à traitement long." },
        "31d": { name: "31 jours", desc: "8,00 € – un mois complet, couverture maximale pour les consulats lents." },
      },
      verifyHint: "Vérifiez ce blocage à tout moment sur la page Vérifier, avec la référence et le nom du voyageur.",
    },
  },
  pt: {
    navHotels: "Hotéis",
    plansNote: "Também bloqueamos reservas de hotel – 7, 14 ou 31 dias desde 2,00 €, a 20 % de desconto com uma reserva de voo.",
    faqQ: "Preciso também de reserva de hotel?",
    faqA: "Alguns consulados pedem-na. Também bloqueamos reservas de hotel – 7, 14 ou 31 dias desde 2,00 € – e se bloquear o voo connosco, o hotel tem 20 % de desconto. Ver “Hotéis” no menu.",
    footerService: "Reservas aéreas e de hotel reais mantidas para vistos e prova de trânsito e alojamento. Não são bilhetes nem estadias pagas – não se pode embarcar nem fazer check-in com elas.",
    ht: {
      title: "Bloqueios de reservas de hotel",
      packLabel: "com um voo bloqueado – 20 % de desconto",
      sub: "Uma reserva de hotel genuína em nome do viajante, mantida 7, 14 ou 31 dias – para vistos e prova de alojamento. Preço único. Não é uma estadia paga: o hotel não recebe e o quarto é libertado quando o bloqueio termina.",
      city: "Cidade", checkin: "Check-in", checkout: "Check-out",
      guests: "Hóspedes", rooms: "Quartos", search: "Procurar hotéis",
      noHotels: "Sem hotéis disponíveis nesta cidade para estas datas.",
      nights: "noites", perNight: "por noite", total: "total da estadia", unavailable: "Indisponível",
      plan: "Duração do bloqueio", planHint: "Uma única taxa de serviço, paga por cartão. Nada mais, nunca.",
      planNote: "Isto é apenas um bloqueio de reserva, não uma reserva paga. O quarto fica em nome do viajante até o bloqueio expirar e depois é libertado.",
      paxF: "Nome do hóspede", paxL: "Apelido do hóspede",
      email: "E-mail (a confirmação chega aqui)", phone: "Telefone (opcional)",
      flightPnr: "Localizador de voo HoldFare (opcional)",
      flightPnrHint: "Tem um voo bloqueado connosco? Introduza o localizador (PNR) e este hotel tem 20 % de desconto. Verificamos o localizador automaticamente.", packApplied: "Preço de pacote aplicado: a 20 % de desconto com a referência do voo.",
      packBadge: "Pacote aplicado: hotel a a 20 % de desconto.",
      submit: "Criar bloqueio de hotel",
      errReq: "Preenche todos os campos obrigatórios.", errEmail: "Endereço de e-mail inválido.",
      errDates: "O check-out tem de ser depois do check-in.", errCity: "Procura e escolhe primeiro um hotel.",
      errPnr: "Não encontrámos uma reserva de voo ativa com este localizador. Deixe o campo vazio para pagar o preço normal, ou verifique o localizador no e-mail de confirmação do seu voo.",
      doneT: "Bloqueio de hotel criado",
      doneCode: "O teu localizador de hotel é",
      heldUntil: "O quarto está bloqueado até",
      payT: "Pagamento por transferência bancária",
      payTxt: "A taxa de serviço paga-se por transferência para a conta abaixo – usa o localizador como descrição. O bloqueio já está ativo e a confirmação a caminho do teu e-mail.",
      iban: "IBAN", payNote: "Descrição",
      plans: {
        "7d": { name: "7 dias", desc: "2,00 € – o quarto fica retido em seu nome durante uma semana completa." },
        "14d": { name: "14 dias", desc: "6,00 € – duas semanas para pedidos com processamento mais longo." },
        "31d": { name: "31 dias", desc: "8,00 € – um mês completo, cobertura máxima para consulados lentos." },
      },
      verifyHint: "Verifica este bloqueio a qualquer momento na página Verificar, com o localizador e o apelido do hóspede.",
    },
  },
  ar: {
    navHotels: "الفنادق",
    plansNote: "نحفظ أيضًا حجوزات الفنادق – 7 أو 14 أو 31 يومًا من 2,00 €، وبخصم 20 % مع حجز طيران.",
    faqQ: "هل أحتاج أيضًا إلى حجز فندق؟",
    faqA: "بعض القنصليات تطلبه. نحفظ حجوزات الفنادق أيضًا – 7 أو 14 أو 31 يومًا من 2,00 € – وإذا حفظت طيرانك لدينا، يكون الفندق بخصم 20 %. انظر «الفنادق» في القائمة.",
    footerService: "حجوزات طيران وفنادق حقيقية محفوظة للتأشيرات وإثبات العبور والإقامة. ليست تذاكر ولا إقامات مدفوعة – لا يمكن الصعود إلى الطائرة أو إتمام إجراءات الفندق بها.",
    ht: {
      title: "حفظ حجوزات الفنادق",
      packLabel: "مع حجز طيران – خصم 20 %",
      sub: "حجز فندقي حقيقي باسم المسافر، يُحفظ 7 أيام – للتأشيرات وإثبات الإقامة. سعر موحد. ليس إقامة مدفوعة: الفندق لا يُدفع وتُفرج الغرفة عند انتهاء الحفظ.",
      city: "المدينة", checkin: "تاريخ الوصول", checkout: "تاريخ المغادرة",
      guests: "النزلاء", rooms: "الغرف", search: "ابحث عن فنادق",
      noHotels: "لا توجد فنادق متاحة في هذه المدينة لهذه التواريخ.",
      nights: "ليالٍ", perNight: "لليلة", total: "إجمالي الإقامة", unavailable: "غير متاح",
      plan: "مدة الحفظ", planHint: "رسوم خدمة واحدة، تُدفع بالبطاقة. لا شيء آخر أبدًا.",
      planNote: "هذا حفظ لحجز فقط، وليس حجزًا مدفوعًا. تبقى الغرفة باسم المسافر حتى انتهاء الحفظ ثم تُفرج.",
      paxF: "اسم النزيل", paxL: "اسم عائلة النزيل",
      email: "البريد الإلكتروني (تصل إليه التأكيدات)", phone: "الهاتف (اختياري)",
      flightPnr: "رقم حجز طيران HoldFare (اختياري)",
      flightPnrHint: "لديك حجز طيران محفوظ لدينا؟ أدخل رقم الحجز (PNR) ويكون هذا الفندق بخصم 20 %. نتحقق من الرقم تلقائيًا.", packApplied: "تم تطبيق سعر الباقة – نصف السعر مع رقم حجز الطيران.",
      packBadge: "تم تطبيق الباقة: حفظ الفندق بخصم 20 %.",
      submit: "إنشاء حفظ الفندق",
      errReq: "يرجى تعبئة جميع الحقول المطلوبة.", errEmail: "عنوان بريد إلكتروني غير صالح.",
      errDates: "يجب أن يكون المغادرة بعد الوصول.", errCity: "ابحث واختر فندقًا أولًا.",
      errPnr: "لم نعثر على حجز طيران فعّال بهذا الرقم. اترك الحقل فارغًا لدفع السعر القياسي، أو تحقق من الرقم في بريد تأكيد طيرانك.",
      doneT: "تم إنشاء حفظ الفندق",
      doneCode: "رقم حجز الفندق هو",
      heldUntil: "الغرفة محفوظة حتى",
      payT: "الدفع بالتحويل البنكي",
      payTxt: "تُدفع رسوم الخدمة بالتحويل إلى الحساب أدناه – استخدم رقم الحجز في البيان. الحفظ فعّال الآن والتأكيد في طريقه إلى بريدك.",
      iban: "IBAN", payNote: "البيان",
      plans: {
        "7d": { name: "7 أيام", desc: "2,00 € – الغرفة محفوظة باسمك لمدة أسبوع كامل." },
        "14d": { name: "14 يومًا", desc: "6,00 € – أسبوعان لطلبات المعالجة الأطول." },
        "31d": { name: "31 يومًا", desc: "8,00 € – شهر كامل، تغطية قصوى للقنصليات البطيئة." },
      },
      verifyHint: "تحقق من هذا الحفظ في أي وقت من صفحة التحقق، بالرقم واسم عائلة النزيل.",
    },
  },
};

for (const l of LANGS) {
  const s = STRINGS[l];
  const h = hotelExtra[l];
  s.nav = { ...s.nav, hotels: h.navHotels };
  s.plans.note = h.plansNote;
  s.footer.service = h.footerService;
  s.ht = h.ht;
  s.ht.procTxt = {
    en: "Your payment was successful. The hotel hold is being created – your reference and confirmation PDF will arrive by e-mail within minutes.",
    es: "Tu pago se ha realizado con éxito. Estamos creando el bloqueo del hotel: recibirás la localización y el PDF de confirmación por correo en unos minutos.",
    fr: "Votre paiement a réussi. Le blocage de l'hôtel est en cours de création – votre référence et le PDF de confirmation arriveront par e-mail dans quelques minutes.",
    pt: "O seu pagamento foi bem-sucedido. O bloqueio do hotel está a ser criado – a sua referência e o PDF de confirmação chegarão por e-mail em alguns minutos.",
    ar: "تم الدفع بنجاح. يجري الآن إنشاء حفظ الفندق – سيصلك رقم الحجز وملف التأكيد PDF بالبريد خلال دقائق.",
  }[l];
  s.ht.paidBadge = {
    en: "paid by card",
    es: "pagado con tarjeta",
    fr: "payé par carte",
    pt: "pago com cartão",
    ar: "مدفوع بالبطاقة",
  }[l];
}

// ─── Formulárové polia (fáza 3) – národnosť, potvrdenie e-mailu, anti-bot ────
const formExtra = {
  en: { nationality: "Nationality", email2: "Confirm e-mail",
        errEmail2: "The e-mail addresses do not match.",
        errBot: "The form could not be processed. Please try again or write to help@holdfare.com." },
  es: { nationality: "Nacionalidad", email2: "Confirmar correo",
        errEmail2: "Las direcciones de correo no coinciden.",
        errBot: "No se pudo procesar el formulario. Inténtalo de nuevo o escríbenos a help@holdfare.com." },
  fr: { nationality: "Nationalité", email2: "Confirmer l'e-mail",
        errEmail2: "Les adresses e-mail ne correspondent pas.",
        errBot: "Le formulaire n'a pas pu être traité. Réessayez ou écrivez à help@holdfare.com." },
  pt: { nationality: "Nacionalidade", email2: "Confirmar e-mail",
        errEmail2: "Os endereços de e-mail não coincidem.",
        errBot: "Não foi possível processar o formulário. Tenta novamente ou escreve para help@holdfare.com." },
  ar: { nationality: "الجنسية", email2: "تأكيد البريد الإلكتروني",
        errEmail2: "عنوانا البريد الإلكتروني غير متطابقين.",
        errBot: "تعذر معالجة النموذج. حاول مجددًا أو راسل help@holdfare.com." },
};
for (const l of LANGS) {
  const f = formExtra[l];
  STRINGS[l].ord = { ...STRINGS[l].ord, ...f };
  STRINGS[l].ht = { ...STRINGS[l].ht, ...f };
}

// ─── Landing page v2 (fáza 4) – námornícky/zlatý redizajn, nové sekcie ────────
const homeExtra = {
  en: {
    search: { tabF: "Flights", tabH: "Hotels", tabP: "Package", phF: "City or airport code", btnF: "Search flights", btnH: "Search hotels", packNote: "Flight + hotel hold – with your flight reference the hotel is 20 % off.", packHow: "How it works: hold your flight first, then add a hotel in the same order – the 20 % discount applies automatically.", addHotel: "Add a hotel hold at 20 % off", start: "Start booking your flight now", miniCap: "Flights + Hotels" },
    heroBig: "Where to fly?",
    heroBigSub: "A real flight or hotel reservation in your name, held for 72 hours, 7 or 21 days. Verifiable by consulates and border authorities – from €9.90.",
    occ: { title: "Reservation holds for all occasions", items: ["Visa applications", "Proof of return", "Hotel holds", "Onward travel"] },
    whatis: {
      title: "What is a reservation hold?",
      p1: "A reservation hold looks like a regular airline booking and carries a real booking reference (PNR). The reservation exists in the airline's own system under the traveller's name, with the exact route and dates you need.",
      p2: "It is not a ticket: no fare is paid to the airline, no seat is confirmed for boarding, and when the hold expires the booking is released automatically. Consulates accept it because it is genuine – verifiable with us at any time during the hold.",
    },
    uses: {
      title: "What a hold is good for",
      items: [
        ["Visa applications", "The reservation consulates and visa centres (VFS, BLS) ask for with the application."],
        ["Proof of return or onward travel", "Show a verifiable booking at immigration when entering on a one-way ticket."],
        ["Passport renewal", "Expedite the process with proof of planned travel dates."],
        ["HR and leave requests", "Show your employer a real booking when asking for approved leave."],
        ["Exit visa procedures", "Required by many GCC countries before departure."],
        ["Car rental at airports", "Some rental desks ask for a return booking before handing over the keys."],
      ],
    },
    why: {
      title: "Why travellers choose HoldFare",
      items: [
        ["One reference, the whole period", "Your booking reference never changes. When a consulate checks weeks later, the number on your document still resolves to the same reservation."],
        ["Verifiable by authorities", "Consulates, embassies and border authorities can verify any reference with us by e-mail or on the Verify page."],
        ["Within 15 minutes, around the clock", "The itinerary and printable PDF land in your inbox within 15 minutes at any hour – or the day before the date you need it."],
        ["Automatic refund", "If the route cannot be held, you are refunded in full within minutes – never after the fact."],
      ],
    },
    extras: {
      title: "Other services",
      items: [
        ["Hotel holds", "Hotel reservation holds for 7, 14 or 31 days at flat prices – real properties with address, phone and map in the confirmation PDF."],
        ["Flight + hotel package", "Hold your flight with us and any hotel hold is 20 % off. One matching pair of references for the whole application."],
        ["Agencies and partners", "Approved travel and visa agencies verify and create holds through our partner API with their own key. Write to us for access."],
      ],
    },
    faq2: [
      { q: "Where are you based?", a: "HoldFare is operated by Pharmavita Bohemia s.r.o., Prague, Czech Republic. We serve customers worldwide, around the clock, in five languages." },
      { q: "Do you work with travel agencies?", a: "Yes. Approved partners – including visa agencies and ticket services – can verify references and create holds through our partner API with their own key. Write to help@holdfare.com to apply for access." },
    ],
  },
  es: {
    search: { tabF: "Vuelos", tabH: "Hoteles", tabP: "Paquete", phF: "Ciudad o código de aeropuerto", btnF: "Buscar vuelos", btnH: "Buscar hoteles", packNote: "Vuelo + hotel: con tu localizador de vuelo el hotel tiene un 20 % de descuento.", packHow: "Cómo funciona: primero bloquea tu vuelo y después añade el hotel en el mismo pedido – el 20 % de descuento se aplica automáticamente.", addHotel: "Añade un hotel con un 20 % de descuento", start: "Reserva tu vuelo ahora", miniCap: "Vuelos + Hoteles" },
    heroBig: "¿A dónde vuelas?",
    heroBigSub: "Una reserva real de vuelo u hotel a tu nombre, bloqueada durante 72 horas, 7 u 21 días. Verificable por consulados y autoridades fronterizas – desde 9,90 €.",
    occ: { title: "Reservas retenidas para toda ocasión", items: ["Solicitudes de visado", "Prueba de regreso", "Retenciones de hotel", "Tránsito"] },
    whatis: {
      title: "¿Qué es una reserva retenida?",
      p1: "Una reserva retenida parece una reserva aérea normal y lleva un localizador real (PNR). La reserva existe en el sistema de la propia aerolínea a nombre del viajero, con la ruta y las fechas exactas que necesitas.",
      p2: "No es un billete: la aerolínea no cobra, no hay asiento confirmado para volar y, al expirar, la reserva se libera automáticamente. Los consulados la aceptan porque es genuina: verificable con nosotros en cualquier momento.",
    },
    uses: {
      title: "Para qué sirve una reserva retenida",
      items: [
        ["Solicitudes de visado", "La reserva que consulados y centros de visados (VFS, BLS) piden con la solicitud."],
        ["Prueba de regreso o de tránsito", "Muestra una reserva verificable al entrar con billete de solo ida."],
        ["Renovación del pasaporte", "Agiliza el trámite con prueba de un viaje planeado."],
        ["RRHH y permisos de vacaciones", "Muestra a tu empresa una reserva real para un permiso aprobado."],
        ["Trámites de visa de salida", "Requeridos en muchos países del CCG antes de partir."],
        ["Alquiler de coches en aeropuertos", "Algunos mostradores piden una reserva de regreso antes de entregar las llaves."],
      ],
    },
    why: {
      title: "Por qué los viajeros eligen HoldFare",
      items: [
        ["Un solo localizador, todo el periodo", "Tu localizador nunca cambia. Si un consulado comprueba semanas después, el número de tu documento sigue resolviendo la misma reserva."],
        ["Verificable por las autoridades", "Consulados, embajadas y fronteras pueden verificar cualquier localizador con nosotros por correo o en la página Verificar."],
        ["En 15 minutos, a cualquier hora", "El itinerario y el PDF imprimible llegan en 15 minutos, a cualquier hora, o el día anterior a la fecha que necesitas."],
        ["Reembolso automático", "Si la ruta no se puede retener, se reembolsa íntegramente en minutos, nunca después."],
      ],
    },
    extras: {
      title: "Otros servicios",
      items: [
        ["Retenciones de hotel", "Reservas de hotel retenidas 7, 14 o 31 días por un precio único – propiedades reales con dirección, teléfono y mapa en el PDF de confirmación."],
        ["Paquete vuelo + hotel", "Retén tu vuelo con nosotros y cualquier retención de hotel tiene un 20 % de descuento. Un par de localizadores a juego para toda la solicitud."],
        ["Agencias y partners", "Las agencias de viajes y de visados autorizadas verifican y crean retenciones a través de nuestra API de partner con su propia clave. Escríbenos para acceder."],
      ],
    },
    faq2: [
      { q: "¿Dónde estáis?", a: "HoldFare lo opera Pharmavita Bohemia s.r.o., Praga, República Checa. Atendemos a clientes de todo el mundo, a cualquier hora, en cinco idiomas." },
      { q: "¿Trabajáis con agencias de viajes?", a: "Sí. Los partners autorizados – incluidas agencias de visados – pueden verificar localizadores y crear retenciones mediante nuestra API de partner con su propia clave. Escríbenos a help@holdfare.com para solicitar acceso." },
    ],
  },
  fr: {
    search: { tabF: "Vols", tabH: "Hôtels", tabP: "Forfait", phF: "Ville ou code d’aéroport", btnF: "Rechercher des vols", btnH: "Rechercher des hôtels", packNote: "Vol + hôtel : avec votre référence de vol, l'hôtel coûte 20 % de moins.", packHow: "Comment ça marche : bloquez d'abord votre vol, puis ajoutez un hôtel dans la même commande – la réduction de 20 % s'applique automatiquement.", addHotel: "Ajoutez un hôtel avec 20 % de réduction", start: "Réservez votre vol maintenant", miniCap: "Vols + Hôtels" },
    heroBig: "Où allez-vous ?",
    heroBigSub: "Une vraie réservation de vol ou d'hôtel à votre nom, bloquée pendant 72 heures, 7 ou 21 jours. Vérifiable par les consulats et autorités frontalières – dès 9,90 €.",
    occ: { title: "Des réservations retenues pour toutes les occasions", items: ["Demandes de visa", "Preuve de retour", "Retenues d'hôtel", "Transit"] },
    whatis: {
      title: "Qu'est-ce qu'une réservation retenue ?",
      p1: "Une réservation retenue ressemble à une réservation aérienne normale et porte une vraie référence (PNR). Elle existe dans le système de la compagnie elle-même au nom du voyageur, avec l'itinéraire et les dates exacts.",
      p2: "Ce n'est pas un billet : la compagnie n'est pas payée, aucun siège n'est confirmé pour l'embarquement, et à l'expiration la réservation est libérée automatiquement. Les consulats l'acceptent car elle est authentique – vérifiable chez nous à tout moment.",
    },
    uses: {
      title: "À quoi sert une réservation retenue",
      items: [
        ["Demandes de visa", "La réservation que consulats et centres de visas (VFS, BLS) exigent avec le dossier."],
        ["Preuve de retour ou de transit", "Présentez une réservation vérifiable à l'immigration avec un billet aller simple."],
        ["Renouvellement du passeport", "Accélérez la démarche avec une preuve de voyage prévu."],
        ["RH et demandes de congés", "Montrez à votre employeur une réservation réelle pour un congé approuvé."],
        ["Procédures de visa de sortie", "Exigées dans de nombreux pays du CCG avant le départ."],
        ["Location de voiture à l'aéroport", "Certains comptoirs demandent une réservation de retour avant de remettre les clés."],
      ],
    },
    why: {
      title: "Pourquoi les voyageurs choisissent HoldFare",
      items: [
        ["Une seule référence, toute la période", "Votre référence ne change jamais. Si un consulat vérifie des semaines plus tard, le numéro de votre document renvoie toujours à la même réservation."],
        ["Vérifiable par les autorités", "Consulats, ambassades et autorités frontalières peuvent vérifier toute référence avec nous par e-mail ou sur la page Vérifier."],
        ["En 15 minutes, jour et nuit", "L'itinéraire et le PDF imprimable arrivent en 15 minutes à toute heure – ou la veille de la date demandée."],
        ["Remboursement automatique", "Si l'itinéraire ne peut pas être retenu, vous êtes remboursé intégralement en quelques minutes."],
      ],
    },
    extras: {
      title: "Autres services",
      items: [
        ["Retenues d'hôtel", "Réservations d'hôtel retenues 7, 14 ou 31 jours à prix unique – de vraies adresses avec téléphone et carte dans le PDF de confirmation."],
        ["Pack vol + hôtel", "Retenez votre vol chez nous et toute retenue d'hôtel coûte 20 % de moins. Une paire de références assorties pour tout le dossier."],
        ["Agences et partenaires", "Les agences de voyages et de visas approuvées vérifient et créent des retenues via notre API partenaire avec leur propre clé. Écrivez-nous pour y accéder."],
      ],
    },
    faq2: [
      { q: "Où êtes-vous basés ?", a: "HoldFare est exploité par Pharmavita Bohemia s.r.o., Prague, République tchèque. Nous servons des clients du monde entier, jour et nuit, en cinq langues." },
      { q: "Travaillez-vous avec des agences de voyages ?", a: "Oui. Les partenaires approuvés – y compris les agences de visas – peuvent vérifier les références et créer des retenues via notre API partenaire avec leur propre clé. Écrivez à help@holdfare.com pour demander l'accès." },
    ],
  },
  pt: {
    search: { tabF: "Voos", tabH: "Hotéis", tabP: "Pacote", phF: "Cidade ou código do aeroporto", btnF: "Pesquisar voos", btnH: "Pesquisar hotéis", packNote: "Voo + hotel: com a referência do voo, o hotel tem 20 % de desconto.", packHow: "Como funciona: bloqueie primeiro o seu voo e depois adicione o hotel no mesmo pedido – o desconto de 20 % aplica-se automaticamente.", addHotel: "Adicione um hotel a a 20 % de desconto", start: "Reserve o seu voo agora", miniCap: "Voos + Hotéis" },
    heroBig: "Para onde voar?",
    heroBigSub: "Uma reserva real de voo ou hotel em seu nome, bloqueada por 72 horas, 7 ou 21 dias. Verificável pelos consulados e autoridades fronteiriças – desde 9,90 €.",
    occ: { title: "Reservas retidas para todas as ocasiões", items: ["Pedidos de visto", "Prova de regresso", "Retenções de hotel", "Trânsito"] },
    whatis: {
      title: "O que é uma reserva retida?",
      p1: "Uma reserva retida parece uma reserva aérea normal e tem uma referência real (PNR). A reserva existe no sistema da própria companhia em nome do viajante, com a rota e as datas exatas de que precisa.",
      p2: "Não é um bilhete: a companhia não é paga, não há lugar confirmado para embarcar e, ao expirar, a reserva é libertada automaticamente. Os consulados aceitam-na porque é genuína – verificável connosco a qualquer momento.",
    },
    uses: {
      title: "Para que serve uma reserva retida",
      items: [
        ["Pedidos de visto", "A reserva que consulados e centros de vistos (VFS, BLS) pedem com o processo."],
        ["Prova de regresso ou de trânsito", "Mostre uma reserva verificável ao entrar com bilhete só de ida."],
        ["Renovação do passaporte", "Agilize o processo com prova de uma viagem planeada."],
        ["RH e pedidos de férias", "Mostre ao empregador uma reserva real para férias aprovadas."],
        ["Procedimentos de visto de saída", "Exigidos em muitos países do CCG antes da partida."],
        ["Aluguer de carros no aeroporto", "Alguns balcões pedem uma reserva de regresso antes de entregar as chaves."],
      ],
    },
    why: {
      title: "Porque escolhem a HoldFare",
      items: [
        ["Uma só referência, todo o período", "A tua referência nunca muda. Se um consulado verificar semanas depois, o número do documento continua a apontar para a mesma reserva."],
        ["Verificável pelas autoridades", "Consulados, embaixadas e autoridades fronteiriças podem verificar qualquer referência connosco por e-mail ou na página Verificar."],
        ["Em 15 minutos, a qualquer hora", "O itinerário e o PDF imprimível chegam em 15 minutos, a qualquer hora, ou no dia anterior à data de que precisas."],
        ["Reembolso automático", "Se a rota não puder ser retida, és reembolsado na íntegra em minutos – nunca depois."],
      ],
    },
    extras: {
      title: "Outros serviços",
      items: [
        ["Retenções de hotel", "Reservas de hotel retidas por 7, 14 ou 31 dias a um preço único – propriedades reais com morada, telefone e mapa no PDF de confirmação."],
        ["Pacote voo + hotel", "Retém o teu voo connosco e qualquer retenção de hotel tem 20 % de desconto. Um par de referências combinadas para todo o processo."],
        ["Agências e parceiros", "As agências de viagens e de vistos aprovadas verificam e criam retenções através da nossa API de parceiro com a sua própria chave. Escreve-nos para aceder."],
      ],
    },
    faq2: [
      { q: "Onde estão sediados?", a: "A HoldFare é operada pela Pharmavita Bohemia s.r.o., Praga, República Checa. Servimos clientes em todo o mundo, a qualquer hora, em cinco línguas." },
      { q: "Trabalham com agências de viagens?", a: "Sim. Os parceiros aprovados – incluindo agências de vistos – podem verificar referências e criar retenções através da nossa API de parceiro com a sua própria chave. Escreve para help@holdfare.com para pedir acesso." },
    ],
  },
  ar: {
    search: { tabF: "الطيران", tabH: "الفنادق", tabP: "الباقة", phF: "المدينة أو رمز المطار", btnF: "ابحث عن رحلات", btnH: "ابحث عن فنادق", packNote: "طيران + فندق: مع رقم حجز طيرانك يُخصم 20 % من الفندق.", packHow: "كيف يعمل: احفظ رحلتك أولاً، ثم أضف الفندق في نفس الطلب – يُطبق خصم 20 % تلقائيًا.", addHotel: "أضف حفظ فندق بخصم 20 %", start: "احجز رحلتك الآن", miniCap: "طيران + فنادق" },
    heroBig: "إلى أين تطير؟",
    heroBigSub: "حجز طيران أو فندق حقيقي باسمك، مُعلّق لمدة 72 ساعة أو 7 أو 21 يومًا. يمكن التحقق منه عبر القنصليات وجهات الحدود – ابتداءً من 9.90 €.",
    occ: { title: "حجوزات مُعلّقة لكل المناسبات", items: ["طلبات التأشيرات", "إثبات العودة", "حجوزات الفنادق", "العبور"] },
    whatis: {
      title: "ما هو الحجز المُعلّق؟",
      p1: "الحجز المُعلّق يبدو كحجز طيران عادي ويحمل رقم حجز حقيقيًا (PNR). الحجز موجود في نظام شركة الطيران نفسه باسم المسافر، بالمسار والتواريخ المطلوبة تمامًا.",
      p2: "ليس تذكرة: لا تُدفع لشركة الطيران أي قيمة تذكرة، ولا يوجد مقعد مؤكد للصعود، وعند انتهاء المدة يُفرج عن الحجز تلقائيًا. تقبله القنصليات لأنه حقيقي – ويمكن التحقق منه لدينا في أي وقت.",
    },
    uses: {
      title: "لِمَ يُستخدم الحجز المُعلّق؟",
      items: [
        ["طلبات التأشيرات", "الحجز الذي تطلبه القنصليات ومراكز التأشيرات (VFS، BLS) مع الطلب."],
        ["إثبات العودة أو العبور", "أظهر حجزًا قابلًا للتحقق عند الدخول بتذكرة ذهاب فقط."],
        ["تجديد جواز السفر", "أسرِع الإجراء بإثبات مواعيد سفر مخططة."],
        ["الموارد البشرية والإجازات", "أظهر لجهة عملك حجزًا حقيقيًا عند طلب إجازة معتمدة."],
        ["إجراءات تأشيرة الخروج", "مطلوبة في دول مجلس التعاون الخليجي قبل المغادرة."],
        ["تأجير السيارات في المطارات", "بعض المكاتب تطلب حجز عودة قبل تسليم المفاتيح."],
      ],
    },
    why: {
      title: "لماذا يختار المسافرون HoldFare؟",
      items: [
        ["رقم واحد طوال المدة", "رقم حجزك لا يتغير أبدًا. إذا تحققت القنصلية بعد أسابيع، فالرقم في مستندك ما زال يشير إلى الحجز نفسه."],
        ["قابل للتحقق من السلطات", "يمكن للقنصليات والسفارات والسلطات الحدودية التحقق من أي رقم عبر البريد الإلكتروني أو صفحة التحقق."],
        ["خلال 15 دقيقة، على مدار الساعة", "يصل المسار وملف PDF القابل للطباعة خلال 15 دقيقة في أي ساعة – أو في اليوم السابق للتاريخ المطلوب."],
        ["استرداد تلقائي", "إذا تعذّر تعليق المسار، يُرد إليك المبلغ كاملًا خلال دقائق – لا لاحقًا أبدًا."],
      ],
    },
    extras: {
      title: "خدمات أخرى",
      items: [
        ["حجوزات الفنادق", "حجوزات فنادق مُعلّقة لمدة 7 أيام بسعر موحد – عقارات حقيقية بالعنوان والهاتف والخريطة في PDF التأكيد."],
        ["باقة طيران + فندق", "علّق رحلتك معنا وأي حجز فندق بخصم 20 %. زوج من الأرقام المتطابقة لكامل الطلب."],
        ["الوكالات والشركاء", "الوكالات السياحية ووكالات التأشيرات المعتمدة تتحقق وتنشئ الحجوزات عبر واجهة API للشركاء بمفتاحها الخاص. راسلنا للحصول على وصول."],
      ],
    },
    faq2: [
      { q: "أين مقركم؟", a: "تُشغَّل HoldFare بواسطة Pharmavita Bohemia s.r.o. في براغ، جمهورية التشيك. نخدم العملاء حول العالم، على مدار الساعة، بخمس لغات." },
      { q: "هل تعملون مع وكالات السفر؟", a: "نعم. يمكن للشركاء المعتمدين – بمن فيهم وكالات التأشيرات – التحقق من الأرقام وإنشاء الحجوزات عبر واجهة API للشركاء بمفتاحهم الخاص. اكتب إلى help@holdfare.com لطلب الوصول." },
    ],
  },
};
for (const l of LANGS) {
  const h = homeExtra[l];
  STRINGS[l].search = h.search;
  STRINGS[l].heroBig = h.heroBig;
  STRINGS[l].heroBigSub = h.heroBigSub;
  STRINGS[l].occ = h.occ;
  STRINGS[l].whatis = h.whatis;
  STRINGS[l].uses = h.uses;
  STRINGS[l].why = h.why;
  STRINGS[l].extras = h.extras;
  STRINGS[l].faq.items.push(...h.faq2);
}

// ─── Guides (fáza SEO) – návody ako samostatné indexovateľné podstránky ──────
export const GUIDE_SLUGS = ["what-is-hold", "verify-pnr", "visa-application"];

const guidesExtra = {
  en: {
    navGuides: "Guides",
    index: {
      title: "Guides",
      sub: "Short, practical guides on reservation holds: what they are, how to verify one, and how to use them for visa applications.",
    },
    items: [
      {
        slug: "what-is-hold",
        title: "What is a flight reservation hold?",
        desc: "A reservation hold looks like a normal airline booking and carries a real booking reference (PNR), but no ticket is paid. Learn how it works and why consulates accept it.",
        intro: "A flight reservation hold is a genuine booking made in your name in the airline's reservation system. It has a real booking reference (PNR), a real itinerary and real dates – but no ticket is issued and no flight is paid. The booking exists for a limited time and is released automatically afterwards.",
        sections: [
          { h: "How is it different from a ticket?", p: "With a ticket, the airline is paid a fare and a seat is allocated for you. With a hold, the reservation sits in the system without payment. You cannot board with it – it exists as proof that you have a planned itinerary, which is exactly what consulates, visa centres and border authorities ask to see." },
          { h: "Why do consulates accept it?", p: "Embassies and visa centres (VFS, BLS, TLScontact) ask for a reservation, not a paid ticket – they explicitly warn applicants not to buy a ticket before the visa is approved. A hold satisfies the requirement because it is a real, verifiable booking, and you risk nothing if the visa is refused." },
          { h: "How long does a hold last?", p: "HoldFare offers three lengths: 72 hours, 7 days and 21 days. The same booking reference stays valid for the whole period, so if the consulate checks it a week after you submitted your application, they find exactly the booking you filed." },
          { h: "What happens when the hold ends?", p: "The reservation is released automatically. You do not need to cancel anything and no airline is left unpaid – the booking simply ceases to exist. If you later need a real ticket for the same route, you buy it separately with any airline or travel agency." },
        ],
      },
      {
        slug: "verify-pnr",
        title: "How to verify a booking reference (PNR)",
        desc: "Every HoldFare reservation can be checked online by its booking reference (PNR) and last name. Here is how verification works and who can use it.",
        intro: "Every reservation HoldFare creates carries a booking reference – also called a PNR (Passenger Name Record). Anyone holding the reference and the passenger's last name can verify the booking online in a few seconds.",
        sections: [
          { h: "How to check a reservation", p: "Open the Verify page, enter the booking reference (6 characters) and the passenger's last name exactly as written in the confirmation e-mail. The result shows the route, dates, hold expiry and number of passengers." },
          { h: "Why do consulates verify reservations?", p: "Some embassies and visa centres check submitted reservations before deciding. Because a HoldFare booking is a real reservation in the airline's system, the reference in your application matches what they find – unlike screenshots or edited documents." },
          { h: "Airline websites vs. HoldFare verification", p: "Most airlines only display reservations on their own websites once a ticket number exists. A hold has no ticket number, so the airline site may not show it. That is normal – verification works through HoldFare, where the booking is held." },
          { h: "What if the check fails?", p: "Check that you typed the reference and last name exactly as in the confirmation e-mail, including hyphens and spelling. If it still fails, write to help@holdfare.com from the e-mail address used for the order." },
        ],
      },
      {
        slug: "visa-application",
        title: "Using a reservation hold for your visa application",
        desc: "Step by step: how to order a hold reservation, what to submit with your visa application, and what to watch out for so the consulate accepts it.",
        intro: "Most embassies require proof of onward travel with a visa application but explicitly tell applicants not to purchase a ticket before the visa is granted. A reservation hold solves exactly this problem. Here is the full process.",
        sections: [
          { h: "Step 1 – Order the hold before your appointment", p: "Create the reservation on HoldFare with your exact name (as written in your passport), your real route and dates that match your application. Choose the length that covers the whole processing time – up to 21 days for slower consulates." },
          { h: "Step 2 – Receive the confirmation PDF", p: "Within about 15 minutes you receive an e-mail with a printable confirmation showing the booking reference, itinerary, dates and passenger details. Some consulates want a printed copy, others accept it on a phone or tablet – bring both if unsure." },
          { h: "Step 3 – Submit it with your application", p: "Include the reservation printout in your document package at the embassy or visa centre. If the officer asks to verify it, they can check the reference through HoldFare's verification page, or contact us directly." },
          { h: "Step 4 – Match your itinerary everywhere", p: "The route and dates on the reservation must match the rest of your application: hotel bookings, invitation letters, travel insurance and your stated purpose of travel. Inconsistencies are a common reason for extra questions or refusal." },
          { h: "After the visa is decided", p: "If approved, buy your real ticket for the same route. If refused, you lost nothing – the hold simply expires and no airline was ever left unpaid. That is the entire point of a reservation instead of a ticket." },
        ],
      },
      {
        slug: "holdfare-vs-dummy-ticket",
        title: "HoldFare vs dummy tickets: what is the difference?",
        desc: "A dummy ticket is a fake or edited booking image. A HoldFare hold is a real reservation. Here is how they differ in verifiability, legality, price and risk.",
        intro: "People search for a dummy ticket when they need proof of onward travel for a visa. Two very different products hide behind that phrase: fake or edited ticket images, and genuine reservation holds. This comparison shows how they differ and why consulates treat them differently.",
        sections: [
          { h: "What is a dummy ticket?", p: "Usually a PDF or screenshot made to look like a flight booking – either generated by a template tool or edited from someone else's ticket. It has no booking reference in any airline system, or one that does not match the name. Some sellers even recycle the same reference for many customers." },
          { h: "What is a HoldFare hold?", p: "A real reservation created in the airline's reservation system in your name, with a booking reference (PNR) that can be verified at any time during the hold period – 72 hours, 7 or 21 days for flights; 7, 14 or 31 days for hotels. You receive a PDF itinerary with a QR verification code." },
          { h: "Verifiability: the decisive difference", p: "Consulates and visa centres can check a booking reference directly or through HoldFare. A fake ticket fails the first check. Submitting a forged document can also endanger the visa application itself – misrepresentation is a ground for refusal." },
          { h: "Price and risk comparison", p: "Dummy ticket generators often charge 10-25 USD for a document with zero backing. A HoldFare hold costs 9.90-49.90 EUR depending on the length, covers all passengers on one reference, and if the reservation cannot be created you are refunded automatically in full. Hotel holds start from 2.00 EUR in a package with a flight." },
          { h: "Which one should you choose?", p: "If the authority asking for proof of onward travel can verify the document – and most can – a verifiable reservation hold is the safer choice. You keep a genuine booking in your name for exactly as long as you need it, without buying a ticket." },
        ],
      },
    ],
  },

  es: {
    navGuides: "Guías",
    index: {
      title: "Guías",
      sub: "Guías prácticas y breves sobre las reservas bloqueadas: qué son, cómo verificarlas y cómo usarlas para solicitudes de visado.",
    },
    items: [
      {
        slug: "what-is-hold",
        title: "¿Qué es una reserva de vuelo bloqueada?",
        desc: "Una reserva bloqueada parece una reserva de vuelo normal y lleva una localización real (PNR), pero no se paga billete. Aprende cómo funciona y por qué los consulados la aceptan.",
        intro: "Una reserva bloqueada es una reserva real hecha a tu nombre en el sistema de reservas de la aerolínea. Tiene una localización real (PNR), un itinerario real y fechas reales, pero no se emite billete ni se paga el vuelo. La reserva existe por tiempo limitado y se libera automáticamente después.",
        sections: [
          { h: "¿En qué se diferencia de un billete?", p: "Con un billete, la aerolínea cobra una tarifa y se te asigna un asiento. Con una reserva bloqueada, la reserva está en el sistema sin pago. No puedes volar con ella: existe como prueba de que tienes un itinerario planificado, que es exactamente lo que piden los consulados, centros de visados y autoridades fronterizas." },
          { h: "¿Por qué la aceptan los consulados?", p: "Las embajadas y los centros de visados (VFS, BLS, TLScontact) piden una reserva, no un billete pagado, y advierten expresamente de no comprar el billete antes de que se apruebe el visado. Una reserva bloqueada cumple el requisito porque es una reserva real y verificable, y no arriesgas nada si te niegan el visado." },
          { h: "¿Cuánto dura una reserva bloqueada?", p: "HoldFare ofrece tres duraciones: 72 horas, 7 días y 21 días. La misma localización sigue válida durante todo el periodo, así que si el consulado la verifica una semana después, encuentra exactamente la reserva que presentaste." },
          { h: "¿Qué pasa cuando termina la reserva?", p: "La reserva se libera automáticamente. No tienes que cancelar nada ni queda ninguna aerolínea sin pagar: la reserva deja de existir. Si luego necesitas un billete real para la misma ruta, lo compras aparte con cualquier aerolínea o agencia." },
        ],
      },
      {
        slug: "verify-pnr",
        title: "Cómo verificar una localización (PNR)",
        desc: "Cada reserva de HoldFare se puede comprobar en línea con la localización (PNR) y el apellido. Así es como funciona la verificación y quién puede usarla.",
        intro: "Cada reserva que crea HoldFare lleva una localización, también llamada PNR (Passenger Name Record). Cualquiera que tenga la localización y el apellido del pasajero puede verificar la reserva en línea en pocos segundos.",
        sections: [
          { h: "Cómo comprobar una reserva", p: "Abre la página Verificar, introduce la localización (6 caracteres) y el apellido del pasajero tal como aparecen en el correo de confirmación. El resultado muestra la ruta, las fechas, la caducidad de la reserva y el número de pasajeros." },
          { h: "¿Por qué verifican los consulados las reservas?", p: "Algunas embajadas y centros de visados comprueban las reservas presentadas antes de decidir. Como una reserva de HoldFare es una reserva real en el sistema de la aerolínea, la localización de tu solicitud coincide con lo que encuentran, a diferencia de capturas de pantalla o documentos editados." },
          { h: "Webs de aerolíneas frente a la verificación de HoldFare", p: "La mayoría de las aerolíneas solo muestran las reservas en su propia web cuando ya existe un número de billete. Una reserva bloqueada no tiene número de billete, así que es normal que la web de la aerolínea no la muestre: la verificación funciona a través de HoldFare, donde se mantiene la reserva." },
          { h: "¿Y si la comprobación falla?", p: "Comprueba que escribiste la localización y el apellido exactamente como en el correo de confirmación, incluidas las tildes y la ortografía. Si sigue fallando, escribe a help@holdfare.com desde el correo usado en el pedido." },
        ],
      },
      {
        slug: "visa-application",
        title: "Usar una reserva bloqueada para tu solicitud de visado",
        desc: "Paso a paso: cómo pedir una reserva bloqueada, qué presentar con tu solicitud de visado y qué tener en cuenta para que el consulado la acepte.",
        intro: "La mayoría de las embajadas exigen prueba de viaje de salida con la solicitud de visado, pero dicen expresamente que no compres billete antes de que se conceda el visado. Una reserva bloqueada resuelve exactamente este problema. Este es el proceso completo.",
        sections: [
          { h: "Paso 1: pide la reserva antes de tu cita", p: "Crea la reserva en HoldFare con tu nombre exacto (como figura en tu pasaporte), tu ruta real y unas fechas que coincidan con tu solicitud. Elige la duración que cubra todo el tiempo de tramitación, hasta 21 días para los consulados más lentos." },
          { h: "Paso 2: recibe el PDF de confirmación", p: "En unos 15 minutos recibes un correo con una confirmación imprimible que muestra la localización, el itinerario, las fechas y los datos del pasajero. Algunos consulados quieren una copia impresa, otros aceptan el móvil o la tableta: lleva ambas si dudas." },
          { h: "Paso 3: preséntala con tu solicitud", p: "Incluye la confirmación impresa en tu paquete de documentos en la embajada o el centro de visados. Si el funcionario quiere verificarla, puede comprobar la localización en la página de verificación de HoldFare o contactarnos directamente." },
          { h: "Paso 4: que el itinerario coincida en todas partes", p: "La ruta y las fechas de la reserva deben coincidir con el resto de tu solicitud: reservas de hotel, cartas de invitación, seguro de viaje y el motivo del viaje declarado. Las inconsistencias son un motivo frecuente de preguntas extra o de denegación." },
          { h: "Después de la decisión del visado", p: "Si te lo aprueban, compra tu billete real para la misma ruta. Si te lo niegan, no pierdes nada: la reserva simplemente caduca y ninguna aerolínea quedó sin cobrar. Esa es precisamente la ventaja de una reserva frente a un billete." },
        ],
      },
      {
        slug: "holdfare-vs-dummy-ticket",
        title: "HoldFare vs billetes falsos (dummy tickets): cual es la diferencia?",
        desc: "Un dummy ticket es una imagen de reserva falsa o editada. Un hold de HoldFare es una reserva real. Asi se diferencian en verificabilidad, legalidad, precio y riesgo.",
        intro: "Mucha gente busca un dummy ticket cuando necesita un comprobante de viaje de salida para el visado. Detras de esa frase se esconden dos productos muy distintos: imagenes falsas o editadas de billetes y reservas genuinas. Esta comparacion muestra como difieren y por que los consulados los tratan de forma distinta.",
        sections: [
          { h: "Que es un dummy ticket?", p: "Normalmente un PDF o captura hecha para parecer una reserva de vuelo: generada por una plantilla o editada desde el billete de otra persona. No tiene ninguna localizacion en el sistema de ninguna aerolinea, o una que no coincide con el nombre. Algunos vendedores reciclan la misma referencia para muchos clientes." },
          { h: "Que es un hold de HoldFare?", p: "Una reserva real creada en el sistema de reservas de la aerolinea a tu nombre, con una localizacion (PNR) verificable en cualquier momento durante el periodo retenido: 72 horas, 7 u 21 dias para vuelos; 7, 14 o 31 dias para hoteles. Recibes un itinerario PDF con un codigo QR de verificacion." },
          { h: "Verificabilidad: la diferencia decisiva", p: "Los consulados y centros de visados pueden comprobar una localizacion directamente o a traves de HoldFare. Un billete falso falla en la primera comprobacion. Presentar un documento falsificado tambien puede poner en peligro la propia solicitud: la declaracion falsa es motivo de denegacion." },
          { h: "Precio y riesgo", p: "Los generadores de dummy tickets suelen cobrar 10-25 USD por un documento sin respaldo. Un hold de HoldFare cuesta de 9,90 a 49,90 EUR segun la duracion, cubre a todos los pasajeros en una sola referencia y, si la reserva no puede crearse, te reembolsamos el importe integro automaticamente. Los holds de hotel empiezan en 2,00 EUR en paquete con un vuelo." },
          { h: "Cual elegir?", p: "Si la autoridad que pide el comprobante puede verificar el documento – y la mayoria puede –, una reserva real verificable es la opcion segura. Mantienes una reserva genuina a tu nombre durante el tiempo que necesites, sin comprar un billete." },
        ],
      },
    ],
  },

  fr: {
    navGuides: "Guides",
    index: {
      title: "Guides",
      sub: "Des guides courts et pratiques sur les réservations bloquées : ce qu'elles sont, comment les vérifier et comment les utiliser pour une demande de visa.",
    },
    items: [
      {
        slug: "what-is-hold",
        title: "Qu'est-ce qu'une réservation de vol bloquée ?",
        desc: "Une réservation bloquée ressemble à une réservation normale et porte une vraie référence (PNR), mais aucun billet n'est payé. Découvrez son fonctionnement et pourquoi les consulats l'acceptent.",
        intro: "Une réservation bloquée est une réservation réelle faite à votre nom dans le système de réservation de la compagnie aérienne. Elle porte une vraie référence (PNR), un itinéraire réel et de vraies dates, mais aucun billet n'est émis et aucun vol n'est payé. La réservation existe pour une durée limitée, puis est libérée automatiquement.",
        sections: [
          { h: "En quoi est-ce différent d'un billet ?", p: "Avec un billet, la compagnie est payée et un siège vous est attribué. Avec une réservation bloquée, la réservation reste dans le système sans paiement. Vous ne pouvez pas embarquer avec : elle sert de preuve d'un itinéraire prévu, ce que demandent précisément les consulats, les centres de visas et les autorités frontalières." },
          { h: "Pourquoi les consulats l'acceptent-ils ?", p: "Les ambassades et centres de visas (VFS, BLS, TLScontact) demandent une réservation, pas un billet payé, et déconseillent explicitement d'acheter un billet avant l'approbation du visa. Une réservation bloquée remplit la condition car elle est réelle et vérifiable, et vous ne risquez rien en cas de refus." },
          { h: "Combien de temps dure une réservation bloquée ?", p: "HoldFare propose trois durées : 72 heures, 7 jours et 21 jours. La même référence reste valable pendant toute la période : si le consulat la vérifie une semaine après votre dépôt, il trouve exactement la réservation déposée." },
          { h: "Que se passe-t-il à la fin de la réservation ?", p: "La réservation est libérée automatiquement. Vous n'avez rien à annuler et aucune compagnie ne reste impayée : la réservation cesse simplement d'exister. Si vous avez ensuite besoin d'un vrai billet pour la même route, vous l'achetez séparément auprès de la compagnie ou d'une agence." },
        ],
      },
      {
        slug: "verify-pnr",
        title: "Comment vérifier une référence de réservation (PNR)",
        desc: "Chaque réservation HoldFare peut être vérifiée en ligne grâce à sa référence (PNR) et au nom du passager. Voici comment la vérification fonctionne et qui peut l'utiliser.",
        intro: "Chaque réservation créée par HoldFare porte une référence, aussi appelée PNR (Passenger Name Record). Toute personne disposant de la référence et du nom du passager peut vérifier la réservation en ligne en quelques secondes.",
        sections: [
          { h: "Comment vérifier une réservation", p: "Ouvrez la page Vérifier, saisissez la référence (6 caractères) et le nom du passager exactement comme dans l'e-mail de confirmation. Le résultat affiche l'itinéraire, les dates, l'expiration du blocage et le nombre de passagers." },
          { h: "Pourquoi les consulats vérifient-ils les réservations ?", p: "Certaines ambassades et certains centres de visas contrôlent les réservations présentées avant de décider. Comme une réservation HoldFare est une vraie réservation dans le système de la compagnie, la référence de votre dossier correspond à ce qu'ils trouvent, contrairement aux captures d'écran ou documents modifiés." },
          { h: "Sites des compagnies vs. vérification HoldFare", p: "La plupart des compagnies n'affichent les réservations sur leur propre site qu'une fois le billet émis. Un blocage n'a pas de numéro de billet : il est donc normal que le site de la compagnie ne l'affiche pas. La vérification se fait via HoldFare, où la réservation est maintenue." },
          { h: "Et si la vérification échoue ?", p: "Vérifiez d'avoir saisi la référence et le nom exactement comme dans l'e-mail de confirmation, accents et orthographe compris. Si cela échoue encore, écrivez à help@holdfare.com depuis l'adresse utilisée lors de la commande." },
        ],
      },
      {
        slug: "visa-application",
        title: "Utiliser une réservation bloquée pour votre demande de visa",
        desc: "Étape par étape : comment commander une réservation bloquée, quels documents joindre à votre demande et quoi surveiller pour que le consulat l'accepte.",
        intro: "La plupart des ambassades exigent une preuve de voyage de sortie avec la demande de visa, tout en interdisant d'acheter un billet avant l'obtention du visa. Une réservation bloquée résout exactement ce problème. Voici le déroulement complet.",
        sections: [
          { h: "Étape 1 – Commandez avant votre rendez-vous", p: "Créez la réservation sur HoldFare avec votre nom exact (comme sur votre passeport), votre itinéraire réel et des dates cohérentes avec votre demande. Choisissez la durée qui couvre tout le traitement, jusqu'à 21 jours pour les consulats lents." },
          { h: "Étape 2 – Recevez le PDF de confirmation", p: "Environ 15 minutes après, vous recevez un e-mail avec une confirmation imprimable : référence, itinéraire, dates et passagers. Certains consulats exigent une copie imprimée, d'autres acceptent le téléphone ou la tablette : prenez les deux au cas où." },
          { h: "Étape 3 – Joignez-la à votre dossier", p: "Incluez la confirmation imprimée dans votre dossier à l'ambassade ou au centre de visas. Si l'agent veut la vérifier, il peut contrôler la référence sur la page de vérification de HoldFare ou nous contacter directement." },
          { h: "Étape 4 – Cohérence de l'itinéraire partout", p: "L'itinéraire et les dates de la réservation doivent correspondre au reste de votre dossier : réservations d'hôtel, lettres d'invitation, assurance voyage et motif déclaré du voyage. Les incohérences sont une cause fréquente de questions supplémentaires ou de refus." },
          { h: "Après la décision du visa", p: "Si le visa est accordé, achetez votre vrai billet pour la même route. S'il est refusé, vous ne perdez rien : le blocage expire simplement et aucune compagnie ne reste impayée. C'est toute la raison d'être d'une réservation plutôt que d'un billet." },
        ],
      },
      {
        slug: "holdfare-vs-dummy-ticket",
        title: "HoldFare vs dummy tickets : quelle difference ?",
        desc: "Un dummy ticket est une image de reservation falsifiee ou modifiee. Un hold HoldFare est une reservation reelle. Voici les differences de verifiabilite, legalite, prix et risque.",
        intro: "On cherche un dummy ticket quand on a besoin d'une preuve de voyage de sortie pour un visa. Derriere cette expression se cachent deux produits tres differents : des images de billets falsifiees ou modifiees et de veritables reservations. Cette comparaison montre en quoi ils different et pourquoi les consulats les traitent differemment.",
        sections: [
          { h: "Qu'est-ce qu'un dummy ticket ?", p: "Generalement un PDF ou une capture concue pour ressembler a une reservation de vol – generee par un outil de modele ou modifiee a partir du billet de quelqu'un d'autre. Aucune reference n'existe dans le systeme d'une compagnie, ou elle ne correspond pas au nom. Certains vendeurs recyclent la meme reference pour de nombreux clients." },
          { h: "Qu'est-ce qu'un hold HoldFare ?", p: "Une reservation reelle creee dans le systeme de reservation de la compagnie a votre nom, avec une reference (PNR) verifiable a tout moment pendant la periode retenue – 72 heures, 7 ou 21 jours pour les vols ; 7, 14 ou 31 jours pour les hotels. Vous recevez un itineraire PDF avec un code QR de verification." },
          { h: "Verifiabilite : la difference decisive", p: "Les consulats et centres de visas peuvent verifier une reference directement ou via HoldFare. Un faux billet echoue a la premiere verification. Presenter un document falsifie peut aussi compromettre la demande elle-meme – la fausse declaration est un motif de refus." },
          { h: "Prix et risque", p: "Les generateurs de dummy tickets facturent souvent 10-25 USD pour un document sans aucun fondement. Un hold HoldFare coute de 9,90 a 49,90 EUR selon la duree, couvre tous les passagers sur une seule reference et, si la reservation ne peut pas etre creee, vous etes rembourse integralement et automatiquement. Les holds hotel commencent a 2,00 EUR en forfait avec un vol." },
          { h: "Que choisir ?", p: "Si l'autorite qui demande la preuve peut verifier le document – et la plupart le peuvent –, une reservation reelle verifiable est le choix sur. Vous gardez une reservation authentique a votre nom pour la duree exacte dont vous avez besoin, sans acheter de billet." },
        ],
      },
    ],
  },

  pt: {
    navGuides: "Guias",
    index: {
      title: "Guias",
      sub: "Guias curtos e práticos sobre reservas bloqueadas: o que são, como verificá-las e como usá-las para pedidos de visto.",
    },
    items: [
      {
        slug: "what-is-hold",
        title: "O que é uma reserva de voo bloqueada?",
        desc: "Uma reserva bloqueada parece uma reserva de voo normal e tem uma localização real (PNR), mas não se paga bilhete. Saiba como funciona e por que os consulados a aceitam.",
        intro: "Uma reserva bloqueada é uma reserva real feita em seu nome no sistema de reservas da companhia aérea. Tem uma localização real (PNR), um itinerário real e datas reais, mas não é emitido bilhete nem pago o voo. A reserva existe por tempo limitado e é libertada automaticamente depois.",
        sections: [
          { h: "Em que difere de um bilhete?", p: "Com um bilhete, a companhia recebe uma tarifa e um lugar lhe é atribuído. Com uma reserva bloqueada, a reserva fica no sistema sem pagamento. Não pode voar com ela: ela serve de prova de um itinerário planeado, que é exatamente o que os consulados, centros de vistos e autoridades fronteiriças pedem." },
          { h: "Por que os consulados a aceitam?", p: "As embaixadas e os centros de vistos (VFS, BLS, TLScontact) pedem uma reserva, não um bilhete pago, e alertam expressamente para não comprar bilhete antes da aprovação do visto. Uma reserva bloqueada cumpre o requisito porque é real e verificável, e você não arrisca nada se o visto for recusado." },
          { h: "Quanto tempo dura uma reserva bloqueada?", p: "A HoldFare oferece três durações: 72 horas, 7 dias e 21 dias. A mesma localização continua válida durante todo o período, por isso, se o consulado a verificar uma semana depois, encontra exatamente a reserva apresentada." },
          { h: "O que acontece quando a reserva termina?", p: "A reserva é libertada automaticamente. Não precisa cancelar nada e nenhuma companhia fica por pagar: a reserva deixa simplesmente de existir. Se depois precisar de um bilhete real para a mesma rota, compra-o à parte junto de qualquer companhia ou agência." },
        ],
      },
      {
        slug: "verify-pnr",
        title: "Como verificar uma localização (PNR)",
        desc: "Cada reserva HoldFare pode ser verificada online pela localização (PNR) e apelido. Veja como funciona a verificação e quem pode usá-la.",
        intro: "Cada reserva criada pela HoldFare tem uma localização, também chamada PNR (Passenger Name Record). Qualquer pessoa com a localização e o apelido do passageiro pode verificar a reserva online em poucos segundos.",
        sections: [
          { h: "Como verificar uma reserva", p: "Abra a página Verificar, introduza a localização (6 caracteres) e o apelido do passageiro exatamente como no e-mail de confirmação. O resultado mostra a rota, as datas, o fim do bloqueio e o número de passageiros." },
          { h: "Por que os consulados verificam reservas?", p: "Algumas embaixadas e centros de vistos verificam as reservas apresentadas antes de decidir. Como uma reserva HoldFare é uma reserva real no sistema da companhia, a localização no seu pedido corresponde ao que encontram, ao contrário de capturas de ecrã ou documentos editados." },
          { h: "Sites das companhias vs. verificação HoldFare", p: "A maioria das companhias só mostra as reservas no próprio site quando já existe um número de bilhete. Um bloqueio não tem número de bilhete, por isso é normal que o site da companhia não o mostre. A verificação funciona através da HoldFare, onde a reserva é mantida." },
          { h: "E se a verificação falhar?", p: "Verifique se escreveu a localização e o apelido exatamente como no e-mail de confirmação, incluindo acentos e ortografia. Se continuar a falhar, escreva para help@holdfare.com a partir do e-mail usado na encomenda." },
        ],
      },
      {
        slug: "visa-application",
        title: "Usar uma reserva bloqueada no seu pedido de visto",
        desc: "Passo a passo: como encomendar uma reserva bloqueada, o que juntar ao pedido de visto e o que ter em conta para que o consulado a aceite.",
        intro: "A maioria das embaixadas exige prova de viagem de saída com o pedido de visto, mas diz expressamente para não comprar bilhete antes da concessão do visto. Uma reserva bloqueada resolve exatamente este problema. Este é o processo completo.",
        sections: [
          { h: "Passo 1 – Encomende antes da sua marcação", p: "Crie a reserva na HoldFare com o seu nome exato (como no passaporte), a sua rota real e datas coerentes com o pedido. Escolha a duração que cubra todo o tempo de processamento, até 21 dias para os consulados mais lentos." },
          { h: "Passo 2 – Receba o PDF de confirmação", p: "Cerca de 15 minutos depois recebe um e-mail com uma confirmação imprimível com a localização, o itinerário, as datas e os passageiros. Alguns consulados querem uma cópia impressa, outros aceitam o telemóvel ou o tablet: leve os dois, se tiver dúvidas." },
          { h: "Passo 3 – Junte-a ao seu pedido", p: "Inclua a confirmação impressa no seu dossier na embaixada ou no centro de vistos. Se o funcionário quiser verificá-la, pode consultar a localização na página de verificação da HoldFare ou contactar-nos diretamente." },
          { h: "Passo 4 – Itinerário coerente em toda a parte", p: "A rota e as datas da reserva devem corresponder ao resto do pedido: reservas de hotel, cartas de convite, seguro de viagem e o motivo declarado da viagem. Incoerências são uma causa frequente de perguntas extra ou de recusa." },
          { h: "Depois da decisão do visto", p: "Se for aprovado, compre o seu bilhete real para a mesma rota. Se for recusado, não perde nada: o bloqueio expira simplesmente e nenhuma companhia ficou por receber. É exatamente essa a vantagem de uma reserva em vez de um bilhete." },
        ],
      },
      {
        slug: "holdfare-vs-dummy-ticket",
        title: "HoldFare vs bilhetes falsos (dummy tickets): qual e a diferenca?",
        desc: "Um dummy ticket e uma imagem de reserva falsa ou editada. Um hold HoldFare e uma reserva real. Eis as diferencas de verificabilidade, legalidade, preco e risco.",
        intro: "Procura-se um dummy ticket quando e precisa uma prova de viagem de saida para um visto. Esconde-se atras dessa expressao dois produtos muito diferentes: imagens falsas ou editadas de bilhetes e reservas genuinas. Esta comparacao mostra como diferem e porque e que os consulados os tratam de forma distinta.",
        sections: [
          { h: "O que e um dummy ticket?", p: "Normalmente um PDF ou captura feita para parecer uma reserva de voo – gerada por uma ferramenta de modelo ou editada a partir do bilhete de outra pessoa. Nao tem qualquer referencia no sistema de uma companhia, ou tem uma que nao corresponde ao nome. Alguns vendedores reciclam a mesma referencia para muitos clientes." },
          { h: "O que e um hold HoldFare?", p: "Uma reserva real criada no sistema de reservas da companhia em teu nome, com uma referencia (PNR) verificavel a qualquer momento durante o periodo retido – 72 horas, 7 ou 21 dias para voos; 7, 14 ou 31 dias para hoteis. Recebes um itinerario PDF com um codigo QR de verificacao." },
          { h: "Verificabilidade: a diferenca decisiva", p: "Os consulados e centros de vistos podem verificar uma referencia diretamente ou atraves da HoldFare. Um bilhete falso falha na primeira verificacao. Apresentar um documento falsificado tambem pode por em risco o proprio pedido – a falsa declaracao e motivo de recusa." },
          { h: "Preco e risco", p: "Os geradores de dummy tickets costumam cobrar 10-25 USD por um documento sem qualquer lastro. Um hold HoldFare custa de 9,90 a 49,90 EUR consoante a duracao, cobre todos os passageiros numa unica referencia e, se a reserva nao puder ser criada, es reembolsado na integra e automaticamente. Os holds de hotel comecam em 2,00 EUR em pacote com um voo." },
          { h: "Qual escolher?", p: "Se a autoridade que pede a prova pode verificar o documento – e a maioria pode –, uma reserva real verificavel e a escolha segura. Mantens uma reserva genuina em teu nome durante o tempo exato de que precisas, sem comprar um bilhete." },
        ],
      },
    ],
  },

  ar: {
    navGuides: "الأدلة",
    index: {
      title: "الأدلة",
      sub: "أدلة قصيرة وعملية عن الحجوزات المُعلّقة: ما هي، وكيفية التحقق منها، وكيفية استخدامها في طلبات التأشيرات.",
    },
    items: [
      {
        slug: "what-is-hold",
        title: "ما هو الحجز المُعلّق لرحلة طيران؟",
        desc: "الحجز المُعلّق يبدو كحجز طيران عادي ويحمل رقم حجز حقيقيًا (PNR)، لكن لا يُدفع ثمن تذكرة. تعرّف على طريقة عمله ولماذا تقبله القنصليات.",
        intro: "الحجز المُعلّق هو حجز حقيقي يُنشأ باسمك في نظام حجوزات شركة الطيران. يحمل رقم حجز حقيقيًا (PNR) ومسارًا وتواريخ حقيقية، لكن لا تُصدر تذكرة ولا يُدفع ثمن الرحلة. يبقى الحجز موجودًا لمدة محدودة ثم يُفرج عنه تلقائيًا بعدها.",
        sections: [
          { h: "ما الفرق بينه وبين التذكرة؟", p: "مع التذكرة تتقاضى شركة الطيران أجرة ويُخصص لك مقعد. أما مع الحجز المُعلّق فالحجز موجود في النظام دون دفع. لا يمكنك الصعود إلى الطائرة به، بل يثبت أن لديك مسارًا مخططًا – وهذا بالضبط ما تطلبه القنصليات ومراكز التأشيرات والسلطات الحدودية." },
          { h: "لماذا تقبله القنصليات؟", p: "تطلب السفارات ومراكز التأشيرات (VFS وBLS وTLScontact) حجزًا وليس تذكرة مدفوعة، وتحذّر صراحة من شراء التذكرة قبل الموافقة على التأشيرة. يلبي الحجز المُعلّق هذا الشرط لأنه حقيقي وقابل للتحقق، ولا تخسر شيئًا إذا رُفضت التأشيرة." },
          { h: "كم يدوم الحجز المُعلّق؟", p: "تقدم HoldFare ثلاث مدد: 72 ساعة أو 7 أيام أو 21 يومًا. يبقى رقم الحجز نفسه صالحًا طوال المدة، فإذا تحققت القنصلية بعد أسبوع وجدت بالضبط الحجز الذي قدّمته." },
          { h: "ماذا يحدث عند انتهاء الحجز؟", p: "يُفرج عن الحجز تلقائيًا. لا تحتاج إلى إلغاء أي شيء ولا تبقى أي شركة طيران غير مدفوعة: الحجز يتوقف عن الوجود ببساطة. إذا احتجت لاحقًا إلى تذكرة حقيقية لنفس المسار، تشتريها على حدة من أي شركة طيران أو وكالة سفر." },
        ],
      },
      {
        slug: "verify-pnr",
        title: "كيفية التحقق من رقم الحجز (PNR)",
        desc: "يمكن التحقق من كل حجز لدى HoldFare عبر الإنترنت برقم الحجز (PNR) واسم العائلة. إليك كيفية عمل التحقق ومن يمكنه استخدامه.",
        intro: "كل حجز تنشئه HoldFare يحمل رقم حجز، يُسمى أيضًا PNR (سجل اسم المسافر). أي شخص يملك الرقم واسم عائلة المسافر يمكنه التحقق من الحجز عبر الإنترنت خلال ثوانٍ.",
        sections: [
          { h: "كيفية التحقق من حجز", p: "افتح صفحة التحقق، أدخل رقم الحجز (6 أحرف) واسم عائلة المسافر تمامًا كما وردا في بريد التأكيد. يعرض النتيجة المسار والتواريخ وتاريخ انتهاء الحجز وعدد المسافرين." },
          { h: "لماذا تتحقق القنصليات من الحجوزات؟", p: "تتحقق بعض السفارات ومراكز التأشيرات من الحجوزات المقدمة قبل اتخاذ القرار. بما أن حجز HoldFare حقيقي في نظام شركة الطيران، فإن الرقم في طلبك يطابق ما يجدونه، على عكس لقطات الشاشة أو المستندات المعدّلة." },
          { h: "مواقع شركات الطيران مقابل تحقق HoldFare", p: "تعرض معظم شركات الطيران الحجوزات على مواقعها فقط بعد وجود رقم تذكرة. الحجز المُعلّق لا يحمل رقم تذكرة، لذا من الطبيعي ألا يظهر على موقع شركة الطيران. التحقق يتم عبر HoldFare حيث يُحفظ الحجز." },
          { h: "ماذا لو فشل التحقق؟", p: "تأكد من كتابة الرقم واسم العائلة تمامًا كما في بريد التأكيد، بما فيهما الإملاء. إذا استمر الفشل، اكتب إلى help@holdfare.com من البريد المستخدم في الطلب." },
        ],
      },
      {
        slug: "visa-application",
        title: "استخدام حجز مُعلّق في طلب التأشيرة",
        desc: "خطوة بخطوة: كيف تطلب حجزًا مُعلّقًا، وماذا تقدّم مع طلب التأشيرة، وما الذي يجب مراعاته ليقبله القنصل.",
        intro: "تطلب معظم السفارات إثبات سفر عائد مع طلب التأشيرة، لكنها تقول صراحة إلا تشتري تذكرة قبل منح التأشيرة. يحل الحجز المُعلّق هذه المشكلة تمامًا. هذا هو المسار الكامل.",
        sections: [
          { h: "الخطوة 1 – اطلب الحجز قبل موعدك", p: "أنشئ الحجز على HoldFare باسمك بالضبط كما في جواز السفر، ومسارك الحقيقي وتواريخ تتوافق مع طلبك. اختر المدة التي تغطي كامل وقت المعالجة، حتى 21 يومًا للقنصليات البطيئة." },
          { h: "الخطوة 2 – استلم ملف التأكيد PDF", p: "خلال نحو 15 دقيقة يصلك بريد بتأكيد قابل للطباعة يظهر رقم الحجز والمسار والتواريخ وبيانات المسافر. بعض القنصليات تريد نسخة مطبوعة، وأخرى تقبل الهاتف أو الجهاز اللوحي: خذ الاثنين إن لم تكن متأكدًا." },
          { h: "الخطوة 3 – قدّمه مع طلبك", p: "أرفق التأكيد المطبوع في ملف مستنداتك في السفارة أو مركز التأشيرات. إذا أراد الموظف التحقق منه، يمكنه فحص الرقم في صفحة التحقق لدى HoldFare أو التواصل معنا مباشرة." },
          { h: "الخطوة 4 – اتساق المسار في كل مكان", p: "يجب أن يطابق المسار والتواريخ في الحجز بقية طلبك: حجوزات الفنادق وخطابات الدعوة وتأمين السفر وغرض السفر المعلن. التناقضات سبب شائع للأسئلة الإضافية أو الرفض." },
          { h: "بعد قرار التأشيرة", p: "إذا وافقت، اشترِ تذكرتك الحقيقية لنفس المسار. إذا رُفضت، لا تخسر شيئًا: ينتهي الحجز ببساطة ولا تبقى أي شركة طيران غير مدفوعة. هذه هي بالضبط فائدة الحجز بدلًا من التذكرة." },
        ],
      },
      {
        slug: "holdfare-vs-dummy-ticket",
        title: "HoldFare مقابل التذاكر الوهمية: ما الفرق؟",
        desc: "التذكرة الوهمية صورة حجز مزورة أو معدّلة، أما تحجيز HoldFare فهو حجز حقيقي. إليك الفرق في القابلية للتحقق والقانونية والسعر والمخاطرة.",
        intro: "يبحث الناس عن «تذكرة وهمية» عندما يحتاجون إلى إثبات سفر مغادرة من أجل التأشيرة. خلف هذا المصطلح يختبئ منتجان مختلفان تمامًا: صور مزورة أو معدّلة للتذاكر، وتحجيزات حقيقية. هذا المقارنة يوضح الفرق بينهما ولماذا تتعامل القنصليات معهما بشكل مختلف.",
        sections: [
          { h: "ما التذكرة الوهمية؟", p: "عادةً ملف PDF أو لقطة شاشة مصممة لتبدو كحجز طيران – إما مولّدة بأداة قوالب أو معدّلة من تذكرة شخص آخر. لا يوجد لها أي مرجع في نظام أي شركة طيران، أو مرجع لا يطابق الاسم. حتى أن بعض البائعين يعيدون استخدام نفس المرجع لعدة عملاء." },
          { h: "ما تحجيز HoldFare؟", p: "حجز حقيقي يُنشأ في نظام حجوزات شركة الطيران باسمك، مع مرجع (PNR) يمكن التحقق منه في أي وقت خلال فترة الحجز – 72 ساعة أو 7 أو 21 يومًا للرحلات؛ 7 أو 14 أو 31 يومًا للفنادق. تستلم مسار رحلة PDF مع رمز QR للتحقق." },
          { h: "القابلية للتحقق: الفارق الحاسم", p: "يمكن للقنصليات ومراكز التأشيرة التحقق من المرجع مباشرة أو عبر HoldFare. التذكرة المزورة تفشل عند أول فحص. وتقديم مستند مزور قد يعرّض الطلب نفسه للخطر – فالتصريح الكاذب سبب لرفض التأشيرة." },
          { h: "السعر والمخاطرة", p: "تتقاضى أدوات التذاكر الوهمية غالبًا 10-25 دولارًا لمستند بلا أي أساس. تحجيز HoldFare يكلف من 9.90 إلى 49.90 يورو حسب المدة، ويغطي جميع المسافرين في مرجع واحد، وإذا تعذّر إنشاء الحجز نعيد لك المبلغ كاملًا تلقائيًا. تحجيزات الفنادق تبدأ من 2.00 يورو ضمن باقة مع رحلة." },
          { h: "أي واحد تختار؟", p: "إذا كانت الجهة التي تطلب الإثبات قادرة على التحقق من المستند – ومعظمها كذلك – فالحجز الحقيقي القابل للتحقق هو الخيار الآمن. تحتفظ بحجز حقيقي باسمك طوال المدة التي تحتاجها بالضبط، دون شراء تذكرة." },
        ],
      },
    ],
  },
};
for (const l of LANGS) {
  STRINGS[l].nav = { ...STRINGS[l].nav, guides: guidesExtra[l].navGuides };
  STRINGS[l].guides = guidesExtra[l];
  STRINGS[l].guides.index.read = { en: "Read", es: "Leer", fr: "Lire", pt: "Ler", ar: "اقرأ" }[l];
  // 10 krajinných sprievodcov (každý slug vo všetkých jazykoch)
  STRINGS[l].guides.items.push(...countriesExtra[l].items);
}

// ─── Blog (fáza SEO) – články pre organickú návštevnosť ─────────────────────
export const POST_SLUGS = ["onward-travel-requirements", "schengen-visa-flight-reservation", "fake-reservation-scams", ...EXTRA_POST_SLUGS];

const blogExtra = {
  en: {
    index: {
      title: "Blog",
      sub: "Travel documentation explained: onward travel rules, Schengen visa requirements and how to avoid fake reservations.",
      read: "Read",
    },
    items: [
      {
        slug: "onward-travel-requirements",
        title: "Proof of onward travel: which countries ask for it",
        desc: "Many countries require proof that you will leave again before they let you in. Here is who asks for onward travel proof and how to satisfy the rule without buying a ticket.",
        intro: "Proof of onward travel is evidence that you do not plan to stay in a country permanently: a return or onward flight reservation out of the country. Airlines check it before boarding and immigration officers can ask at the border.",
        sections: [
          { h: "What counts as proof of onward travel?", p: "A confirmed reservation for a flight, bus or boat that leaves the country within the period your visa or entry stamp allows. A flight reservation with a real booking reference (PNR) is the most widely accepted form, because officers can verify it." },
          { h: "Which countries commonly ask for it?", p: "Thailand, the Philippines, Indonesia, Peru, Colombia, Costa Rica and the United Arab Emirates are among the countries where airlines and border officers most often request onward proof. Rules change, so always check the current entry requirements of your destination before you fly." },
          { h: "When is it checked?", p: "Most often at the departure gate: if the airline lets you board without the required documents, they can be fined, so their staff check before letting you on. Some countries also verify it again on arrival at immigration." },
          { h: "How to satisfy the rule without buying a ticket", p: "Immigration wants proof of a planned departure, not proof that you paid a fare. A reservation hold gives you a genuine, verifiable booking reference for a fraction of a ticket price – and if your plans change, nothing is lost when the hold expires." },
        ],
      },
      {
        slug: "schengen-visa-flight-reservation",
        title: "Schengen visa: the flight reservation embassies actually want",
        desc: "Schengen embassies require a flight reservation with your visa application – and explicitly tell you not to buy a ticket. Here is how to get it right the first time.",
        intro: "Every Schengen visa application asks for proof of travel: a flight reservation showing your planned entry and exit from the Schengen area. Buying a real ticket is not required – and embassies warn against it, because a visa can still be refused.",
        sections: [
          { h: "What the embassy asks for", p: "A reservation document showing your name, route, dates and a booking reference. You submit it with your application at the embassy or a visa centre such as VFS Global, TLScontact or BLS. Some visa centres list a flight reservation as a mandatory document in their checklists." },
          { h: "Why you should not buy a ticket", p: "A Schengen visa can be refused for many reasons outside your control. If you bought a non-refundable ticket, a refusal leaves you with a useless fare. A reservation hold carries no such risk: it proves your itinerary and simply expires afterwards." },
          { h: "Match your whole itinerary", p: "Consular officers compare your flight reservation with your hotel bookings, insurance dates, invitation letters and the travel plan you describe in the application form. Any mismatch – different dates, different cities – raises questions. Generate everything from one consistent plan." },
          { h: "How long should the hold last?", p: "Schengen processing typically takes up to 15 calendar days, but it can stretch to 45 in individual cases or during busy periods. Choose a hold that comfortably covers the expected decision time: 7 days for fast consulates, up to 21 days for slower ones or peak season." },
        ],
      },
      {
        slug: "fake-reservation-scams",
        title: "Fake flight reservations: how to spot them before they cost you",
        desc: "Edited screenshots and invented booking references are sold all over the internet. Consulates know how to check – here is how fake reservations get caught and what a genuine one looks like.",
        intro: "Search for a dummy ticket and you will find hundreds of offers. Some are genuine reservation services; others sell edited templates or random booking references that were never made in any airline system. Submitting those can end a visa application on the spot.",
        sections: [
          { h: "How fake reservations are made", p: "The crude versions are edited screenshots or PDFs with a made-up six-letter reference. Slightly better ones reuse a reference from someone else's real booking – which shows a different name and route the moment an officer checks it." },
          { h: "How consulates catch them", p: "A booking reference is checked against the airline's reservation system in seconds. Verification can be done by the visa centre itself, the embassy, or the airline when you later try to use the document. Name, route and dates must all match your application." },
          { h: "What a genuine hold looks like", p: "A real reservation hold is created in the airline's own reservation system in the traveller's name, with the exact route and dates. You receive a confirmation with the reference, and anyone holding the reference and your last name can verify the booking online at any time." },
          { h: "How to protect yourself", p: "Before paying any service, check that the booking can be verified independently – by you, not just by them. A verifiable reference, clear company details and a real support e-mail are the minimum. If the price looks like a fantasy and there is nothing to verify, walk away." },
        ],
      },
    ],
  },

  es: {
    index: {
      title: "Blog",
      sub: "Documentación de viaje explicada: reglas de viaje de salida, requisitos del visado Schengen y cómo evitar reservas falsas.",
      read: "Leer",
    },
    items: [
      {
        slug: "onward-travel-requirements",
        title: "Prueba de viaje de salida: qué países la piden",
        desc: "Muchos países exigen una prueba de que volverás a salir antes de dejarte entrar. Aquí explicamos quién pide esta prueba y cómo cumplirla sin comprar un billete.",
        intro: "La prueba de viaje de salida es la evidencia de que no piensas quedarte en un país de forma permanente: una reserva de vuelo de salida o de regreso. Las aerolíneas la comprueban antes del embarque y los agentes de inmigración pueden pedirla en la frontera.",
        sections: [
          { h: "¿Qué vale como prueba de viaje de salida?", p: "Una reserva confirmada de un vuelo, autobús o barco que salga del país dentro del plazo que permite tu visado o sello de entrada. Una reserva de vuelo con una localización real (PNR) es la forma más aceptada, porque los agentes pueden verificarla." },
          { h: "¿Qué países la piden con más frecuencia?", p: "Tailandia, Filipinas, Indonesia, Perú, Colombia, Costa Rica y los Emiratos Árabes Unidos están entre los países donde las aerolíneas y los agentes fronterizos la solicitan más a menudo. Las normas cambian: consulta siempre los requisitos de entrada vigentes de tu destino antes de volar." },
          { h: "¿Cuándo se comprueba?", p: "Lo más habitual es en la puerta de embarque: si la aerolínea te deja subir sin los documentos exigidos, puede ser multada, así que su personal lo revisa antes. Algunos países vuelven a comprobarlo al llegar, en inmigración." },
          { h: "Cómo cumplir la norma sin comprar un billete", p: "La inmigración quiere prueba de una salida planificada, no de que pagaste una tarifa. Una reserva bloqueada te da una localización real y verificable por una fracción del precio del billete, y si tus planes cambian, no pierdes nada cuando la reserva caduca." },
        ],
      },
      {
        slug: "schengen-visa-flight-reservation",
        title: "Visado Schengen: la reserva de vuelo que realmente quieren las embajadas",
        desc: "Las embajadas Schengen exigen una reserva de vuelo con tu solicitud de visado y te dicen expresamente que no compres billete. Así se hace bien a la primera.",
        intro: "Toda solicitud de visado Schengen pide una prueba de viaje: una reserva de vuelo que muestre tu entrada y salida planificadas del espacio Schengen. No hace falta comprar un billete real, y las embajadas advierten contra ello, porque el visado aún puede ser denegado.",
        sections: [
          { h: "Qué pide la embajada", p: "Un documento de reserva con tu nombre, ruta, fechas y una localización. Se presenta con tu solicitud en la embajada o en un centro de visados como VFS Global, TLScontact o BLS. Algunos centros incluyen la reserva de vuelo como documento obligatorio en sus listas." },
          { h: "Por qué no deberías comprar un billete", p: "Un visado Schengen puede ser denegado por muchos motivos ajenos a tu control. Si compraste un billete no reembolsable, la denegación te deja con una tarifa inservible. Una reserva bloqueada no corre ese riesgo: acredita tu itinerario y simplemente caduca después." },
          { h: "Que todo el itinerario coincida", p: "Los funcionarios consulares comparan tu reserva de vuelo con tus reservas de hotel, las fechas del seguro, las cartas de invitación y el plan de viaje que describes en el formulario. Cualquier discrepancia – fechas o ciudades distintas – genera preguntas. Genera todo a partir de un mismo plan coherente." },
          { h: "¿Cuánto debería durar la reserva?", p: "La tramitación Schengen suele tardar hasta 15 días naturales, pero puede alargarse hasta 45 en casos individuales o en temporada alta. Elige una duración que cubra con holgura el tiempo de decisión: 7 días para consulados rápidos, hasta 21 para los lentos o en temporada alta." },
        ],
      },
      {
        slug: "fake-reservation-scams",
        title: "Reservas de vuelo falsas: cómo detectarlas antes de que te cuesten caro",
        desc: "Capturas de pantalla editadas y localizaciones inventadas se venden por todo internet. Los consulados saben comprobarlas: así se descubren las reservas falsas y cómo es una auténtica.",
        intro: "Si buscas un billete ficticio, encontrarás cientos de ofertas. Algunas son servicios de reserva genuinos; otras venden plantillas editadas o localizaciones aleatorias que nunca existieron en ningún sistema de aerolínea. Presentarlas puede tumbar una solicitud de visado en el acto.",
        sections: [
          { h: "Cómo se fabrican las reservas falsas", p: "Las versiones más burdas son capturas o PDFs editados con una referencia inventada de seis letras. Las algo mejores reutilizan la referencia de la reserva real de otra persona, que muestra un nombre y una ruta distintos en cuanto un funcionario la consulta." },
          { h: "Cómo las descubren los consulados", p: "Comprobar una localización en el sistema de reservas de la aerolínea lleva segundos. La verificación puede hacerla el propio centro de visados, la embajada o la aerolínea cuando intentes usar el documento. Nombre, ruta y fechas deben coincidir con tu solicitud." },
          { h: "Cómo es una reserva bloqueada auténtica", p: "Una reserva bloqueada real se crea en el propio sistema de reservas de la aerolínea, a nombre del viajero, con la ruta y las fechas exactas. Recibes una confirmación con la referencia, y cualquiera que tenga la referencia y tu apellido puede verificarla en línea en cualquier momento." },
          { h: "Cómo protegerte", p: "Antes de pagar a ningún servicio, comprueba que la reserva se puede verificar de forma independiente – tú mismo, no solo ellos. Una referencia verificable, unos datos de empresa claros y un correo de soporte real son lo mínimo. Si el precio parece de fantasía y no hay nada que verificar, aléjate." },
        ],
      },
    ],
  },

  fr: {
    index: {
      title: "Blog",
      sub: "Les documents de voyage expliqués : règles de sortie du territoire, exigences du visa Schengen et comment éviter les fausses réservations.",
      read: "Lire",
    },
    items: [
      {
        slug: "onward-travel-requirements",
        title: "Preuve de sortie du territoire : quels pays l'exigent",
        desc: "De nombreux pays exigent une preuve que vous repartirez avant de vous laisser entrer. Voici qui demande cette preuve et comment la fournir sans acheter de billet.",
        intro: "La preuve de sortie du territoire atteste que vous ne comptez pas rester définitivement dans un pays : une réservation de vol retour ou de continuation. Les compagnies la vérifient avant l'embarquement et les agents de l'immigration peuvent la demander à la frontière.",
        sections: [
          { h: "Qu'est-ce qui vaut comme preuve de sortie ?", p: "Une réservation confirmée pour un vol, un bus ou un bateau quittant le pays dans la durée permise par votre visa ou votre tampon d'entrée. Une réservation de vol avec une vraie référence (PNR) est la forme la plus acceptée, car les agents peuvent la vérifier." },
          { h: "Quels pays la demandent le plus souvent ?", p: "La Thaïlande, les Philippines, l'Indonésie, le Pérou, la Colombie, le Costa Rica et les Émirats arabes unis comptent parmi les pays où compagnies et agents frontaliers la réclament le plus. Les règles changent : vérifiez toujours les conditions d'entrée en vigueur de votre destination avant de partir." },
          { h: "Quand est-elle contrôlée ?", p: "Le plus souvent à la porte d'embarquement : si la compagnie vous laisse monter sans les documents exigés, elle risque une amende, donc son personnel vérifie avant. Certains pays la contrôlent aussi à l'arrivée, à l'immigration." },
          { h: "Comment la fournir sans acheter de billet", p: "L'immigration veut une preuve d'un départ planifié, pas la preuve que vous avez payé une tarif. Une réservation bloquée vous donne une référence réelle et vérifiable pour une fraction du prix du billet – et si vos projets changent, rien n'est perdu quand le blocage expire." },
        ],
      },
      {
        slug: "schengen-visa-flight-reservation",
        title: "Visa Schengen : la réservation de vol que les ambassades veulent vraiment",
        desc: "Les ambassades Schengen exigent une réservation de vol avec votre demande de visa – et vous disent explicitement de ne pas acheter de billet. Voici comment réussir du premier coup.",
        intro: "Toute demande de visa Schengen exige une preuve de voyage : une réservation de vol montrant votre entrée et votre sortie planifiées de l'espace Schengen. Aucun billet payé n'est requis – et les ambassades déconseillent d'en acheter, car le visa peut encore être refusé.",
        sections: [
          { h: "Ce que demande l'ambassade", p: "Un document de réservation avec votre nom, l'itinéraire, les dates et une référence. Il se dépose avec votre dossier à l'ambassade ou dans un centre de visas comme VFS Global, TLScontact ou BLS. Certains centres listent la réservation de vol comme document obligatoire." },
          { h: "Pourquoi ne pas acheter de billet", p: "Un visa Schengen peut être refusé pour de nombreuses raisons indépendantes de votre volonté. Si vous avez acheté un billet non remboursable, le refus vous laisse avec une tarif inutilisable. Une réservation bloquée ne court pas ce risque : elle prouve votre itinéraire et expire simplement ensuite." },
          { h: "La cohérence de tout l'itinéraire", p: "Les agents consulaires comparent votre réservation de vol à vos réservations d'hôtel, aux dates de l'assurance, aux lettres d'invitation et au plan de voyage décrit dans le formulaire. Toute incohérence – dates ou villes différentes – soulève des questions. Générez tout à partir d'un seul plan cohérent." },
          { h: "Quelle durée pour le blocage ?", p: "Le traitement Schengen prend en général jusqu'à 15 jours calendaires, mais peut aller jusqu'à 45 dans des cas individuels ou en haute saison. Choisissez une durée couvrant largement le délai de décision : 7 jours pour les consulats rapides, jusqu'à 21 pour les plus lents ou en pleine saison." },
        ],
      },
      {
        slug: "fake-reservation-scams",
        title: "Fausse réservation de vol : comment les repérer avant qu'elles ne vous coûtent cher",
        desc: "Captures d'écran retouchées et références inventées se vendent partout sur internet. Les consulats savent vérifier – voici comment les fausses réservations sont découvertes et à quoi ressemble une vraie.",
        intro: "Cherchez un billet fictoire et vous trouverez des centaines d'offres. Certaines sont de vrais services de réservation ; d'autres vendent des gabarits modifiés ou des références au hasard qui n'ont jamais existé dans aucun système de compagnie. Les présenter peut faire échouer une demande de visa sur-le-champ.",
        sections: [
          { h: "Comment fabrique-t-on de fausses réservations ?", p: "Les versions grossières sont des captures ou PDF retouchés avec une référence inventée de six lettres. Les versions un peu meilleures réutilisent la référence de la vraie réservation d'un tiers – qui affiche un nom et un itinéraire différents dès qu'un agent la consulte." },
          { h: "Comment les consulats les découvrent", p: "Vérifier une référence dans le système de réservation de la compagnie prend quelques secondes. La vérification peut être faite par le centre de visas lui-même, l'ambassade, ou la compagnie quand vous essayez d'utiliser le document. Nom, itinéraire et dates doivent correspondre à votre dossier." },
          { h: "À quoi ressemble une vraie réservation bloquée", p: "Une vraie réservation bloquée est créée dans le système de réservation de la compagnie, au nom du voyageur, avec l'itinéraire et les dates exacts. Vous recevez une confirmation avec la référence, et toute personne disposant de la référence et de votre nom peut vérifier la réservation en ligne à tout moment." },
          { h: "Comment vous protéger", p: "Avant de payer un service, vérifiez que la réservation peut être contrôlée indépendamment – par vous, pas seulement par eux. Une référence vérifiable, des coordonnées d'entreprise claires et un vrai e-mail de support sont le minimum. Si le prix semble irréaliste et qu'il n'y a rien à vérifier, passez votre chemin." },
        ],
      },
    ],
  },

  pt: {
    index: {
      title: "Blog",
      sub: "Documentação de viagem explicada: regras de viagem de saída, requisitos do visto Schengen e como evitar reservas falsas.",
      read: "Ler",
    },
    items: [
      {
        slug: "onward-travel-requirements",
        title: "Prova de viagem de saída: quais países a exigem",
        desc: "Muitos países exigem prova de que vai sair novamente antes de o deixar entrar. Veja quem pede esta prova e como cumprir a regra sem comprar bilhete.",
        intro: "A prova de viagem de saída é a evidência de que não pretende ficar num país permanentemente: uma reserva de voo de saída ou de regresso. As companhias aéreas verificam-na antes do embarque e os agentes de imigração podem pedi-la na fronteira.",
        sections: [
          { h: "O que conta como prova de viagem de saída?", p: "Uma reserva confirmada de um voo, autocarro ou barco que saia do país dentro do prazo permitido pelo seu visto ou carimbo de entrada. Uma reserva de voo com uma localização real (PNR) é a forma mais aceite, porque os agentes podem verificá-la." },
          { h: "Quais países a pedem com mais frequência?", p: "A Tailândia, as Filipinas, a Indonésia, o Peru, a Colômbia, a Costa Rica e os Emirados Árabes Unidos estão entre os países onde as companhias e os agentes fronteiriços a pedem mais vezes. As regras mudam: verifique sempre os requisitos de entrada em vigor do seu destino antes de voar." },
          { h: "Quando é verificada?", p: "Mais frequentemente no portão de embarque: se a companhia o deixar embarcar sem os documentos exigidos, pode ser multada, por isso o pessoal verifica antes. Alguns países voltam a verificá-la à chegada, na imigração." },
          { h: "Como cumprir a regra sem comprar bilhete", p: "A imigração quer prova de uma partida planeada, não de que pagou uma tarifa. Uma reserva bloqueada dá-lhe uma localização real e verificável por uma fração do preço do bilhete – e se os seus planos mudarem, nada se perde quando o bloqueio expira." },
        ],
      },
      {
        slug: "schengen-visa-flight-reservation",
        title: "Visto Schengen: a reserva de voo que as embaixadas realmente querem",
        desc: "As embaixadas Schengen exigem uma reserva de voo com o seu pedido de visto – e dizem-lhe explicitamente para não comprar bilhete. Veja como acertar à primeira.",
        intro: "Todo o pedido de visto Schengen pede prova de viagem: uma reserva de voo a mostrar a sua entrada e saída planeada do espaço Schengen. Não é preciso comprar um bilhete real – e as embaixadas advertem contra isso, porque o visto ainda pode ser recusado.",
        sections: [
          { h: "O que a embaixada pede", p: "Um documento de reserva com o seu nome, rota, datas e uma localização. Entrega-se com o seu pedido na embaixada ou num centro de vistos como a VFS Global, a TLScontact ou a BLS. Alguns centros listam a reserva de voo como documento obrigatório." },
          { h: "Por que não deve comprar bilhete", p: "Um visto Schengen pode ser recusado por muitos motivos fora do seu controlo. Se comprou um bilhete não reembolsável, a recusa deixa-o com uma tarifa inútil. Uma reserva bloqueada não corre esse risco: prova o seu itinerário e expira simplesmente depois." },
          { h: "Coerência de todo o itinerário", p: "Os agentes consulares comparam a sua reserva de voo com as reservas de hotel, as datas do seguro, as cartas de convite e o plano de viagem descrito no formulário. Qualquer incoerência – datas ou cidades diferentes – levanta questões. Gere tudo a partir de um único plano coerente." },
          { h: "Quanto tempo deve durar o bloqueio?", p: "O processamento Schengen demora normalmente até 15 dias, mas pode estender-se até 45 em casos individuais ou na época alta. Escolha uma duração que cubra folgadamente o tempo de decisão: 7 dias para consulados rápidos, até 21 para os mais lentos ou em época alta." },
        ],
      },
      {
        slug: "fake-reservation-scams",
        title: "Reservas de voo falsas: como as detetar antes que lhe custem caro",
        desc: "Capturas de ecrã editadas e localizações inventadas vendem-se por toda a internet. Os consulados sabem verificar: veja como as reservas falsas são apanhadas e como é uma verdadeira.",
        intro: "Procure um bilhete fictício e encontrará centenas de ofertas. Algumas são serviços de reserva genuínos; outras vendem modelos editados ou localizações aleatórias que nunca existiram em nenhum sistema de companhia. Apresentá-las pode derrubar um pedido de visto na hora.",
        sections: [
          { h: "Como se fabricam as reservas falsas", p: "As versões mais grosseiras são capturas ou PDFs editados com uma localização inventada de seis letras. As ligeiramente melhores reutilizam a localização da reserva real de outra pessoa – que mostra um nome e uma rota diferentes assim que um agente a consulta." },
          { h: "Como os consulados as apanham", p: "Verificar uma localização no sistema de reservas da companhia leva segundos. A verificação pode ser feita pelo próprio centro de vistos, pela embaixada ou pela companhia quando tenta usar o documento. Nome, rota e datas têm de coincidir com o seu pedido." },
          { h: "Como é uma reserva bloqueada verdadeira", p: "Uma reserva bloqueada verdadeira é criada no próprio sistema de reservas da companhia, em nome do viajante, com a rota e as datas exatas. Recebe uma confirmação com a localização, e qualquer pessoa com a localização e o seu apelido pode verificar a reserva online a qualquer momento." },
          { h: "Como se proteger", p: "Antes de pagar a qualquer serviço, confirme que a reserva pode ser verificada de forma independente – por si, não apenas por eles. Uma localização verificável, dados de empresa claros e um e-mail de apoio real são o mínimo. Se o preço parecer irreal e não houver nada para verificar, afaste-se." },
        ],
      },
    ],
  },

  ar: {
    index: {
      title: "المدونة",
      sub: "شرح وثائق السفر: قواعد السفر العائد، متطلبات تأشيرة شنغن، وكيفية تجنب الحجوزات المزيفة.",
      read: "اقرأ",
    },
    items: [
      {
        slug: "onward-travel-requirements",
        title: "إثبات السفر العائد: أي الدول تطلبه",
        desc: "كثير من الدول تطلب دليلًا على أنك ستغادر قبل أن تدعك تدخل. إليك من يطلب هذا الإثبات وكيف تستوفيه دون شراء تذكرة.",
        intro: "إثبات السفر العائد هو دليل على أنك لا تنوي البقاء في الدولة بشكل دائم: حجز رحلة عائدة أو مُستمرة خارجها. تتحقق منه شركات الطيران قبل الصعود وقد يطلبه موظفو الهجرة عند الحدود.",
        sections: [
          { h: "ما الذي يُقبل إثباتًا للسفر العائد؟", p: "حجز مؤكد لرحلة طيران أو حافلة أو قارب يغادر الدولة ضمن المدة التي يسمح بها تأشيرتك أو ختم دخولك. حجز طيران برقم حجز حقيقي (PNR) هو الأكثر قبولًا لأن الموظفين يمكنهم التحقق منه." },
          { h: "أي الدول تطلبه غالبًا؟", p: "تايلاند والفلبين وإندونيسيا والبيرو وكولومبيا وكوستاريكا والإمارات العربية المتحدة من الدول التي يكثر فيها طلب شركات الطيران وموظفي الحدود لهذا الإثبات. القواعد تتغير، فتحقق دائمًا من متطلبات الدخول السارية لوجهتك قبل السفر." },
          { h: "متى يُفحص؟", p: "في أغلب الأحيان عند بوابة الصعود: إذا سمحت شركة الطيران بالصعود دون المستندات المطلوبة يمكن أن تُغرَّم، لذا يفحص موظفوها قبل الصعود. بعض الدول تتحقق منه مجددًا عند الوصول في الهجرة." },
          { h: "كيف تستوفي الشرط دون شراء تذكرة", p: "الهجرة تريد دليلًا على مغادرة مخططة، لا دليلًا على دفع أجرة. الحجز المُعلّق يمنحك رقم حجز حقيقيًا قابلًا للتحقق بجزء يسير من ثمن التذكرة، وإذا تغيرت خططك فلا تخسر شيئًا عند انتهاء الحجز." },
        ],
      },
      {
        slug: "schengen-visa-flight-reservation",
        title: "تأشيرة شنغن: حجز الطيران الذي تريده السفارات حقًا",
        desc: "تطلب سفارات شنغن حجز طيران مع طلب التأشيرة وتقول لك صراحة إياك وشراء التذكرة. إليك كيف تنجح من المرة الأولى.",
        intro: "كل طلب تأشيرة شنغن يطلب إثبات سفر: حجز طيران يظهر دخولك المخطط وخروجك من فضاء شنغن. لا حاجة لشراء تذكرة حقيقية، والسفارات تحذّر من ذلك لأن التأشيرة قد تُرفض رغم ذلك.",
        sections: [
          { h: "ماذا تطلب السفارة؟", p: "مستند حجز يظهر اسمك ومسارك وتواريخك ورقم حجز. يُقدَّم مع طلبك في السفارة أو في مركز تأشيرات مثل VFS Global أو TLScontact أو BLS. بعض المراكز تدرج حجز الطيران كمستند إلزامي في قوائمها." },
          { h: "لماذا لا تشترِ تذكرة؟", p: "يمكن رفض تأشيرة شنغن لأسباب كثيرة خارجة عن إرادتك. إذا اشتريت تذكرة غير قابلة للاسترداد، يتركك الرفض بأجرة لا تنفعك. الحجز المُعلّق لا يحمل هذا الخطر: يثبت مسارك وينتهي ببساطة بعدها." },
          { h: "اتساق كامل المسار", p: "يقارن الموظفون القنصليون حجز طيرانك بحجوزات فنادقك وتواريخ التأمين وخطابات الدعوة وخطة السفر المذكورة في الاستمارة. أي تناقض – تواريخ أو مدن مختلفة – يثير أسئلة. أنشئ كل شيء من خطة واحدة متسقة." },
          { h: "كم يجب أن يدوم الحجز؟", p: "تستغرق معالجة شنغن عادةً حتى 15 يومًا، لكنها قد تمتد إلى 45 في حالات فردية أو في المواسم المزدحمة. اختر مدة تغطي وقت القرار براحة: 7 أيام للقنصليات السريعة وحتى 21 للأبطأ أو في المواسم." },
        ],
      },
      {
        slug: "fake-reservation-scams",
        title: "حجوزات طيران مزيفة: كيف تكتشفها قبل أن تكلّفك غاليًا",
        desc: "لقطات شاشة معدّلة وأرقام حجز مختلقة تُباع في كل مكان على الإنترنت. القنصليات تعرف كيف تتحقق – إليك كيف تُكشف الحجوزات المزيفة وكيف يبدو الحقيقي.",
        intro: "ابحث عن تذكرة وهمية وستجد مئات العروض. بعضها خدمات حجز حقيقية، وبعضها يبيع قوالب معدّلة أو أرقام حجز عشوائية لم توجد قط في أي نظام لشركة طيران. تقديمها قد يسقط طلب التأشيرة فورًا.",
        sections: [
          { h: "كيف تُصنع الحجوزات المزيفة؟", p: "النسخ البدائية لقطات أو ملفات PDF معدّلة برقم حجز مختلق من ستة أحرف. والأفضل قليلًا يعيد استخدام رقم حجز من حجز حقيقي لشخص آخر – فيظهر اسم ومسار مختلفان بمجرد أن يستعلم موظف عنه." },
          { h: "كيف تكشفها القنصليات؟", p: "التحقق من رقم الحجز في نظام حجوزات شركة الطيران يستغرق ثوانٍ. يمكن أن يتحقق منه مركز التأشيرات نفسه أو السفارة أو شركة الطيران عندما تحاول استخدام المستند. يجب أن يتطابق الاسم والمسار والتواريخ مع طلبك." },
          { h: "كيف يبدو الحجز المُعلّق الحقيقي؟", p: "الحجز المُعلّق الحقيقي يُنشأ في نظام حجوزات شركة الطيران نفسه باسم المسافر وبالمسار والتواريخ الدقيقة. تستلم تأكيدًا برقم الحجز، وأي شخص يملك الرقم واسم عائلتك يمكنه التحقق من الحجز عبر الإنترنت في أي وقت." },
          { h: "كيف تحمي نفسك؟", p: "قبل أن تدفع لأي خدمة، تأكد أن الحجز يمكن التحقق منه بشكل مستقل – أنت بنفسك، لا هم فقط. رقم حجز قابل للتحقق وبيانات شركة واضحة وبريد دعم حقيقي هي الحد الأدنى. إذا بدا السعر خياليًا ولا يوجد ما يمكن التحقق منه، فابتعد." },
        ],
      },
    ],
  },
};
for (const l of LANGS) {
  STRINGS[l].blog = blogExtra[l];
  // Rozširujúce blog články (každý slug vo všetkých jazykoch)
  STRINGS[l].blog.items.push(...postsExtra[l].items);
}


// ─── Partner referral e-mail (postúpená objednávka) – 5 jazykov ─────────────
// Zákazník si objednávku začal u partnera (napr. ValidFlight); tá ju nevedela
// vybaviť a postúpila nám ju. E-mail vysvetľuje handoff, bez kooperačného
// brandingu. {partner} = meno partnera, {email} = HELP_EMAIL.
const referralExtra = {
  en: {
    subject: "Your reservation request – finish it in two minutes",
    hello: "Hello",
    intro: "A reservation request was placed in your name and forwarded to us by a partner booking service. We can prepare it for you right now; it takes two minutes.",
    flightLine: "Flight {from} → {to} · {date}",
    hotelLine: "Hotel {name}, {city} · {checkin} → {checkout}",
    feeLine: "One-time service fee €{amount} · held for {plan}",
    cta: "Complete payment",
    small: "You are paying HoldFare (Pharmavita Bohemia s.r.o., Prague, Czech Republic). Right after payment we create the reservation in the airline's or hotel's own system and a verifiable PDF arrives in your inbox within 15 minutes. It is a hold reservation, not a ticket.",
    optout: "Did you not request this? You can safely ignore this e-mail, or write to {email} and we will delete your data.",
  },
  es: {
    subject: "Tu solicitud de reserva – complétala en dos minutos",
    hello: "Hola",
    intro: "Se ha registrado una solicitud de reserva a tu nombre y nos la ha transferido un servicio de reservas asociado. Podemos prepararla ahora mismo; tarda dos minutos.",
    flightLine: "Vuelo {from} → {to} · {date}",
    hotelLine: "Hotel {name}, {city} · {checkin} → {checkout}",
    feeLine: "Tarifa única de servicio {amount} € · mantenida {plan}",
    cta: "Completar el pago",
    small: "Estás pagando a HoldFare (Pharmavita Bohemia s.r.o., Praga, República Checa). Justo después del pago creamos la reserva en el sistema propio de la aerolínea o del hotel y un PDF verificable llega a tu correo en 15 minutos. Es una reserva retenida, no un billete.",
    optout: "¿No solicitaste esto? Puedes ignorar este correo tranquilamente, o escribir a {email} y eliminaremos tus datos.",
  },
  fr: {
    subject: "Votre demande de réservation – finalisez-la en deux minutes",
    hello: "Bonjour",
    intro: "Une demande de réservation a été enregistrée à votre nom et nous a été transférée par un service de réservation partenaire. Nous pouvons la préparer maintenant ; cela prend deux minutes.",
    flightLine: "Vol {from} → {to} · {date}",
    hotelLine: "Hôtel {name}, {city} · {checkin} → {checkout}",
    feeLine: "Frais de service uniques {amount} € · maintenue {plan}",
    cta: "Finaliser le paiement",
    small: "Vous payez HoldFare (Pharmavita Bohemia s.r.o., Prague, République tchèque). Juste après le paiement, nous créons la réservation dans le système de la compagnie aérienne ou de l'hôtel et un PDF vérifiable arrive dans votre boîte en 15 minutes. C'est une réservation maintenue, pas un billet.",
    optout: "Vous n'avez pas demandé ceci ? Vous pouvez ignorer ce message en toute sécurité, ou écrire à {email} pour que nous supprimions vos données.",
  },
  pt: {
    subject: "O seu pedido de reserva – conclua-o em dois minutos",
    hello: "Olá",
    intro: "Um pedido de reserva foi registado em seu nome e transferido para nós por um serviço de reservas parceiro. Podemos prepará-lo agora mesmo; demora dois minutos.",
    flightLine: "Voo {from} → {to} · {date}",
    hotelLine: "Hotel {name}, {city} · {checkin} → {checkout}",
    feeLine: "Taxa de serviço única {amount} € · mantida por {plan}",
    cta: "Concluir pagamento",
    small: "Está a pagar à HoldFare (Pharmavita Bohemia s.r.o., Praga, República Checa). Logo após o pagamento criamos a reserva no sistema próprio da companhia aérea ou do hotel e um PDF verificável chega ao seu e-mail em 15 minutos. É uma reserva mantida, não um bilhete.",
    optout: "Não pediu isto? Pode ignorar este e-mail com segurança, ou escrever para {email} e eliminaremos os seus dados.",
  },
  ar: {
    subject: "طلب الحجز الخاص بك – أكمله في دقيقتين",
    hello: "مرحبًا",
    intro: "تم تسجيل طلب حجز باسمك وأحاله إلينا أحد خدمات الحجز الشريكة. يمكننا تجهيزه الآن؛ الأمر يستغرق دقيقتين.",
    flightLine: "رحلة {from} → {to} · {date}",
    hotelLine: "فندق {name}، {city} · {checkin} → {checkout}",
    feeLine: "رسوم خدمة لمرة واحدة {amount} € · يُعلَّق الحجز لمدة {plan}",
    cta: "إتمام الدفع",
    small: "أنت تدفع لـ HoldFare (Pharmavita Bohemia s.r.o.، براغ، جمهورية التشيك). بعد الدفع مباشرة نُنشئ الحجز في نظام شركة الطيران أو الفندق نفسه ويصلك ملف PDF قابل للتحقق خلال 15 دقيقة. إنه حجز مُعلَّق، وليس تذكرة.",
    optout: "لم تطلب هذا؟ يمكنك تجاهل هذا البريد بأمان، أو الكتابة إلى {email} وسنحذف بياناتك.",
  },
};
for (const l of LANGS) STRINGS[l].referral = referralExtra[l];
export function t(lang) {
  return STRINGS[lang] ?? en;
}
