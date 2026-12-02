// ─── holdfare.com – rozširujúce blog články (5 jazykov) ──────────────────────
// Rovnaká štruktúra ako blogExtra: {slug, title, desc, intro, sections:[{h,p}]}
// Route /:lang/blog/:slug hľadá v tr.blog.items – pushujeme do STRINGS[l].blog.items.

export const EXTRA_POST_SLUGS = [
  "schengen-90-180-rule",
  "how-to-extend-tourist-visa",
  "what-is-pnr",
];

export const postsExtra = {
  en: {
    items: [
      {
        slug: "schengen-90-180-rule",
        title: "The Schengen 90/180 rule, explained in plain English",
        desc: "How the 90 days in any 180-day period limit actually works, how to count your days, and what an overstay can mean for future trips.",
        intro: "The Schengen area lets visitors from visa-free countries stay up to 90 days in any 180-day period. The rule sounds simple, but the counting trips up many travellers – and overstaying, even by a single day, can lead to fines, entry bans or cancelled visas.",
        sections: [
          { h: "How the 90/180 calculation works", p: "You can stay a maximum of 90 days in the whole Schengen area – not 90 days per country – within any rolling 180-day window. Days count from the first entry stamp to the last exit stamp, and both the entry and exit days count as full days. The window is rolling: every day, the count is recalculated against the previous 180 days." },
          { h: "Counting your days the easy way", p: "Use the European Commission's short-stay calculator, or simply list your entry and exit dates for the past six months and count. Travellers who enter and leave the Schengen area repeatedly – digital nomads, cross-border workers – should keep a spreadsheet; border guards can ask for proof of your day count." },
          { h: "What happens if you overstay", p: "Penalties vary by country: fines, an entry ban of one to several years, or cancellation of a visa on the spot. Even a one-day overstay is recorded in the Schengen Information System (SIS) and appears at every future border crossing. Airlines can also be fined for carrying an overstayer, so they check dates carefully on departure." },
          { h: "Proof of onward travel and the 90/180 rule", p: "When you approach your 90-day limit, a reservation hold for your exit flight shows the border officer exactly when and how you plan to leave. A verifiable booking reference is stronger than any explanation – it matches the dates in your passport stamps." },
        ],
      },
      {
        slug: "how-to-extend-tourist-visa",
        title: "Can you extend a tourist visa or visa-free stay?",
        desc: "Extensions are possible in some countries but tightly limited. Here is when an extension works, when it does not, and the mistakes that turn a small problem into an overstay.",
        intro: "Many travellers ask whether they can stay a little longer than their visa or visa-free allowance. Some countries allow extensions for tourists; others only in emergencies. Knowing the difference before your status expires is the difference between a routine application and an overstay record.",
        sections: [
          { h: "Countries where tourist extensions are common", p: "Thailand, Indonesia, Georgia, Armenia and several Latin American countries routinely extend tourist stays for a fee. In Thailand a 30-day extension is a standard procedure at immigration offices; in Indonesia the visa on arrival can be extended once for another 30 days. Apply before your current permission expires – late applications are refused in most countries." },
          { h: "Where extensions are rare or impossible", p: "Schengen states grant short-stay extensions only in exceptional cases: force majeure, humanitarian grounds or serious personal reasons. 'I want to travel more' is not accepted. In the United States, a tourist-visa extension via Form I-539 takes months and is discretionary. Always check the official immigration portal of the country you are in." },
          { h: "The exit-and-return strategy – and its risks", p: "Some travellers leave the country for a day and re-enter to reset their allowance – so-called visa runs. This works in a few places, but many countries, especially in Southeast Asia and the Schengen area, have introduced minimum-stay-out rules, and border officers can refuse entry to repeat runners. A refused entry can mean being sent back on the next flight at your own cost." },
          { h: "Keep your paperwork consistent", p: "Whatever route you choose, your documents should tell one story: entry stamp, booking reference for your exit or onward flight, and – if you apply for an extension – a confirmed appointment or receipt. Immigration officers trust paperwork they can verify, not explanations." },
        ],
      },
      {
        slug: "what-is-pnr",
        title: "What is a PNR – and why every booking reference matters",
        desc: "The six-character code on your booking is a Passenger Name Record: a profile in the airline's system that holds your itinerary, name and status. Here is how it works and how officers use it.",
        intro: "Every flight booking – ticket or hold – creates a Passenger Name Record (PNR), identified by a six-character reference. That small code is how airlines, travel agents, visa centres and border authorities look up your reservation in seconds.",
        sections: [
          { h: "What a PNR contains", p: "A PNR holds the passenger's name exactly as in the passport, the itinerary (flights, dates, route), the booking status – ticketed, held or cancelled – contact details and special service requests. Multiple passengers on one booking share one PNR, which is why a family of four has a single reference." },
          { h: "PNR vs ticket number", p: "A PNR and a ticket number are different things. The PNR is the reservation record; the ticket number, starting with the airline's three-digit code, is proof that a fare was paid. A reservation hold has a PNR but no ticket number – which is exactly why you cannot board with it, but also why it is perfect as proof of a planned itinerary." },
          { h: "Who can look up a PNR", p: "Airline staff and travel agents use global distribution systems such as Amadeus, Sabre and Travelport to retrieve PNRs. Visa centres and embassies typically verify a reference through the airline or the issuing service. This is why a booking reference from a real reservation is verifiable, while an invented one collapses at the first check." },
          { h: "How long a PNR stays in the system", p: "Once a booking is cancelled or expires, the PNR is archived after a period – typically days to weeks depending on the airline. During the hold period, however, the record is live and retrievable, which is what makes a time-limited reservation hold a trustworthy document for visa applications." },
        ],
      },
    ],
  },

  es: {
    items: [
      {
        slug: "schengen-90-180-rule",
        title: "La regla 90/180 de Schengen, explicada en cristiano",
        desc: "Cómo funciona realmente el límite de 90 días en cualquier período de 180, cómo contar tus días y qué puede significar una estancia excedida para viajes futuros.",
        intro: "El espacio Schengen permite a los visitantes de países exentos de visado permanecer hasta 90 días en cualquier período de 180. La regla parece simple, pero el cómputo confunde a muchos viajeros, y excederla, aunque sea por un solo día, puede acarrear multas, prohibiciones de entrada o visados anulados.",
        sections: [
          { h: "Cómo se calcula el 90/180", p: "Puedes permanecer un máximo de 90 días en todo el espacio Schengen – no 90 días por país – dentro de cualquier ventana móvil de 180 días. Los días se cuentan desde el primer sello de entrada hasta el último de salida, y tanto el día de entrada como el de salida cuentan como días completos. La ventana es móvil: cada día el cómputo se recalcula sobre los 180 días anteriores." },
          { h: "Cómo contar tus días sin complicaciones", p: "Usa la calculadora de estancias cortas de la Comisión Europea, o simplemente anota tus fechas de entrada y salida de los últimos seis meses y cuenta. Quienes entran y salen del espacio Schengen con frecuencia –nómadas digitales, trabajadores transfronterizos– deberían llevar una hoja de cálculo; los guardias fronterizos pueden pedirte prueba del cómputo." },
          { h: "Qué pasa si te quedas de más", p: "Las sanciones varían según el país: multas, prohibición de entrada de uno a varios años o anulación del visado en el acto. Incluso un exceso de un día queda registrado en el Sistema de Información Schengen (SIS) y aparece en cada cruce de frontera posterior. Las aerolíneas también pueden ser multadas por transportar a quien se ha excedido, por eso revisan las fechas con cuidado en la salida." },
          { h: "La prueba de viaje de salida y la regla 90/180", p: "Cuando te acercas a tu límite de 90 días, una reserva bloqueada para tu vuelo de salida muestra al agente fronterizo exactamente cuándo y cómo piensas irte. Una localización verificable es más convincente que cualquier explicación: coincide con las fechas de los sellos de tu pasaporte." },
        ],
      },
      {
        slug: "how-to-extend-tourist-visa",
        title: "¿Se puede prorrogar un visado de turista o una estancia sin visado?",
        desc: "Las prórrogas son posibles en algunos países, pero muy limitadas. Te contamos cuándo funcionan, cuándo no, y los errores que convierten un problema pequeño en una estancia excedida.",
        intro: "Muchos viajeros se preguntan si pueden quedarse un poco más de lo que permite su visado o su estancia sin visado. Algunos países permiten prórrogas para turistas; otros solo en casos de emergencia. Saber la diferencia antes de que expire tu situación es lo que separa un trámite rutinario de un registro de estancia excedida.",
        sections: [
          { h: "Países donde las prórrogas turísticas son habituales", p: "Tailandia, Indonesia, Georgia, Armenia y varios países latinoamericanos prorrogan rutinariamente las estancias turísticas por una tarifa. En Tailandia, una prórroga de 30 días es un trámite estándar en las oficinas de inmigración; en Indonesia, el visado de llegada puede prorrogarse una vez por otros 30 días. Solicítala antes de que expire tu permiso actual: la mayoría de los países rechazan las solicitudes tardías." },
          { h: "Donde las prórrogas son raras o imposibles", p: "Los estados Schengen conceden prórrogas de estancia corta solo en casos excepcionales: fuerza mayor, razones humanitarias o motivos personales graves. 'Quiero viajar más' no es aceptado. En Estados Unidos, la prórroga de un visado de turista mediante el formulario I-539 tarda meses y es discrecional. Consulta siempre el portal oficial de inmigración del país donde te encuentras." },
          { h: "La estrategia de salir y volver – y sus riesgos", p: "Algunos viajeros salen del país un día y vuelven a entrar para reiniciar su plazo, las llamadas carreras de visado. Funciona en algunos lugares, pero muchos países, especialmente en el sudeste asiático y en el área Schengen, han introducido reglas de estancia mínima fuera del país, y los agentes fronterizos pueden denegar la entrada a quien lo repite. Una entrada denegada puede significar volver en el próximo vuelo a tu costa." },
          { h: "Mantén tus documentos coherentes", p: "Sea cual sea tu camino, tus documentos deben contar una sola historia: sello de entrada, localización de tu vuelo de salida o de salida del país y, si pides una prórroga, cita confirmada o resguardo. Los agentes de inmigración confían en papeles que pueden verificar, no en explicaciones." },
        ],
      },
      {
        slug: "what-is-pnr",
        title: "Qué es un PNR y por qué importa cada localizador",
        desc: "El código de seis caracteres de tu reserva es un Passenger Name Record: un perfil en el sistema de la aerolínea con tu itinerario, nombre y estado. Así funciona y así lo usan los agentes.",
        intro: "Toda reserva de vuelo, con billete o bloqueada, crea un Passenger Name Record (PNR), identificado por una localización de seis caracteres. Ese pequeño código es como las aerolíneas, las agencias, los centros de visados y las autoridades fronterizas consultan tu reserva en segundos.",
        sections: [
          { h: "Qué contiene un PNR", p: "Un PNR contiene el nombre del pasajero exactamente como en el pasaporte, el itinerario (vuelos, fechas, ruta), el estado de la reserva – emitida, bloqueada o cancelada –, los datos de contacto y las peticiones de servicios especiales. Varios pasajeros en una misma reserva comparten un solo PNR; por eso una familia de cuatro tiene una sola localización." },
          { h: "PNR frente a número de billete", p: "El PNR y el número de billete son cosas distintas. El PNR es el registro de la reserva; el número de billete, que empieza por el código de tres cifras de la aerolínea, acredita que se pagó una tarifa. Una reserva bloqueada tiene PNR pero no número de billete, y precisamente por eso no te permite volar, pero también por eso sirve perfectamente como prueba de un itinerario planificado." },
          { h: "Quién puede consultar un PNR", p: "El personal de las aerolíneas y las agencias usan sistemas de distribución global como Amadeus, Sabre y Travelport para recuperar PNR. Los centros de visados y las embajadas suelen verificar la localización a través de la aerolínea o del servicio emisor. Por eso la localización de una reserva real es verificable, mientras que una inventada se desmorona en la primera comprobación." },
          { h: "Cuánto tiempo permanece un PNR en el sistema", p: "Cuando una reserva se cancela o caduca, el PNR se archiva al cabo de un tiempo, normalmente de días a semanas según la aerolínea. Sin embargo, durante el periodo de la reserva el registro está vivo y recuperable, y eso es lo que convierte a una reserva bloqueada por tiempo limitado en un documento fiable para las solicitudes de visado." },
        ],
      },
    ],
  },

  fr: {
    items: [
      {
        slug: "schengen-90-180-rule",
        title: "La règle 90/180 Schengen expliquée simplement",
        desc: "Comment fonctionne réellement la limite de 90 jours sur 180, comment compter vos jours, et ce qu'un dépassement peut signifier pour vos futurs voyages.",
        intro: "L'espace Schengen permet aux visiteurs des pays exemptés de visa de séjourner jusqu'à 90 jours sur toute période de 180 jours. La règle semble simple, mais son calcul piège de nombreux voyageurs – et un dépassement, même d'un seul jour, peut entraîner des amendes, des interdictions d'entrée ou des visas annulés.",
        sections: [
          { h: "Comment se calcule le 90/180", p: "Vous pouvez séjourner au maximum 90 jours dans l'ensemble de l'espace Schengen – pas 90 jours par pays – au sein de toute fenêtre glissante de 180 jours. Les jours se comptent du premier tampon d'entrée au dernier tampon de sortie, et les jours d'entrée et de sorti comptent comme des jours entiers. La fenêtre est glissante : chaque jour, le calcul est refait sur les 180 jours précédents." },
          { h: "Compter vos jours sans se compliquer la vie", p: "Utilisez le calculateur de séjour de la Commission européenne, ou listez simplement vos dates d'entrée et de sortie des six derniers mois et comptez. Les voyageurs qui entrent et sortent de l'espace Schengen de façon répétée – nomades numériques, travailleurs transfrontaliers – devraient tenir un tableau ; les gardes-frontières peuvent demander une preuve de votre compte." },
          { h: "Que se passe-t-il en cas de dépassement", p: "Les sanctions varient selon le pays : amendes, interdiction d'entrée d'un à plusieurs ans, ou annulation du visa sur place. Même un dépassement d'un jour est enregistré dans le Système d'information Schengen (SIS) et apparaît à chaque futur passage de frontière. Les compagnies peuvent aussi être amendées pour avoir transporté un dépasseur, elles vérifient donc les dates attentivement au départ." },
          { h: "La preuve de sortie et la règle 90/180", p: "À l'approche de votre limite de 90 jours, une réservation pour votre vol de sortie montre à l'agent frontière exactement quand et comment vous prévoyez de partir. Une référence vérifiable vaut mieux que toute explication : elle correspond aux dates des tampons de votre passeport." },
        ],
      },
      {
        slug: "how-to-extend-tourist-visa",
        title: "Peut-on prolonger un visa de tourisme ou un séjour sans visa ?",
        desc: "Les prolongations sont possibles dans certains pays mais très limitées. Voici quand elles fonctionnent, quand elles ne fonctionnent pas, et les erreurs qui transforment un petit problème en dépassement de séjour.",
        intro: "De nombreux voyageurs se demandent s'ils peuvent rester un peu plus longtemps que ce que permet leur visa ou leur séjour sans visa. Certains pays autorisent des prolongations pour les touristes ; d'autres seulement en cas d'urgence. Connaître la différence avant l'expiration de votre statut fait toute la différence entre une démarche routinière et un dépassement enregistré.",
        sections: [
          { h: "Les pays où les prolongations touristiques sont courantes", p: "La Thaïlande, l'Indonésie, la Géorgie, l'Arménie et plusieurs pays d'Amérique latine prolongent couramment les séjours touristiques moyennant des frais. En Thaïlande, une prolongation de 30 jours est une procédure standard dans les bureaux de l'immigration ; en Indonésie, le visa à l'arrivée peut être prolongé une fois de 30 jours. Faites la demande avant l'expiration de votre autorisation actuelle : la plupart des pays refusent les demandes tardives." },
          { h: "Là où les prolongations sont rares ou impossibles", p: "Les États Schengen n'accordent des prolongations de court séjour qu'en cas exceptionnel : force majeure, raisons humanitaires ou motifs personnels graves. « Je veux voyager davantage » n'est pas accepté. Aux États-Unis, la prolongation d'un visa de tourisme via le formulaire I-539 prend des mois et reste discrétionnaire. Consultez toujours le portail officiel de l'immigration du pays où vous vous trouvez." },
          { h: "La stratégie sortie-retour – et ses risques", p: "Certains voyageurs quittent le pays un jour et rentrent pour réinitialiser leur durée – les fameux « visa runs ». Cela fonctionne encore quelque part, mais de nombreux pays, surtout en Asie du Sud-Est et dans l'espace Schengen, ont introduit des règles de séjour minimal à l'extérieur, et les agents frontières peuvent refuser l'entrée aux récidivistes. Une entrée refusée peut signifier un retour dans le prochain vol à vos frais." },
          { h: "Gardez des documents cohérents", p: "Quelle que soit l'option choisie, vos documents doivent raconter une seule histoire : tampon d'entrée, référence de votre vol de sortie ou de continuation, et – si vous demandez une prolongation – un rendez-vous confirmé ou un reçu. Les agents de l'immigration font confiance aux documents vérifiables, pas aux explications." },
        ],
      },
      {
        slug: "what-is-pnr",
        title: "Qu'est-ce qu'un PNR – et pourquoi chaque référence compte",
        desc: "Le code à six caractères de votre réservation est un Passenger Name Record : un profil dans le système de la compagnie qui contient votre itinéraire, votre nom et votre statut. Voici comment il fonctionne et comment les agents l'utilisent.",
        intro: "Chaque réservation de vol – billet ou blocage – crée un Passenger Name Record (PNR), identifié par une référence à six caractères. Ce petit code permet aux compagnies aériennes, aux agences, aux centres de visas et aux autorités frontalières de retrouver votre réservation en quelques secondes.",
        sections: [
          { h: "Ce que contient un PNR", p: "Un PNR contient le nom du passager exactement comme sur le passeport, l'itinéraire (vols, dates, route), le statut de la réservation – émis, bloqué ou annulé –, les coordonnées et les demandes de services spéciaux. Plusieurs passagers sur une même réservation partagent un seul PNR, c'est pourquoi une famille de quatre n'a qu'une seule référence." },
          { h: "PNR et numéro de billet : la différence", p: "Un PNR et un numéro de billet sont deux choses différentes. Le PNR est l'enregistrement de la réservation ; le numéro de billet, qui commence par le code à trois chiffres de la compagnie, prouve qu'un tarif a été payé. Une réservation bloquée a un PNR mais pas de numéro de billet – c'est exactement pourquoi on ne peut pas embarquer avec, mais aussi pourquoi elle est parfaite comme preuve d'un itinéraire prévu." },
          { h: "Qui peut consulter un PNR", p: "Le personnel des compagnies et les agents utilisent les systèmes de distribution globale comme Amadeus, Sabre et Travelport pour retrouver les PNR. Les centres de visas et les ambassades vérifient généralement la référence via la compagnie ou le service émetteur. C'est pourquoi la référence d'une vraie réservation est vérifiable, tandis qu'une référence inventée s'effondre au premier contrôle." },
          { h: "Combien de temps un PNR reste-t-il dans le système", p: "Une fois la réservation annulée ou expirée, le PNR est archivé après un certain délai – de quelques jours à quelques semaines selon la compagnie. Pendant la période de blocage, en revanche, l'enregistrement est vivant et consultable, ce qui fait d'une réservation à durée limitée un document fiable pour les demandes de visa." },
        ],
      },
    ],
  },

  pt: {
    items: [
      {
        slug: "schengen-90-180-rule",
        title: "A regra 90/180 de Schengen explicada de forma simples",
        desc: "Como funciona realmente o limite de 90 dias em qualquer período de 180, como contar os seus dias e o que uma estadia excedida pode significar para viagens futuras.",
        intro: "O espaço Schengen permite aos visitantes de países isentos de visto permanecer até 90 dias em qualquer período de 180. A regra parece simples, mas a contagem confunde muitos viajantes – e excedê-la, mesmo por um único dia, pode levar a multas, proibições de entrada ou vistos anulados.",
        sections: [
          { h: "Como funciona o cálculo 90/180", p: "Pode permanecer no máximo 90 dias em todo o espaço Schengen – não 90 dias por país – dentro de qualquer janela móvel de 180 dias. Os dias contam-se do primeiro carimbo de entrada ao último de saída, e tanto o dia de entrada como o de saída contam como dias inteiros. A janela é móvel: todos os dias, a contagem é refeita sobre os 180 dias anteriores." },
          { h: "Contar os seus dias sem complicações", p: "Use a calculadora de estadias curtas da Comissão Europeia, ou simplesmente anote as datas de entrada e saída dos últimos seis meses e conte. Quem entra e sai do espaço Schengen repetidamente – nómadas digitais, trabalhadores transfronteiriços – deve manter uma folha de cálculo; os guardas fronteiriços podem pedir prova da sua contagem." },
          { h: "O que acontece se exceder a estadia", p: "As sanções variam consoante o país: multas, proibição de entrada de um a vários anos, ou anulação do visto no local. Mesmo um excedente de um dia fica registado no Sistema de Informação Schengen (SIS) e aparece em cada passagem de fronteira futura. As companhias aéreas também podem ser multadas por transportar quem excedeu, por isso verificam as datas com atenção na partida." },
          { h: "O comprovativo de saída e a regra 90/180", p: "Ao aproximar-se do seu limite de 90 dias, uma reserva para o seu voo de saída mostra ao agente fronteiriço exatamente quando e como planeia sair. Uma localização verificável vale mais do que qualquer explicação – corresponde às datas dos carimbos do seu passaporte." },
        ],
      },
      {
        slug: "how-to-extend-tourist-visa",
        title: "É possível prorrogar um visto de turismo ou uma estadia sem visto?",
        desc: "As prorrogações são possíveis em alguns países, mas muito limitadas. Eis quando funcionam, quando não funcionam, e os erros que transformam um pequeno problema numa estadia excedida.",
        intro: "Muitos viajantes perguntam se podem ficar um pouco mais do que o permitido pelo seu visto ou pela sua estadia sem visto. Alguns países permitem prorrogações para turistas; outros apenas em emergências. Saber a diferença antes de a sua situação expirar é o que separa um pedido routine de um registo de estadia excedida.",
        sections: [
          { h: "Países onde as prorrogações turísticas são comuns", p: "A Tailândia, a Indonésia, a Geórgia, a Arménia e vários países latino-americanos prorrogam habitualmente as estadias turísticas mediante uma taxa. Na Tailândia, uma prorrogação de 30 dias é um procedimento standard nos postos de imigração; na Indonésia, o visto à chegada pode ser prorrogado uma vez por mais 30 dias. Peça-a antes de expirar a sua autorização atual – a maioria dos países recusa pedidos tardios." },
          { h: "Onde as prorrogações são raras ou impossíveis", p: "Os estados Schengen concedem prorrogações de curta estadia apenas em casos excecionais: força maior, razões humanitárias ou motivos pessoais graves. 'Quero viajar mais' não é aceite. Nos Estados Unidos, a prorrogação de um visto de turismo através do formulário I-539 demora meses e é discricionária. Consulte sempre o portal oficial de imigração do país onde se encontra." },
          { h: "A estratégia de sair e voltar – e os seus riscos", p: "Alguns viajantes saem do país por um dia e voltam a entrar para reiniciar o prazo – as chamadas 'visa runs'. Funciona em alguns lugares, mas muitos países, especialmente no Sudeste Asiático e no espaço Schengen, introduziram regras de estadia mínima fora do país, e os agentes fronteiriços podem recusar a entrada a reincidentes. Uma entrada recusada pode significar voltar no próximo voo à sua custa." },
          { h: "Mantenha a documentação coerente", p: "Seja qual for o caminho, os seus documentos devem contar uma única história: carimbo de entrada, localização do seu voo de saída ou de continuação e, se pedir uma prorrogação, uma marcação confirmada ou um recibo. Os agentes de imigração confiam em documentos que podem verificar, não em explicações." },
        ],
      },
      {
        slug: "what-is-pnr",
        title: "O que é um PNR – e por que razão cada localização conta",
        desc: "O código de seis caracteres da sua reserva é um Passenger Name Record: um perfil no sistema da companhia aérea com o seu itinerário, nome e estado. Eis como funciona e como os agentes o utilizam.",
        intro: "Toda a reserva de voo – passagem ou bloqueio – cria um Passenger Name Record (PNR), identificado por uma localização de seis caracteres. Esse pequeno código é como as companhias aéreas, as agências, os centros de vistos e as autoridades fronteiriças consultam a sua reserva em segundos.",
        sections: [
          { h: "O que contém um PNR", p: "Um PNR contém o nome do passageiro exatamente como no passaporte, o itinerário (voos, datas, rota), o estado da reserva – emitida, bloqueada ou cancelada –, os contactos e os pedidos de serviços especiais. Vários passageiros na mesma reserva partilham um único PNR; é por isso que uma família de quatro tem uma só localização." },
          { h: "PNR versus número de bilhete", p: "Um PNR e um número de bilhete são coisas diferentes. O PNR é o registo da reserva; o número de bilhete, que começa pelo código de três dígitos da companhia, prova que uma tarifa foi paga. Uma reserva bloqueada tem PNR mas não tem número de bilhete – é exatamente por isso que não permite embarcar, mas também por isso que serve perfeitamente como prova de um itinerário planeado." },
          { h: "Quem pode consultar um PNR", p: "O pessoal das companhias e os agentes usam sistemas de distribuição global como Amadeus, Sabre e Travelport para recuperar PNR. Os centros de vistos e as embaixadas verificam normalmente a localização através da companhia aérea ou do serviço emissor. É por isso que a localização de uma reserva real é verificável, enquanto uma inventada desmorona na primeira verificação." },
          { h: "Quanto tempo um PNR permanece no sistema", p: "Quando uma reserva é cancelada ou expira, o PNR é arquivado ao fim de um período – normalmente de dias a semanas, consoante a companhia. Durante o período de bloqueio, no entanto, o registo está vivo e consultável, e é isso que torna uma reserva bloqueada por tempo limitado um documento fiável para pedidos de visto." },
        ],
      },
    ],
  },

  ar: {
    items: [
      {
        slug: "schengen-90-180-rule",
        title: "قاعدة شنغن 90/180 مبسطة",
        desc: "كيف تعمل حدود 90 يومًا في أي فترة 180 يومًا فعليًا، وكيف تعد أيامك، وماذا يعني تجاوز المدة لمغامراتك القادمة.",
        intro: "تتيح منطقة شنغن لزوار الدول المعفاة من التأشيرة الإقامة حتى 90 يومًا في أي فترة 180 يومًا. تبدو القاعدة بسيطة، لكن حساب الأيام يربك كثيرًا من المسافرين – وتجاوز المدة، ولو بيوم واحد، قد يؤدي إلى غرامات أو حظر دخول أو إلغاء تأشيرات.",
        sections: [
          { h: "كيف يُحتسب 90/180", p: "يمكنك الإقامة 90 يومًا كحد أقصى في منطقة شنغن بأكملها – وليس 90 يومًا لكل دولة – ضمن أي نافذة متحركة من 180 يومًا. تُحتسب الأيام من ختم الدخول الأول إلى ختم الخروج الأخير، ويُحتسب يوم الدخول ويوم الخروج يومين كاملين. النافذة متحركة: كل يوم يُعاد الحساب على أساس الأيام الـ180 الماضية." },
          { h: "عدّ أيامك بسهولة", p: "استخدم حاسبة الإقامات القصيرة لدى المفوضية الأوروبية، أو ببساطة دوّن تواريخ دخولك وخروجك للأشهر الستة الماضية وعُدّ. من يدخلون ويغادرون منطقة شنغن بشكل متكرر – العاملون الرقميون عبر الحدود – ينبغي أن يحتفظوا بجدول؛ قد يطلب حراس الحدود إثبات عدد أيامك." },
          { h: "ماذا يحدث عند تجاوز المدة", p: "تختلف العقوبات حسب الدولة: غرامات، أو حظر دخول من سنة إلى سنوات عدة، أو إلغاء التأشيرة في الحال. حتى تجاوز يوم واحد يُسجَّل في نظام معلومات شنغن (SIS) ويظهر عند كل عبور حدودي مستقبلي. قد تُغرَّق شركات الطيران أيضًا لنقلها من تجاوز المدة، لذا تتحقق من التواريخ بعناية عند المغادرة." },
          { h: "إثبات المغادرة وقاعدة 90/180", p: "عند اقترابك من حد الـ90 يومًا، يُظهر حجز مغادرة لرحلة خروجك للموظف الحدودي بالضبط متى وكيف تخطط للمغادرة. رقم حجز قابل للتحقق أقوى من أي شرح – لأنه يطابق التواريخ في أختام جواز سفرك." },
        ],
      },
      {
        slug: "how-to-extend-tourist-visa",
        title: "هل يمكن تمديد تأشيرة سياحية أو إقامة بدون تأشيرة؟",
        desc: "التمديدات ممكنة في بعض الدول لكنها محدودة للغاية. إليك متى تعمل ومتى لا تعمل، والأخطاء التي تحول مشكلة صغيرة إلى تجاوز للمدة.",
        intro: "يتساءل كثير من المسافرين عما إذا كان بإمكانهم البقاء مدة أطول قليلًا مما تسمح به تأشيرتهم أو إقامتهم المعفاة من التأشيرة. بعض الدول تسمح بالتمديد للسياح؛ وأخرى فقط في حالات الطوارئ. معرفة الفرق قبل انتهاء وضعك هو ما يفرق بين طلب روتيني وسجل تجاوز مدة.",
        sections: [
          { h: "دول شائعة فيها تمديدات سياحية", p: "تايلاند وإندونيسيا وجورجيا وأرمينيا وعدة دول أمريكية لاتينية تمدد الإقامات السياحية روتينيًا مقابل رسوم. في تايلاند، يُعد التمديد لمدة 30 يومًا إجراءً معياريًا في مكاتب الهجرة؛ وفي إندونيسيا يمكن تمديد التأشيرة عند الوصول مرة واحدة لمدة 30 يومًا أخرى. قدّم الطلب قبل انتهاء إذنك الحالي – معظم الدول ترفض الطلبات المتأخرة." },
          { h: "حيث نادرًا ما تكون التمديدات ممكنة", p: "تمنح دول شنغن تمديدات الإقامة القصيرة فقط في حالات استثنائية: قوة قاهرة أو أسباب إنسانية أو أسباب شخصية جسيمة. «أريد أن أسافر أكثر» غير مقبول. في الولايات المتحدة، يستغرق تمديد التأشيرة السياحية عبر النموذج I-539 شهورًا وهو اجتهادي. تحقق دائمًا من البوابة الرسمية للهجرة في الدولة التي أنت فيها." },
          { h: "استراتيجية الخروج والعودة – ومخاطرها", p: "يغادر بعض المسافرين البلاد ليوم واحد ويعودون للدخول لإعادة تعيين مدتهم – ما يُعرف بجولات التأشيرة. هذا يعمل في أماكن قليلة، لكن كثيرًا من الدول، خاصة في جنوب شرق آسيا ومنطقة شنغن، أدخلت قواعد لحد أدنى للإقامة خارج البلاد، وقد يرفض موظفو الحدود الدخول لمن يكرر ذلك. قد يعني رفض الدخول العودة في الرحلة التالية على نفقتك." },
          { h: "حافظ على اتساق أوراقك", p: "أيًا كان الطريق الذي تختاره، يجب أن تحكي أوراقك قصة واحدة: ختم دخول، ورقم حجز لرحلة خروجك أو مغادرتك، وإذا طلبت تمديدًا فموعدًا مؤكدًا أو إيصالًا. يثق موظفو الهجرة بالأوراق التي يمكنهم التحقق منها، لا بالشروحات." },
        ],
      },
      {
        slug: "what-is-pnr",
        title: "ما هو رقم PNR – ولماذا يهم كل رقم حجز",
        desc: "الكود المكوّن من ستة أحرف في حجزك هو سجل اسم المسافر (PNR): ملف شخصي في نظام شركة الطيران يحتوي مسارك واسمك وحالتك. إليك كيف يعمل وكيف يستخدمه الموظفون.",
        intro: "كل حجز طيران – بتذكرة أو حجز مؤقت – ينشئ سجل اسم مسافر (PNR) يُعرَّف برقم مرجعي من ستة أحرف. هذا الكود الصغير هو كيف تجد شركات الطيران والوكالات ومراكز التأشيرات والسلطات الحدودية حجزك في ثوانٍ.",
        sections: [
          { h: "ماذا يحتوي سجل PNR", p: "يحتوي سجل PNR على اسم المسافر تمامًا كما في جواز السفر، والمسار (الرحلات والتواريخ والوجهة)، وحالة الحجز – صادرة أو محجوزة أو ملغاة – وبيانات الاتصال وطلبات الخدمات الخاصة. يتشارك عدة مسافرين في الحجز الواحد نفس رقم PNR؛ ولهذا تحصل عائلة من أربعة أفراد على رقم واحد." },
          { h: "الفرق بين PNR ورقم التذكرة", p: "رقم PNR ورقم التذكرة شيئان مختلفان. PNR هو سجل الحجز؛ أما رقم التذكرة، الذي يبدأ بكود الشركة المكوّن من ثلاثة أرقام، فهو دليل على دفع الأجرة. الحجز المؤقت له رقم PNR دون رقم تذكرة – وهذا بالضبط هو سبب عدم إمكانية الصعود به إلى الطائرة، لكنه أيضًا سبب كونه مثاليًا كإثبات لمسار مخطط." },
          { h: "من يمكنه الاستعلام عن رقم PNR", p: "يستخدم موظفو شركات الطيران والوكالات أنظمة التوزيع العالمية مثل أماديوس وسابر وترافل بورت للوصول إلى سجلات PNR. وتتحقق مراكز التأشيرات والسفارات عادة من الرقم عبر شركة الطيران أو الخدمة المصدرة. لهذا فإن رقم الحجز الحقيقي قابل للتحقق، بينما ينهار الرقم المختلق عند أول فحص." },
          { h: "كم يبقى رقم PNR في النظام", p: "بمجرد إلغاء الحجز أو انتهائه، يؤرشف سجل PNR بعد فترة – عادة من أيام إلى أسابيع حسب شركة الطيران. ومع ذلك، خلال فترة الحجز يكون السجل حيًّا وقابلًا للاسترجاع، وهذا ما يجعل الحجز المؤقت محدود المدة مستندًا موثوقًا لطلبات التأشيرة." },
        ],
      },
    ],
  },
};
