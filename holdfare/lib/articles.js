// ─── holdfare.com – SEO články (angličtina) ──────────────────────────────────
// Dátovo generované, ale s unikátnym obsahom pre každú krajinu/tému.
// Renderuje ich route /:lang/blog/:slug pre lang=en cez views/article.ejs.

const ORDER_CTA = `<p style="margin-top:32px"><a class="btn" href="/en/order">Get your reservation – from €7.92</a> <a class="btn ghost" href="/en/hotels">Hotel reservation hold</a></p>`;

// ─── Krajiny ──────────────────────────────────────────────────────────────────
const COUNTRIES = [
  {
    slug: "flight-reservation-schengen-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Schengen Visa (2026 Guide)",
    desc: "How to get a verifiable flight reservation for a Schengen visa without buying a ticket. PNR validity, embassy rules, prices and mistakes to avoid.",
    h1: "Flight Reservation for Schengen Visa",
    intro: `Embassies and VFS/TLScontact centres for Schengen short-stay (Type C) visas almost never require a paid ticket – they ask for a <strong>flight reservation</strong>, sometimes called a dummy ticket or hold ticket. Buying a full fare before your visa is approved is risky: Schengen refusal rates run high for first-time applicants from India, Pakistan, the Philippines and Africa, and a non-refundable ticket can mean losing hundreds of euros. A reservation hold with a real, verifiable PNR gives the consulate exactly what it needs while keeping your money safe.`,
    airports: "Paris Charles de Gaulle (CDG), Frankfurt (FRA), Amsterdam Schiphol (AMS), Rome Fiumicino (FCO), Madrid Barajas (MAD) or the main airport of the country you apply to",
    accept: `All 29 Schengen states accept a flight reservation with a verifiable booking reference as part of the visa file. The visa code requires proof of a planned itinerary, not a purchased ticket – consulates explicitly warn applicants not to buy tickets before the decision. What officers check is that the PNR is live when they look it up and that the dates match the rest of your application (hotel bookings, travel insurance, leave letter).`,
    timing: `Schengen visa processing usually takes 15 calendar days (up to 45 in busy periods). Order your reservation so that the hold covers your appointment date and ideally the full review window – the HoldFare 7-day (€19.90) or 21-day (€49.90) hold is built exactly for longer embassy processing.`,
    tips: [
      "Book the reservation in the exact name spelling as your passport – one transposed letter is a common reason consulates reject a file.",
      "Your entry airport should match your first-night hotel; a CDG arrival with a Madrid hotel on day one raises questions.",
      "For multi-country trips, apply at the embassy of your main destination (most nights), not simply your first entry point.",
      "Add a matching hotel reservation hold – a package of flight + hotel in one PNR-style document set looks the most credible.",
    ],
    faq: [
      { q: "Can I use a dummy ticket for a Schengen visa?", a: "Yes. A dummy ticket is simply a real flight reservation that is not paid in full. It carries a live PNR that the embassy can verify, which is what the Schengen visa checklist asks for. It is not a fake document – it is a genuine booking hold." },
      { q: "What happens if the consulate calls the airline to verify my reservation?", a: "The officer looks up your booking reference (PNR) and confirms the passenger name, route and dates. As long as your hold is still active – which is why a 7-day or 21-day hold exists – the verification returns a real result and the reservation is treated as valid." },
      { q: "Should my flight reservation be round-trip?", a: "For a Schengen tourist visa, yes – you must show an exit from the Schengen area before your planned stay ends. A one-way reservation is only appropriate for long-stay national visas (work, study) where a return date cannot be known yet." },
      { q: "How much does a Schengen flight reservation cost?", a: "HoldFare charges a one-time service fee from €7.92 (72 hours, discounted) to €49.90 for a 21-day hold – you are paying for the reservation service, not the airfare. The reservation itself releases automatically when the hold expires." },
    ],
  },
  {
    slug: "dummy-ticket-usa-visa",
    cat: "Visa guides",
    title: "Dummy Ticket for USA Visa: B1/B2 & ESTA Proof of Onward Travel",
    desc: "Flight reservation for US B1/B2 visa application and ESTA trips. What CBP accepts, how long the hold should last and how to verify the PNR.",
    h1: "Dummy Ticket for USA Visa and ESTA Travel",
    intro: `The United States is one of the few destinations where <strong>both</strong> use cases matter: B1/B2 visa applicants need a flight itinerary for the DS-160 and the interview, and ESTA travellers with one-way plans get asked for proof of onward travel at check-in and by CBP. A refundable ticket to the US easily costs €800+, so most applicants use a verifiable reservation hold instead – a real booking with a PNR, never paid in full.`,
    airports: "New York JFK, Los Angeles (LAX), Chicago O'Hare (ORD), Miami (MIA), San Francisco (SFO) or the airport closest to your stated destination",
    accept: `For the B1/B2 interview, consular officers expect a planned itinerary, not a purchased ticket – the Department of State advises applicants not to buy tickets before visa approval. At the border, CBP wants credible evidence you will leave within your authorised stay; a reservation with a live PNR for a departure within your I-94 window satisfies airline check-in agents, who are the strictest checkpoint of all.`,
    timing: `For the visa interview, order the hold a few days before the appointment so the PNR is fresh. For ESTA entry, have the onward reservation active on your travel day – airlines can deny boarding without it, and a 72-hour hold (€9.90) covers a typical trip handily.`,
    tips: [
      "Your return or onward date must fall inside the stay you declare – a 6-month return reservation on a 2-week trip invites secondary inspection.",
      "The name on the reservation must match the passport and the DS-160 exactly, including middle names if they appear in the passport.",
      "A reservation showing onward travel to a third country (e.g. USA → Mexico) works as proof of exit just like a return home.",
      "Keep the PDF confirmation on your phone plus a printed copy – some airline agents ask to see the document itself.",
    ],
    faq: [
      { q: "Do I need an onward ticket to enter the USA on ESTA?", a: "ESTA itself does not require a ticket upload, but airlines and CBP can both demand proof that you will leave the US within 90 days. A verifiable onward or return reservation is the standard answer, and carriers can refuse boarding without one." },
      { q: "Can I show a dummy ticket at the US visa interview?", a: "Yes – the itinerary you bring to a B1/B2 interview is expected to be a reservation, not a paid ticket. Officers actually view a fully paid ticket bought before approval as a financial risk you took unnecessarily." },
      { q: "Is a dummy ticket legal for US immigration?", a: "Yes, when it is a genuine reservation hold with a real PNR. It is legal because the document you present is a true record of a real booking in the airline system. What is illegal is a fabricated PDF with an invented PNR – that is why verifiability matters." },
      { q: "How long should my US onward reservation be valid?", a: "For border checks, it only needs to be live on the day you enter – 72 hours is enough. For a visa application, choose 7 or 21 days so it stays verifiable through the consular review." },
    ],
  },
  {
    slug: "flight-reservation-uk-visa",
    cat: "Visa guides",
    title: "Flight Reservation for UK Visa (Standard Visitor) – 2026 Guide",
    desc: "How to get a verifiable flight reservation for a UK Standard Visitor visa without paying for a ticket. UKVI rules, PNR checks and timing.",
    h1: "Flight Reservation for UK Visa",
    intro: `UK Visas and Immigration asks Standard Visitor applicants for evidence of travel plans, but explicitly does not want you to buy a ticket before the decision. A <strong>flight reservation with a verifiable booking reference</strong> is the accepted middle ground: real booking in the airline system, live PNR, no airfare paid. With UK visitor visa fees already over £100 and refusal rates meaningful for some nationalities, holding a reservation instead of buying a fare is simply the rational move.`,
    airports: "London Heathrow (LHR), London Gatwick (LGW), Manchester (MAN), Birmingham (BHX) or Edinburgh (EDI)",
    accept: `UKVI guidance lists "evidence of your travel plans" – a flight reservation or itinerary – rather than a purchased ticket. Entry clearance officers verify consistency: your arrival date should match your invitation letter or hotel booking, and your departure should fall within the six-month window of a Standard Visitor visa. A live PNR that returns a real result when checked is what separates a reservation from a useless piece of paper.`,
    timing: `UK visitor visa decisions typically take around 3 weeks outside the UK. A 21-day hold (€49.90) keeps your reservation verifiable through most of the review; for priority-service applications, the 7-day hold (€19.90) is usually enough.`,
    tips: [
      "If you are visiting family, align the flight dates with the invitation letter – a mismatch is one of the most common UKVI red flags.",
      "Include a return leg even if you are unsure of the date; 'intended departure' shown on a reservation is fine.",
      "Pair the flight hold with a hotel or host-address confirmation – the UK file is judged as a whole.",
      "Apply for the reservation in the same name order as your passport (given names first, family name last as printed).",
    ],
    faq: [
      { q: "Can I use a flight reservation instead of a ticket for a UK visa?", a: "Yes. UKVI asks for evidence of travel plans, which a reservation with a verifiable PNR satisfies. The guidance actually warns against purchasing travel before a decision is made." },
      { q: "What if UKVI checks my booking reference?", a: "The officer or their verification team looks up the PNR in the airline system and sees a real booking with your name, route and dates. As long as the hold is active, the check passes. This is why holds of 7–21 days exist for longer decisions." },
      { q: "How much does a UK visa flight reservation cost?", a: "At HoldFare the service fee starts at €7.92 for a 72-hour hold (with the welcome discount), €15.92 for 7 days and €39.92 for 21 days – a one-time fee, no airfare involved." },
      { q: "Do I need a return flight reservation for the UK?", a: "You need to show you will leave the UK at the end of your visit. A return reservation is the cleanest proof; an onward reservation to a third country also works for multi-stop trips." },
    ],
  },
  {
    slug: "flight-reservation-canada-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Canada Visitor Visa (TRV) – 2026",
    desc: "Dummy ticket for Canada TRV: what IRCC accepts, how the PNR is checked, biometrics timing and how long your hold should last.",
    h1: "Flight Reservation for Canada Visitor Visa",
    intro: `Canada's Temporary Resident Visa (visitor visa) file is evidence-heavy: proof of funds, ties to home country, travel history – and a planned itinerary. Immigration, Refugees and Citizenship Canada does not require a purchased ticket; a <strong>verifiable flight reservation</strong> documents your plan without the risk of a CAD 1,000+ fare if the visa is refused or delayed.`,
    airports: "Toronto Pearson (YYZ), Vancouver (YVR), Montréal–Trudeau (YUL), Calgary (YYC) or Ottawa (YOW)",
    accept: `IRCC's document checklist accepts an itinerary or reservation as proof of travel plans. Visa officers assess whether your proposed dates are consistent with your employment leave, funds and purpose of visit. A live PNR matters most if the post contacts you for verification – a reservation that has silently expired can sink an otherwise strong file.`,
    timing: `Canada visitor visa processing ranges from a few weeks to several months depending on country of residence. Because biometrics are taken after you apply, order the reservation to cover your submission plus review window – the 21-day hold is the safe choice, and you can always order a fresh one later if processing drags.`,
    tips: [
      "Show funds that comfortably cover the trip your reservation describes – a 3-week itinerary needs a matching bank balance.",
      "If you have US or UK travel history, route your reservation consistently with previous trips; it strengthens the pattern officers look for.",
      "A short first visit (1–2 weeks) with a clean return leg reads better than an ambitious month-long plan for a first-time TRV.",
      "Keep the reservation PDF with your biometrics appointment confirmation – some VAC staff ask for the itinerary.",
    ],
    faq: [
      { q: "Does IRCC require a return ticket for a visitor visa?", a: "No – IRCC asks for a travel itinerary, not purchased tickets. A reservation showing a planned departure from Canada within your authorised stay is the standard evidence." },
      { q: "Is a dummy ticket accepted for Canada biometrics?", a: "Biometrics are about identity, but VAC appointments follow your application, and the itinerary in the file should be verifiable. A real PNR reservation is accepted practice for the itinerary itself." },
      { q: "What if my Canada visa takes longer than my hold?", a: "You can order a fresh reservation at any time – many applicants keep one active during processing. HoldFare delivers a new verifiable PNR within minutes." },
      { q: "One-way or round-trip reservation for Canada?", a: "Round-trip, unless your purpose is immigration-category (work/study permit, where different rules apply). Visitor files should show a clear exit from Canada." },
    ],
  },
  {
    slug: "flight-reservation-australia-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Australia Visitor Visa (Subclass 600)",
    desc: "Onward ticket and flight reservation for Australia tourist visa. Home Affairs requirements, airline check-in checks and PNR validity tips.",
    h1: "Flight Reservation for Australia Visitor Visa (Subclass 600)",
    intro: `Australia enforces onward travel proof twice: Home Affairs wants a planned itinerary with your subclass 600 application, and airlines check exit proof again at boarding because carriers face fines for bringing in passengers without it. A <strong>verifiable reservation hold</strong> solves both at once – a genuine booking with a live PNR, at a fraction of the cost of a refundable fare to Sydney.`,
    airports: "Sydney (SYD), Melbourne (MEL), Brisbane (BNE), Perth (PER) or Adelaide (ADL)",
    accept: `The Department of Home Affairs lists "evidence of your travel plans" in the 600 checklist – a reservation or itinerary, not a paid ticket. Case officers weigh your stated stay against funds and ties; at the airport, the airline simply needs to see a credible exit booking. A reservation that verifies on the airline's own website passes both checks.`,
    timing: `Subclass 600 processing is typically 2–4 weeks from outside Australia (faster for frequent travellers). Time your hold to cover the application review – 7 to 21 days. For the flight itself, remember Australia-bound airlines are strict: have the onward reservation active on departure day regardless of visa status.`,
    tips: [
      "Your exit date must sit inside the stay you declare – Australia's default visitor stay is 3 months per entry.",
      "A return to your home country is strongest; an onward ticket to New Zealand also reads well for multi-stop Pacific trips.",
      "Match your reservation to accommodation: day-one address in the arrival city should appear in your visa file too.",
      "If your visa is still undecided close to departure, simply order a new reservation with updated dates – holds are issued in minutes.",
    ],
    faq: [
      { q: "Can I get an Australia visa with a dummy ticket?", a: "Yes – a real reservation hold (often called a dummy ticket) is accepted evidence of travel plans for subclass 600. It must carry a verifiable PNR; fabricated PDFs are not accepted and are easy for officers to detect." },
      { q: "Do airlines check onward tickets for Australia?", a: "Yes, routinely. Carriers flying to Australia verify exit proof at check-in because they bear the cost of removing inadmissible passengers. A live reservation with a PNR satisfies this check." },
      { q: "How long is an onward reservation valid for Australia?", a: "Only the check moment matters – the day you board and the day you might be asked at immigration. A 72-hour hold covers a single travel day; longer holds cover the visa review period." },
      { q: "How much does an Australia flight reservation cost?", a: "HoldFare's one-time service fee runs from €7.92 (72 h, discounted) to €49.90 (21 days). You pay for the reservation service, not the airfare – the seat releases when the hold expires." },
    ],
  },
  {
    slug: "onward-ticket-thailand",
    cat: "Visa guides",
    title: "Onward Ticket for Thailand: Visa, Visa-Exempt Entry & Airline Checks",
    desc: "Proof of onward travel for Thailand – visa-exempt entry, tourist visa and airline check-in rules. How to get a verifiable reservation in minutes.",
    h1: "Onward Ticket for Thailand",
    intro: `Thailand is the classic onward-ticket checkpoint: immigration officers and airlines both ask for proof that you will leave within 60 days (or your visa's validity), and one-way arrivals get questioned far more often than most travellers expect. A <strong>verifiable onward reservation</strong> – real booking, live PNR, released after the hold – is the standard answer for visa-exempt entries, tourist visa applications and airline boarding alike.`,
    airports: "Bangkok Suvarnabhumi (BKK), Bangkok Don Mueang (DMK), Phuket (HKT), Chiang Mai (CNX) or Krabi (KBV)",
    accept: `Thailand requires proof of onward travel for visa-exempt entries (typically 60 days) and asks tourist-visa applicants for a planned itinerary. Airlines enforce this hardest: if your booking shows no exit, check-in staff can refuse the boarding pass. A reservation with a PNR verifiable on the airline's website clears both immigration and the carrier.`,
    timing: `For visa-exempt entry, the onward reservation only needs to be live when you check in and land – the 72-hour hold (€9.90) fits a normal trip. For a Thai tourist visa application, use a 7-day hold so the booking is verifiable during embassy review.`,
    tips: [
      "Your exit date must be within your permitted stay – for visa-exempt entry that is currently up to 60 days, extendable once.",
      "Any onward destination works: a return home, a flight to Vietnam, Malaysia or Singapore all satisfy the requirement.",
      "Book the reservation in the name exactly as in the passport you will travel on.",
      "Budget airlines flying into Thailand check onward proof most strictly – have the PDF ready on your phone.",
    ],
    faq: [
      { q: "Do I need an onward ticket to enter Thailand?", a: "In practice, yes. The official rule requires proof of onward travel for visa-exempt entries, and airlines ask for it at check-in. Travellers with one-way tickets are regularly asked to show a reservation before boarding." },
      { q: "Can I use a dummy ticket for Thailand immigration?", a: "Yes, if it is a genuine reservation hold with a verifiable PNR. It is a real booking in the airline system – legal to present as your onward plan. Fabricated PDFs with invented references are a different matter and can get you denied entry." },
      { q: "Does my onward flight need to return to my home country?", a: "No. Any exit from Thailand works – a return home or an onward flight to a neighbouring country. What matters is that the departure date falls within your authorised stay." },
      { q: "How fast can I get an onward ticket for Thailand?", a: "With HoldFare the process takes about two minutes: choose your route and dates, pay the service fee, and the PDF confirmation with booking reference and verification QR code arrives by e-mail." },
    ],
  },
  {
    slug: "dummy-ticket-vietnam-visa",
    cat: "Visa guides",
    title: "Dummy Ticket for Vietnam Visa & Airline Check-In (2026)",
    desc: "Flight reservation for Vietnam e-visa and visa-on-arrival: what immigration accepts, airline onward checks and how to verify your PNR.",
    h1: "Dummy Ticket for Vietnam Visa",
    intro: `Vietnam's e-visa system does not always demand an itinerary upload, but airline staff and border officers can both ask for onward or return proof – especially for one-way tickets. A <strong>flight reservation hold with a real PNR</strong> covers the visa file, the check-in desk and immigration in one go, without paying for a fare before your plans are certain.`,
    airports: "Ho Chi Minh City (SGN), Hanoi (HAN), Da Nang (DAD), Nha Trang (CXR) or Phu Quoc (PQC)",
    accept: `Vietnam e-visa applications focus on passport data and entry points, but the arrival side is where proof matters: carriers ask to see an exit booking before boarding Vietnam-bound flights, and immigration can request it on entry. A reservation verifiable on the airline website satisfies both.`,
    timing: `For a visa application, order the hold a few days before submission so the PNR is fresh. For travel itself, keep the onward reservation active on your entry day – the 72-hour plan is designed for exactly this window.`,
    tips: [
      "Match the entry airport on your e-visa to the reservation – SGN, HAN and DAD are separate entry points in the system.",
      "Your exit date should sit within the e-visa validity (up to 90 days) and match your overall itinerary.",
      "A return home is not required – an onward flight to Thailand, Cambodia or Singapore works as exit proof.",
      "Phu Quoc has separate visa-free rules; if that is your only destination, check the current exemption before ordering.",
    ],
    faq: [
      { q: "Is a dummy ticket accepted for Vietnam e-visa?", a: "The e-visa form itself rarely asks for a ticket, but a verifiable reservation is accepted and useful supporting evidence. Where it becomes essential is airline check-in and border control, which can both demand onward proof." },
      { q: "Do airlines check onward tickets for Vietnam?", a: "Yes – Vietnam-bound carriers routinely verify exit proof at check-in to avoid carrier liability for inadmissible passengers. A live PNR reservation is the accepted answer." },
      { q: "Can my onward ticket from Vietnam go to another country?", a: "Yes. Any onward destination outside Vietnam counts as exit proof, as long as the date is within your permitted stay." },
      { q: "How much does a Vietnam flight reservation cost?", a: "The one-time service fee starts at €7.92 for a 72-hour hold (with welcome discount) up to €39.92 for 21 days. No airfare is ever charged – the hold releases automatically." },
    ],
  },
  {
    slug: "onward-ticket-bali-indonesia",
    cat: "Visa guides",
    title: "Onward Ticket for Bali & Indonesia: Entry Rules (2026)",
    desc: "Proof of onward travel for Bali and Indonesia – visa-on-arrival, e-VOA and airline checks. Get a verifiable reservation in minutes.",
    h1: "Onward Ticket for Bali and Indonesia",
    intro: `Bali is one of the world's most common onward-ticket checkpoints: Indonesia requires proof of onward or return travel for visa-on-arrival and visa-exempt entries, and Denpasar arrivals on one-way tickets get questioned constantly. A <strong>real reservation hold with a verifiable PNR</strong> is what immigration and airlines accept – at a tiny fraction of a refundable Jakarta or Denpasar fare.`,
    airports: "Denpasar / Bali (DPS), Jakarta Soekarno–Hatta (CGK), Surabaya (SUB) or Yogyakarta (YIA)",
    accept: `Indonesian immigration lists a return or onward ticket among the entry requirements for visa-on-arrival (30 days, extendable once) and visa-exempt visitors. Airlines check it before boarding Bali flights because they pay the cost of denied entry. A reservation whose PNR verifies on the airline site passes every checkpoint.`,
    timing: `The onward reservation needs to be live on your arrival day and whenever immigration might re-check – for most trips the 72-hour hold is enough. If you are applying for a visa in advance, take the 7-day hold to stay verifiable during review.`,
    tips: [
      "Your exit date must fall within the 30-day VOA window (60 if extended) – a reservation showing a later exit will be questioned.",
      "Onward to Singapore, Kuala Lumpur or Bangkok counts exactly like a return home.",
      "Digital nomads on the second-home or remote-work visas have different rules – this guide covers tourist entry.",
      "Keep the PDF with your arrival card details; some DPS officers ask to see the document, not just hear the booking reference.",
    ],
    faq: [
      { q: "Do I need an onward ticket to enter Bali?", a: "Yes. Indonesia requires proof of onward or return travel for tourist entry, and it is enforced both by airlines at departure and by immigration on arrival in Denpasar." },
      { q: "Is a dummy ticket OK for Indonesia immigration?", a: "Yes, when it is a genuine reservation hold with a verifiable PNR – a real booking in the airline system. What is not acceptable is a fake PDF; officers can check the reference instantly." },
      { q: "Can I enter Indonesia with a one-way ticket?", a: "Only with credible onward proof. Without it, the airline can refuse boarding and immigration can refuse entry. A reservation hold solves the one-way problem." },
      { q: "How quickly can I get an onward ticket for Bali?", a: "About two minutes: pick your route and dates, pay the service fee, and the PDF with booking reference and QR verification arrives by e-mail – usable at check-in the same day." },
    ],
  },
  {
    slug: "flight-reservation-china-visa",
    cat: "Visa guides",
    title: "Flight Reservation for China Visa (2026): Tourist L Visa Guide",
    desc: "Round-trip flight reservation for China tourist visa: consulate requirements, 72/144-hour transit rules and PNR verification explained.",
    h1: "Flight Reservation for China Visa",
    intro: `China's tourist (L) visa requires a round-trip flight booking or reservation as part of the application, and the country's 72/144-hour transit-without-visa policy makes an <strong>onward ticket mandatory</strong> for short transits. Because Chinese consulates are strict about document consistency, a verifiable reservation with a real PNR – matched exactly to your itinerary – is the safest way to file.`,
    airports: "Beijing Capital (PEK) or Daxing (PKX), Shanghai Pudong (PVG), Guangzhou (CAN), Shenzhen (SZX) or Chengdu (TFU)",
    accept: `Chinese consulates accept flight reservations (not paid tickets) for L-visa files and expect the itinerary to match your hotel bookings and invitation letter if any. Visa officers verify consistency more mechanically than many Western posts – dates, names, cities. A live PNR that checks out on the airline system supports the file; an expired or invented one can end it.`,
    timing: `L-visa processing typically runs 4–7 working days with express options. Order the reservation close to your submission so the hold is fresh, and choose the 7-day plan so it stays verifiable through pickup. For transit-without-visa, the onward ticket must be confirmed for a third country within 72/144 hours – a reservation with a live PNR satisfies this.`,
    tips: [
      "Names must match passport characters exactly – Chinese consulates are unforgiving about transliteration mismatches.",
      "For the 144-hour transit policy, your route must be A → China → C, where C is a different country than A; the reservation must show it.",
      "Hotel bookings in China should cover every night of the reservation – gaps are queried.",
      "If applying for a business (M) visa, the invitation letter's dates should match the flight reservation to the day.",
    ],
    faq: [
      { q: "Can I use a flight reservation instead of a ticket for a China visa?", a: "Yes. Chinese consulates accept reservations/itineraries for the flight document and do not require paid tickets for L and M visas. The reservation must be verifiable and consistent with the rest of your file." },
      { q: "Does China require a return ticket?", a: "For tourist L visas you must show a round-trip plan – entry and exit from China. For transit-without-visa you need a confirmed onward ticket to a third country within the 72/144-hour window." },
      { q: "What is verified in a China visa flight reservation?", a: "Consular staff check that the booking reference returns a real booking with your name and dates in the airline system, and that the itinerary matches your hotels and application form. Consistency across documents is the key test." },
      { q: "How much does a China flight reservation cost?", a: "From €7.92 (72 h, discounted) to €49.90 (21 days) as a one-time service fee. The reservation is a real hold – no airfare is purchased or charged." },
    ],
  },
  {
    slug: "flight-reservation-dubai-uae-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Dubai & UAE Visa (2026 Guide)",
    desc: "Dummy ticket for UAE tourist visa and Dubai transit: airline rules, visa-on-arrival nationalities and how to verify your booking reference.",
    h1: "Flight Reservation for Dubai and UAE Visa",
    intro: `The UAE mixes several regimes: visa-on-arrival for dozens of nationalities, pre-arranged tourist visas through airlines and agencies, and strict airline document checks for everyone. Whether you need a visa in advance or just proof of onward travel, a <strong>verifiable reservation hold</strong> covers the application file, Etihad/Emirates check-in desks and immigration.`,
    airports: "Dubai (DXB) or Al Maktoum (DWC), Abu Dhabi (AUH), Sharjah (SHJ) or Ras Al Khaimah (RKT)",
    accept: `UAE immigration and the airlines that sponsor visas (Emirates, Etihad, flydubai, Air Arabia) accept a flight reservation with a real booking reference as the itinerary document. For visa-on-arrival nationalities, the onward or return booking is the document officers ask to see. Either way, the PNR must verify on the airline's website.`,
    timing: `UAE tourist visas process fast – typically 2–5 working days. Order the reservation a day or two before applying so it is fresh, and take the 7-day hold to stay covered through approval. Travellers using visa-on-arrival only need the onward booking active on arrival day.`,
    tips: [
      "State your arrival airport consistently across visa application, reservation and hotel booking – DXB and DWC are different airports.",
      "A return within the visa validity (30 or 90 days) keeps the file clean; onward to Oman or Qatar also works.",
      "If an airline sponsors your visa, its own ticket rules may differ – but the reservation still satisfies the itinerary evidence.",
      "Transit passengers leaving the airport need a transit visa or eligible visa-on-arrival status; keep the onward reservation for the connection.",
    ],
    faq: [
      { q: "Can I apply for a UAE visa with a dummy ticket?", a: "Yes. A genuine reservation hold with a verifiable PNR is accepted as the itinerary document for UAE tourist visa applications and by airlines that process visas on behalf of passengers." },
      { q: "Do I need an onward ticket for Dubai visa on arrival?", a: "Yes – visa-on-arrival nationalities are asked to show a return or onward booking at check-in and on arrival. Without it, the airline can refuse boarding." },
      { q: "How long does a Dubai flight reservation stay valid?", a: "Choose the hold length to match your need: 72 hours for a single arrival day, 7 days for typical visa processing, 21 days for longer reviews. The PNR stays verifiable for the whole hold window." },
      { q: "Is a fake ticket risky for UAE entry?", a: "Very. UAE immigration checks are strict and penalties for document fraud are severe. Only ever use a reservation whose PNR genuinely verifies on the airline system." },
    ],
  },
  {
    slug: "flight-reservation-turkey-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Turkey Visa (2026): e-Visa & Sticker Visa",
    desc: "Dummy ticket for Turkey e-visa and sticker visa applications: what the consulate checks, airline rules and how long your hold should last.",
    h1: "Flight Reservation for Turkey Visa",
    intro: `Turkey is a high-volume visa destination with two tracks: the e-visa for eligible nationalities and the sticker visa via consulates for everyone else. Both look for a credible travel plan, and Turkish Airlines and Pegasus enforce onward-proof at boarding. A <strong>verifiable flight reservation</strong> documents your plan in both tracks without buying a fare upfront.`,
    airports: "Istanbul (IST) or Sabiha Gökçen (SAW), Ankara (ESB), Izmir (ADB) or Antalya (AYT)",
    accept: `Consulates accept a flight reservation as itinerary evidence for sticker visas and e-visa supporting files; officers check that dates match hotel bookings and that the booking reference is real. Istanbul is one of the world's busiest transfer hubs, so airline staff are experienced at spotting invented references – a live PNR is essential.`,
    timing: `Sticker visa processing takes about 5–15 working days; the e-visa is instant once eligible. For sticker applications, order the hold just before submission and take the 7-day or 21-day plan so verification survives the review. E-visa travellers just need the onward booking live on travel days.`,
    tips: [
      "Decide between IST and SAW before booking hotels – they are on opposite sides of Istanbul and the file should be coherent.",
      "Match reservation dates to your hotel confirmations night by night; Turkish consulates check the chain.",
      "A return within your visa validity is expected for tourist files; onward to Greece or Georgia counts as exit proof.",
      "First-time applicants should keep the trip modest (5–10 days) with a clear return – it reads better than a long open plan.",
    ],
    faq: [
      { q: "Can I get a Turkey visa with a flight reservation?", a: "Yes. Turkish consulates accept reservations/itineraries rather than paid tickets for visa files, and a verifiable booking reference is what officers look for if they check." },
      { q: "Is a dummy ticket OK for a Turkish e-visa?", a: "The e-visa itself is issued on eligibility criteria, but carriers and border control can ask for onward proof. A genuine reservation hold covers that requirement." },
      { q: "What do Turkish consulates verify in a flight reservation?", a: "That the PNR returns a real booking with your name and dates, and that the itinerary is consistent with hotels, insurance and your application form." },
      { q: "How much does a Turkey flight reservation cost?", a: "From €7.92 for 72 hours (welcome discount) to €49.90 for 21 days, one-time. No airfare is charged – the reservation releases automatically after the hold." },
    ],
  },
  {
    slug: "flight-reservation-malaysia-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Malaysia Visa & Entry (2026)",
    desc: "Dummy ticket for Malaysia visa applications and visa-free entry: immigration requirements, airline checks and PNR verification tips.",
    h1: "Flight Reservation for Malaysia Visa",
    intro: `Malaysia combines generous visa-free entry for many nationalities with a proper visa track for those who need one – and in both cases, proof of onward or return travel is on the checklist. Airlines into Kuala Lumpur check it at boarding. A <strong>verifiable reservation hold</strong> keeps your file consistent and your money out of a refundable fare.`,
    airports: "Kuala Lumpur International (KUL), Penang (PEN), Kota Kinabalu (BKI) or Langkawi (LGK)",
    accept: `Malaysian immigration lists a return or onward ticket among entry requirements for visa-free visitors, and consulates accept a flight reservation as itinerary evidence for visa applicants. Officers at KLIA see thousands of entries daily; a booking reference that verifies on the airline system is what separates a smooth entry from a secondary inspection.`,
    timing: `Malaysia visa processing (where required) typically takes several working days to a couple of weeks. Order the reservation close to submission with a 7-day hold for review cover. Visa-free travellers only need the onward booking live on arrival day – the 72-hour plan fits.`,
    tips: [
      "Your exit date should sit within the stay you declare at the gate – Malaysia's visa-free windows vary by nationality (commonly 30 or 90 days).",
      "Onward to Singapore, Thailand or Indonesia is fine as exit proof; the destination matters less than the date.",
      "Have accommodation for your first nights ready to show – immigration sometimes asks alongside the onward ticket.",
      "Keep a printed copy: KLIA secondary inspections move faster with documents in hand.",
    ],
    faq: [
      { q: "Do I need an onward ticket to enter Malaysia?", a: "Yes, in practice. It is a listed entry requirement and airlines check it before boarding Malaysia-bound flights. Travellers on one-way tickets should carry a verifiable onward reservation." },
      { q: "Can I use a dummy ticket for a Malaysia visa application?", a: "Yes – a genuine reservation hold with a verifiable PNR is accepted as itinerary evidence. As with all Malaysia documents, consistency with your other bookings matters." },
      { q: "Does my onward ticket need to return to my home country?", a: "No. Any onward destination outside Malaysia works if the date falls within your permitted stay." },
      { q: "How fast can I get a Malaysia flight reservation?", a: "Around two minutes from order to e-mail: pick route and dates, pay the service fee, and the PDF confirmation with booking reference and verification QR arrives immediately." },
    ],
  },
  {
    slug: "onward-ticket-philippines",
    cat: "Visa guides",
    title: "Onward Ticket for the Philippines: Visa & Entry Rules (2026)",
    desc: "Proof of onward travel for the Philippines – tourist visa, visa-exempt entry and strict airline checks at Manila and Cebu. How a verifiable hold works.",
    h1: "Onward Ticket for the Philippines",
    intro: `The Philippines is one of Asia's strictest onward-travel checkpoints: immigration officers ask for a return or onward ticket routinely, and airlines enforce it at check-in because the carrier pays the cost of denied entry. Whether you enter visa-exempt or on a tourist visa, a <strong>verifiable reservation hold with a live PNR</strong> is the accepted proof – without tying up money in a fare you may not use.`,
    airports: "Manila Ninoy Aquino (MNL), Cebu (CEB), Clark (CRK), Davao (DVO) or Iloilo (ILO)",
    accept: `Bureau of Immigration rules list a return or onward ticket as an entry requirement for visa-exempt nationals (typically 30 days) and tourist-visa holders. Officers at MNL and CEB verify booking references directly; a reservation that checks out on the airline's website clears the desk in seconds, while a fabricated document triggers secondary inspection.`,
    timing: `Visa-exempt travellers need the onward reservation active on arrival day – the 72-hour hold (€9.90) covers it. For a tourist visa application, take the 7-day hold so the booking stays verifiable during embassy review, which typically runs 5–10 working days.`,
    tips: [
      "Your exit date must fall within your authorised stay – 30 days for most visa-exempt nationals, extendable at immigration.",
      "Onward to Hong Kong, Singapore, Kuala Lumpur or Bangkok counts exactly like a return home.",
      "Travellers with a Filipino spouse or visa waiver arrangements still get asked for onward proof – keep the reservation ready.",
      "Book in the exact passport name; Philippine officers compare the reservation against the passport character by character.",
    ],
    faq: [
      { q: "Do I need a return ticket to enter the Philippines?", a: "Yes. The Bureau of Immigration lists a return or onward ticket as a standard entry requirement, and airlines check it before boarding. Travellers arriving on one-way tickets are routinely asked to show proof of exit." },
      { q: "Can I use a dummy ticket for Philippine immigration?", a: "Yes, if it is a genuine reservation hold with a verifiable PNR. It is a real booking in the airline system – officers verify it online. Fabricated PDFs are detected quickly and can lead to denied entry." },
      { q: "Does my onward ticket have to go back to my home country?", a: "No. Any onward destination outside the Philippines works as exit proof, as long as the departure date is within your permitted stay." },
      { q: "How much does a Philippines flight reservation cost?", a: "The one-time service fee starts at €7.92 for a 72-hour hold (with the welcome discount) up to €39.92 for 21 days. No airfare is charged – the hold releases automatically." },
    ],
  },
  {
    slug: "onward-ticket-singapore",
    cat: "Visa guides",
    title: "Onward Ticket for Singapore: Entry Requirements (2026)",
    desc: "Proof of onward travel for Singapore – visa-free entry, ICA rules and airline checks at Changi. Get a verifiable reservation hold in minutes.",
    h1: "Onward Ticket for Singapore",
    intro: `Singapore runs one of the world's most efficient borders, but the rules are real: ICA requires proof of onward or return travel for visitors, and Changi check-in agents verify it before boarding. A <strong>verifiable flight reservation hold</strong> satisfies both the airline and immigration at a fraction of a refundable fare to Southeast Asia's busiest hub.`,
    airports: "Singapore Changi (SIN)",
    accept: `The Immigration & Checkpoints Authority lists a confirmed onward or return ticket among the entry requirements for visitors, alongside funds and a valid passport. Singapore officers verify documents digitally and quickly – a booking reference that returns a real result on the airline website is what passes, and the city-state's strict approach to document fraud makes verifiability non-negotiable.`,
    timing: `Visa-free visitors (most nationalities, typically 90 days) need the onward reservation live on arrival day – the 72-hour hold is enough. Nationals who need a visa should take the 7-day hold to stay verifiable during ICA's processing, which is fast but document-driven.`,
    tips: [
      "Your exit date must fall within the stay granted at the checkpoint – Singapore's default visit pass is 90 days for many nationalities, 30 for others.",
      "Onward to Malaysia, Indonesia, Thailand or a return home all work; the destination matters less than the date.",
      "Have proof of funds and accommodation ready alongside the onward ticket – ICA sometimes asks for the set.",
      "Singapore penalties for false documents are severe – only ever present a reservation whose PNR genuinely verifies.",
    ],
    faq: [
      { q: "Do I need an onward ticket to enter Singapore?", a: "Yes. ICA lists a confirmed return or onward ticket as an entry requirement for visitors, and airlines check it before boarding Singapore-bound flights." },
      { q: "Can I use a reservation hold for Singapore immigration?", a: "Yes – a genuine hold with a verifiable PNR is accepted as confirmed onward travel. The booking must return a real result when checked on the airline's website." },
      { q: "How long should my Singapore onward reservation last?", a: "For entry, it only needs to be live on arrival day – 72 hours is enough. For a visa application, choose a 7-day hold so it stays verifiable during ICA review." },
      { q: "How fast can I get an onward ticket for Singapore?", a: "About two minutes: choose route and dates, pay the service fee, and the PDF confirmation with booking reference and QR verification arrives by e-mail – usable at Changi check-in the same day." },
    ],
  },
  {
    slug: "flight-reservation-japan-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Japan Visa (2026): Tourist Visa Guide",
    desc: "Flight itinerary for Japan tourist visa: what embassies accept, the documents checklist and how a verifiable reservation hold works.",
    h1: "Flight Reservation for Japan Visa",
    intro: `Japan's tourist visa file is a model of precision: the embassy checklist asks for a flight itinerary and hotel bookings, and consular staff check that every document tells the same story. A <strong>verifiable flight reservation hold</strong> gives you the itinerary document without buying a fare – and in Japan's system, where document consistency decides outcomes, a booking reference that verifies on the airline site is the safest possible choice.`,
    airports: "Tokyo Haneda (HND) or Narita (NRT), Osaka Kansai (KIX), Nagoya (NGO), Fukuoka (FUK) or Sapporo (CTS)",
    accept: `Japanese embassies accept a flight reservation or itinerary as the travel document for tourist visas – paid tickets before approval are discouraged because a refusal would strand the fare. Consular officers check that dates match the hotel bookings and the schedule of stay form; a live PNR that verifies on the airline's website supports the file at every step.`,
    timing: `Japan tourist visa processing typically takes 5–7 working days after submission (sometimes longer in peak season). Order the reservation shortly before your appointment so the hold is fresh, and take the 7-day plan so it stays verifiable through the decision.`,
    tips: [
      "Complete the schedule of stay form first, then match the flight and hotel reservations to it day by day – Japan checks coherence, not just presence.",
      "Haneda and Narita are both 'Tokyo' on paper but different airports; your first hotel should match the arrival airport.",
      "A first-time application with a modest trip length (1–2 weeks) and a clean return leg reads best.",
      "If travelling in cherry-blossom or autumn season, allow extra embassy processing time and keep the hold long enough (21 days).",
    ],
    faq: [
      { q: "Can I apply for a Japan visa with a flight reservation?", a: "Yes. Japanese embassies accept a reservation/itinerary as the flight document for tourist visa applications – a paid ticket is not required and is discouraged before the decision." },
      { q: "What does the Japan embassy check in a flight reservation?", a: "That the booking reference returns a real booking with your name, route and dates, and that the itinerary is consistent with your schedule of stay and hotel reservations. Consistency across all documents is the key test." },
      { q: "Do I need a return flight reservation for Japan?", a: "Yes – a tourist visa file should show entry and exit from Japan. A return home or onward ticket to a third country both work." },
      { q: "How much does a Japan flight reservation cost?", a: "From €7.92 for 72 hours (welcome discount) to €49.90 for 21 days as a one-time service fee. The reservation is a real hold – no airfare is purchased." },
    ],
  },
  {
    slug: "flight-reservation-south-korea-visa",
    cat: "Visa guides",
    title: "Flight Reservation for South Korea Visa (K-ETA & Tourist Visa)",
    desc: "Flight itinerary for South Korea tourist visa and K-ETA travel: embassy requirements, airline checks and how a reservation hold works.",
    h1: "Flight Reservation for South Korea Visa",
    intro: `South Korea splits visitors into two tracks: K-ETA for eligible nationalities (visa-free, applied online) and a sticker tourist visa for everyone else. Both look for credible travel plans, and Korean carriers check onward proof at boarding. A <strong>verifiable flight reservation hold</strong> documents your itinerary for the embassy or K-ETA file without buying a fare before your plans are certain.`,
    airports: "Seoul Incheon (ICN), Seoul Gimpo (GMP), Busan (PUS), Jeju (CJU) or Daegu (TAE)",
    accept: `Korean consulates accept a flight reservation as the itinerary document for tourist visas; officers check that dates match hotel bookings and the application form. K-ETA itself does not demand an upload, but carriers and Korean immigration can ask for onward or return proof on arrival – a live PNR reservation answers both situations.`,
    timing: `Tourist visa processing runs about 5–10 working days; order the hold close to submission with a 7-day validity. K-ETA travellers only need the onward booking live on travel days – the 72-hour hold fits the typical trip.`,
    tips: [
      "If you transit or visit Jeju's visa-free zone, the rules differ – but a confirmed onward reservation smooths every variant.",
      "Match your arrival airport to your first-night accommodation; Incheon is an hour from central Seoul and files should reflect realistic plans.",
      "A return within your authorised stay (usually 90 days for tourists, 30–90 by nationality) keeps the file clean.",
      "Korean airlines are thorough at check-in – keep the PDF confirmation accessible on your phone.",
    ],
    faq: [
      { q: "Can I get a South Korea visa with a flight reservation?", a: "Yes. Korean consulates accept reservations/itineraries rather than paid tickets for tourist visa files, and a verifiable booking reference is what officers look for if they check." },
      { q: "Do I need an onward ticket with K-ETA?", a: "K-ETA approval does not require a ticket upload, but airlines and immigration can ask for proof of exit. A reservation hold with a live PNR is the standard answer." },
      { q: "What do Korean consulates verify in a flight reservation?", a: "That the PNR returns a real booking with your name and dates, and that the itinerary is consistent with the rest of your file – hotels, funds and application form." },
      { q: "How much does a Korea flight reservation cost?", a: "From €7.92 (72 h, discounted) to €49.90 (21 days), one-time. No airfare is charged – the reservation releases automatically after the hold." },
    ],
  },
  {
    slug: "flight-reservation-egypt-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Egypt Visa & Visa on Arrival (2026)",
    desc: "Dummy ticket for Egypt tourist visa and visa on arrival: consulate rules, Sinai resort specifics and airline onward checks.",
    h1: "Flight Reservation for Egypt Visa",
    intro: `Egypt offers several entry routes – e-visa, visa on arrival for eligible nationalities, and embassy visas – and each involves a credible travel plan. Consulates ask for a flight reservation; airlines into Cairo, Hurghada and Sharm el-Sheikh check onward or return proof at boarding. A <strong>verifiable reservation hold</strong> covers the application file and the airport desk in one document.`,
    airports: "Cairo (CAI), Hurghada (HRG), Sharm el-Sheikh (SSH), Alexandria Borg El Arab (HBE) or Luxor (LXR)",
    accept: `Egyptian consulates accept a flight reservation as the itinerary document for tourist visas, and the e-visa application asks for arrival information that a reservation documents naturally. At the border, visa-on-arrival nationalities are asked to show a return or onward booking. A PNR that verifies on the airline website satisfies every variant.`,
    timing: `Egypt e-visa processing takes around 5–7 working days; embassy visas take 1–2 weeks. Order the hold close to submission with a 7-day validity so the booking stays verifiable through approval. Visa-on-arrival travellers just need the return booking live on arrival day.`,
    tips: [
      "Sinai resort stays (Sharm el-Sheikh) have special visa-free arrangements for many nationalities – but the return booking is still checked by airlines.",
      "Match your arrival airport to your resort; a Hurghada arrival with a Cairo hotel on night one raises questions.",
      "The exit date should sit within the 30-day tourist visa validity.",
      "If applying at the embassy, keep hotel bookings consistent with the flight dates – Egyptian consulates check the chain.",
    ],
    faq: [
      { q: "Can I apply for an Egypt visa with a flight reservation?", a: "Yes. Egyptian consulates and the e-visa system accept reservations/itineraries as the travel document; a paid ticket is not required before approval." },
      { q: "Do I need a return ticket for Egypt visa on arrival?", a: "In practice, yes – immigration asks visa-on-arrival visitors for a return or onward booking, and airlines check it before boarding. A reservation hold with a live PNR satisfies the requirement." },
      { q: "What is verified in an Egypt flight reservation?", a: "That the booking reference returns a real booking with your name, route and dates in the airline system, and that it is consistent with your accommodation plans." },
      { q: "How much does an Egypt flight reservation cost?", a: "From €7.92 for 72 hours (welcome discount) to €49.90 for 21 days, one-time. The reservation is a real hold – no airfare is purchased or charged." },
    ],
  },
  {
    slug: "flight-reservation-morocco-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Morocco Visa (2026): Tourist Visa Guide",
    desc: "Flight itinerary for Morocco tourist visa: consulate requirements, visa-exempt nationalities and verifiable reservation holds.",
    h1: "Flight Reservation for Morocco Visa",
    intro: `Morocco mixes visa-free entry for many nationalities (EU, UK, US, Canada and more) with embassy visas for those who need them. Consulates ask visa-required applicants for a flight reservation, and carriers into Casablanca and Marrakech check return proof at boarding. A <strong>verifiable hold</strong> covers both the visa file and the airline desk.`,
    airports: "Casablanca Mohammed V (CMN), Marrakech Menara (RAK), Agadir (AGA), Tangier (TNG) or Fes (FEZ)",
    accept: `Moroccan consulates accept a flight reservation as the itinerary evidence for tourist visas; officers check that dates match hotel bookings. Visa-exempt visitors still face airline checks for onward or return proof, and Moroccan border officers can ask on arrival. A reservation with a live PNR that verifies on the airline site clears every checkpoint.`,
    timing: `Morocco embassy processing typically takes 5–10 working days. Order the reservation close to submission with a 7-day hold to stay verifiable through the decision. Visa-exempt travellers only need the return booking live on travel days – the 72-hour plan fits.`,
    tips: [
      "Visa-exempt nationalities: you do not need a visa, but you still need exit proof – the airline will ask at check-in.",
      "Match your arrival airport to your first hotel; Casablanca and Marrakech are 3 hours apart by road.",
      "The exit date should sit within your permitted stay (90 days for visa-exempt tourists).",
      "If visiting both Morocco and Spain, a multi-city itinerary with a ferry or flight exit reads well – the reservation just needs to show the exit.",
    ],
    faq: [
      { q: "Can I apply for a Morocco visa with a flight reservation?", a: "Yes. Moroccan consulates accept reservations/itineraries as the flight document for tourist visa applications; a paid ticket before approval is unnecessary." },
      { q: "Do visa-exempt visitors need an onward ticket for Morocco?", a: "The visa waiver covers entry permission, but airlines still check return or onward proof before boarding, and border officers can ask. A reservation hold is the accepted answer." },
      { q: "What do Moroccan consulates check in a flight reservation?", a: "That the booking reference returns a real booking with your name and dates, and that the itinerary is consistent with accommodation and the rest of the file." },
      { q: "How much does a Morocco flight reservation cost?", a: "From €7.92 (72 h, discounted) to €49.90 (21 days) as a one-time service fee. No airfare is charged – the hold releases automatically." },
    ],
  },
  {
    slug: "flight-reservation-south-africa-visa",
    cat: "Visa guides",
    title: "Flight Reservation for South Africa Visa (2026 Guide)",
    desc: "Flight itinerary for South Africa visitor visa: DHA requirements, proof of accommodation and how a verifiable reservation hold works.",
    h1: "Flight Reservation for South Africa Visa",
    intro: `South Africa's visitor visa file is thorough: the Department of Home Affairs wants a flight itinerary, proof of accommodation, funds and a clean application form – all telling the same story. A <strong>verifiable flight reservation hold</strong> supplies the itinerary document without buying a long-haul fare before a decision that can take weeks.`,
    airports: "Johannesburg O.R. Tambo (JNB), Cape Town (CPT), Durban (DUR) or Lanseria (HLA)",
    accept: `South African missions accept a flight reservation or itinerary as the travel document for visitor visas – paid tickets before approval are discouraged given processing times. Officers verify consistency across the file: the reservation dates must match accommodation bookings and the stated purpose. A live PNR that verifies on the airline system supports the application at every check.`,
    timing: `South Africa visitor visa processing varies widely – from a week to several weeks depending on the mission. Order the reservation close to submission and take the 21-day hold (€49.90) so the booking stays verifiable through longer reviews; you can always order a fresh one if processing extends.`,
    tips: [
      "Show funds that comfortably cover the trip your reservation describes – South African files are checked for financial credibility.",
      "Book accommodation for every night and make sure the cities match the flight itinerary day by day.",
      "A modest first-visit plan (1–3 weeks) with a clear return leg reads better than a long open-ended itinerary.",
      "If visiting for family or business, the invitation letter's dates should match the reservation exactly.",
    ],
    faq: [
      { q: "Can I apply for a South Africa visa with a flight reservation?", a: "Yes. South African missions accept a reservation/itinerary as the flight document for visitor visas – a paid ticket is not required and is risky given variable processing times." },
      { q: "What does Home Affairs verify in a flight reservation?", a: "That the booking reference returns a real booking with your name, route and dates in the airline system, and that the itinerary is consistent with accommodation, funds and your application form." },
      { q: "Do I need a return flight reservation for South Africa?", a: "Yes – the file should show you will leave South Africa within your authorised stay. A return home or onward ticket to a neighbouring country both work." },
      { q: "How much does a South Africa flight reservation cost?", a: "From €7.92 for 72 hours (welcome discount) to €49.90 for 21 days, one-time. The reservation is a real hold – no airfare is purchased." },
    ],
  },
  {
    slug: "flight-reservation-brazil-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Brazil Visa (2026): Tourist Visa Guide",
    desc: "Flight itinerary for Brazil tourist visa: consulate requirements, visa waiver changes and how a verifiable reservation hold works.",
    h1: "Flight Reservation for Brazil Visa",
    intro: `Brazil's visa rules have shifted in recent years – several nationalities moved between visa-required and visa-waiver status – so checking your current requirement is step one. Visa-required applicants face a consulate file that includes a flight itinerary, and carriers check return proof at boarding. A <strong>verifiable reservation hold</strong> adapts to either situation without a committed fare.`,
    airports: "São Paulo Guarulhos (GRU), Rio Galeão (GIG), Brasília (BSB), Salvador (SSA) or Florianópolis (FLN)",
    accept: `Brazilian consulates accept a flight reservation or itinerary as the travel document for tourist visas; officers assess whether the plan is consistent with funds and the stated stay. Visa-waiver visitors still face airline checks for onward or return proof. In both cases, a booking reference that verifies on the airline's website is what carries the document.`,
    timing: `Brazil consular processing typically takes 5–15 working days depending on the mission. Order the reservation just before submission with a 7-day hold so it stays verifiable through the review; visa-waiver travellers only need the return booking live on travel days.`,
    tips: [
      "Check your nationality's current Brazil status before applying – the visa-waiver list has changed recently and rules differ by passport.",
      "Match entry and exit airports to your itinerary; Brazil is continental and implausible routes get noticed.",
      "The exit date should sit within the 90-day stay Brazil grants most tourists (extendable once).",
      "Yellow-fever documentation and onward proof are separate checks – carry both.",
    ],
    faq: [
      { q: "Can I apply for a Brazil visa with a flight reservation?", a: "Yes. Brazilian consulates accept reservations/itineraries as the flight document for tourist visas; a paid ticket before approval is not required." },
      { q: "Do visa-waiver visitors need an onward ticket for Brazil?", a: "Airlines check return or onward proof before boarding Brazil-bound flights, and federal police can ask on arrival. A reservation hold with a live PNR satisfies the requirement." },
      { q: "What do Brazilian consulates verify in a flight reservation?", a: "That the PNR returns a real booking with your name, route and dates, and that the itinerary is plausible and consistent with the rest of your file." },
      { q: "How much does a Brazil flight reservation cost?", a: "From €7.92 (72 h, discounted) to €49.90 (21 days), one-time. No airfare is charged – the reservation releases automatically after the hold." },
    ],
  },
  {
    slug: "onward-ticket-mexico",
    cat: "Visa guides",
    title: "Onward Ticket for Mexico: FMM, Tourist Visa & Airline Checks",
    desc: "Proof of onward travel for Mexico – tourist entry, FMM rules and strict airline checks at Cancun and Mexico City. Verifiable holds explained.",
    h1: "Onward Ticket for Mexico",
    intro: `Mexico is Latin America's most common onward-ticket checkpoint: airlines into Cancun and Mexico City verify exit proof at check-in, and INM immigration officers ask for it on arrival, especially from visitors on one-way plans. A <strong>verifiable reservation hold</strong> clears both – a real booking with a live PNR, at a fraction of a refundable fare.`,
    airports: "Mexico City (MEX), Cancun (CUN), Guadalajara (GDL), Monterrey (MTY) or Los Cabos (SJD)",
    accept: `Mexico's entry rules require visitors to show they will leave – a return or onward ticket is the standard proof, alongside the FMM form (completed online or on arrival). Airlines enforce this hardest because they absorb the cost of denied entry; INM officers re-check at the border. A reservation whose PNR verifies on the airline website passes both.`,
    timing: `Most visitors do not need a visa in advance (tourist stay up to 180 days granted at the border), so the onward reservation only needs to be live on travel days – the 72-hour hold covers a typical trip. If you do need a consular visa, take the 7-day hold to stay verifiable during processing.`,
    tips: [
      "The exit date should be within the 180-day window – Mexico's tourist stay is generous, but the reservation must still show a credible exit.",
      "Onward to the US, Guatemala or a return home all work; US-bound onward reservations get extra scrutiny, so keep them realistic.",
      "Cancun charter desks are strict – have the PDF confirmation on your phone before joining the queue.",
      "If entering by land, the same onward-proof rule applies at the INM office.",
    ],
    faq: [
      { q: "Do I need an onward ticket to enter Mexico?", a: "Yes. Mexico requires proof that visitors will leave within their authorised stay. Airlines check it at check-in and INM can ask on arrival – one-way arrivals without onward proof risk being denied boarding or entry." },
      { q: "Can I use a dummy ticket for Mexico immigration?", a: "Yes, when it is a genuine reservation hold with a verifiable PNR. INM officers and airlines can check the reference instantly – only a real booking survives that check." },
      { q: "Does my onward ticket need to return to my home country?", a: "No. Any onward destination outside Mexico works – the US, Central America or a return home – as long as the date falls within your permitted stay." },
      { q: "How fast can I get an onward ticket for Mexico?", a: "About two minutes: choose your route and dates, pay the service fee, and the PDF confirmation with booking reference and verification QR arrives by e-mail – ready for the Cancun or Mexico City check-in desk the same day." },
    ],
  },
  {
    slug: "flight-reservation-argentina-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Argentina Visa & AVE (2026)",
    desc: "Flight itinerary for Argentina tourist visa and AVE electronic authorization: consulate requirements and verifiable reservation holds.",
    h1: "Flight Reservation for Argentina Visa",
    intro: `Argentina offers three entry routes: visa-free entry for many nationalities, the AVE electronic travel authorization for passport holders with valid US/Schengen/Canadian visas, and embassy tourist visas for everyone else. Airlines check return proof at boarding across all three. A <strong>verifiable reservation hold</strong> documents your plan wherever you fit.`,
    airports: "Buenos Aires Ezeiza (EZE) or Aeroparque (AEP), Córdoba (COR), Mendoza (MDZ) or Bariloche (BRC)",
    accept: `Argentine consulates accept a flight reservation or itinerary as the travel document for tourist visas; officers check consistency with accommodation and funds. AVE is issued against your existing visas and does not demand an upload, but carriers still verify onward or return proof before boarding. A live PNR reservation serves all three entry routes.`,
    timing: `Embassy processing typically takes 1–3 weeks; AVE is much faster. Order the reservation close to submission with a 7-day hold for embassy files; visa-free and AVE travellers only need the return booking active on travel days – the 72-hour plan fits.`,
    tips: [
      "AVE eligibility depends on holding a valid US B1/B2, Schengen or Canadian visa – check yours is still valid before applying.",
      "Match your arrival airport to your first hotel; Ezeiza and Aeroparque serve different parts of Buenos Aires.",
      "The exit date should sit within the 90-day tourist stay Argentina grants most visitors.",
      "If planning side trips to Chile or Uruguay, a multi-city reservation showing the regional exit reads well.",
    ],
    faq: [
      { q: "Can I apply for an Argentina visa with a flight reservation?", a: "Yes. Argentine consulates accept reservations/itineraries as the flight document; a paid ticket before approval is not required." },
      { q: "Do I need an onward ticket with AVE?", a: "AVE approval does not require an upload, but airlines check onward or return proof before boarding Argentina-bound flights. A reservation hold with a live PNR is the standard answer." },
      { q: "What do Argentine consulates verify in a flight reservation?", a: "That the booking reference returns a real booking with your name and dates, and that the itinerary is consistent with accommodation and funds in the file." },
      { q: "How much does an Argentina flight reservation cost?", a: "From €7.92 for 72 hours (welcome discount) to €49.90 for 21 days, one-time. No airfare is charged – the hold releases automatically." },
    ],
  },
  {
    slug: "onward-ticket-new-zealand",
    cat: "Visa guides",
    title: "Onward Ticket for New Zealand: NZeTA & Proof of Onward Travel",
    desc: "Proof of onward travel for New Zealand – NZeTA, visitor visa and airline checks. Verifiable reservation holds explained for AU-bound routes.",
    h1: "Onward Ticket for New Zealand",
    intro: `New Zealand is explicit: NZeTA holders must hold a ticket to leave the country, and airlines verify exit proof before boarding Auckland-bound flights. Whether you travel on an NZeTA or a visitor visa, a <strong>verifiable reservation hold</strong> is the accepted proof – at a fraction of a refundable long-haul fare to the South Pacific.`,
    airports: "Auckland (AKL), Christchurch (CHC), Wellington (WLG) or Queenstown (ZQN)",
    accept: `Immigration New Zealand's NZeTA documentation states travellers must have a ticket to leave before their stay expires – one of the few systems where the onward requirement is written into the pre-travel authority itself. Airlines check it at departure because carriers are fined for inadmissible passengers. A reservation with a PNR verifiable on the airline's website satisfies both the authority and the carrier.`,
    timing: `NZeTA processing is typically fast (minutes to 72 hours), and visitor visas take a few weeks. Order the onward reservation to be live on your departure day – the 72-hour hold is built for the travel window. For visitor visa files, take the 7-day hold so the itinerary stays verifiable during review.`,
    tips: [
      "Your exit date must sit inside the stay you declare – NZeTA and visitor visas typically allow up to 3 months per visit.",
      "A return home or onward to Australia, Fiji or Asia both work; the destination matters less than the date.",
      "Working Holiday and student visas have different rules – this guide covers tourist entry.",
      "Keep the PDF confirmation handy: New Zealand check-in agents ask to see the document itself, not just hear the reference.",
    ],
    faq: [
      { q: "Do I need an onward ticket to enter New Zealand?", a: "Yes – the NZeTA terms explicitly require a ticket to leave New Zealand before your stay ends, and airlines verify exit proof at check-in. Travellers without it risk being denied boarding." },
      { q: "Can I use a dummy ticket for New Zealand entry?", a: "Yes, when it is a genuine reservation hold with a verifiable PNR. It is a real booking in the airline system – exactly what the NZeTA terms and airline checks look for." },
      { q: "How long should my onward reservation be valid for NZ?", a: "Only the travel window matters – the day you board and arrive. A 72-hour hold covers a typical trip; visa applicants should use 7-day holds for review cover." },
      { q: "How fast can I get an onward ticket for New Zealand?", a: "Around two minutes: choose your route and dates, pay the service fee, and the PDF confirmation with booking reference and QR verification arrives by e-mail – ready for the Auckland check-in desk." },
    ],
  },
  {
    slug: "flight-reservation-saudi-arabia-visa",
    cat: "Visa guides",
    title: "Flight Reservation for Saudi Arabia Visa (eVisa & Embassy)",
    desc: "Flight itinerary for Saudi Arabia eVisa and embassy visa: requirements, airline checks and verifiable reservation holds explained.",
    h1: "Flight Reservation for Saudi Arabia Visa",
    intro: `Saudi Arabia has opened tourism aggressively since 2019, with an eVisa for dozens of nationalities and embassy visas for others. The eVisa application asks for arrival details, carriers check return proof at boarding, and the Kingdom's rules on document accuracy are strict. A <strong>verifiable flight reservation hold</strong> covers the itinerary need in every channel.`,
    airports: "Riyadh King Khalid (RUH), Jeddah King Abdulaziz (JED), Dammam King Fahd (DMM) or Madinah (MED)",
    accept: `The Saudi eVisa portal accepts a flight reservation as the travel document; embassy files likewise ask for a planned itinerary rather than a paid ticket. Saudi authorities verify bookings digitally, and carriers enforce exit proof at departure. Given the Kingdom's strict approach to document accuracy, a PNR that genuinely verifies is essential – fabricated documents carry serious consequences.`,
    timing: `Saudi eVisa processing is typically fast (minutes to a few days); embassy visas take 1–3 weeks. Order the hold close to submission with a 7-day validity for embassy files; eVisa travellers only need the return booking live on travel days.`,
    tips: [
      "The eVisa allows multiple entries over a year with stays up to 90 days – your reservation exit date must fit the stay you declare per visit.",
      "Match your arrival airport to your first hotel; Jeddah for Umrah-plus-tourism, Riyadh for business routes.",
      "Respect local norms in your declared itinerary – some combinations (e.g. remote border crossings) invite questions.",
      "Women travellers no longer need a guardian for tourist visas, but file consistency matters for everyone.",
    ],
    faq: [
      { q: "Can I apply for a Saudi eVisa with a flight reservation?", a: "Yes. The eVisa portal accepts reservations/itineraries as the travel document; a paid ticket before approval is not required." },
      { q: "Do I need a return ticket for Saudi Arabia entry?", a: "Airlines check return or onward proof before boarding Saudi-bound flights, and border authorities can ask. A reservation hold with a live PNR satisfies the requirement." },
      { q: "What is verified in a Saudi flight reservation?", a: "That the booking reference returns a real booking with your name, route and dates in the airline system. Saudi checks are strict and digital – verifiability is non-negotiable." },
      { q: "How much does a Saudi Arabia flight reservation cost?", a: "From €7.92 for 72 hours (welcome discount) to €49.90 for 21 days, one-time. The reservation is a real hold – no airfare is purchased or charged." },
    ],
  },
];

// ─── Generátor krajinných článkov ─────────────────────────────────────────────
function countryArticle(c) {
  const faqHtml = c.faq.map(f => `<h3>${f.q}</h3>\n<p>${f.a}</p>`).join("\n");
  const tipsHtml = c.tips.map(t => `<li>${t}</li>`).join("\n");
  return {
    slug: c.slug,
    cat: c.cat,
    title: c.title,
    desc: c.desc,
    h1: c.h1,
    faq: c.faq,
    body: `
<p>${c.intro}</p>
<h2>Is a flight reservation accepted for this visa?</h2>
<p>${c.accept}</p>
<h2>How to get your reservation in three steps</h2>
<ul>
<li><strong>Choose your route and dates</strong> – pick realistic entry and exit dates within your planned stay. Common arrival airports: ${c.airports}.</li>
<li><strong>Enter traveller details</strong> – the name must match your passport exactly; add a hotel hold if you want a complete flight + hotel file.</li>
<li><strong>Receive the PDF confirmation</strong> – a booking reference (PNR) with a QR code arrives by e-mail within minutes. Anyone – embassy, airline, immigration – can verify it online.</li>
</ul>
<h2>How long should the hold last?</h2>
<p>${c.timing}</p>
<h2>Common mistakes to avoid</h2>
<ul>${tipsHtml}</ul>
${ORDER_CTA}
<h2>Frequently asked questions</h2>
${faqHtml}
<p class="muted" style="margin-top:28px">Related: <a href="/en/blog/holdfare-vs-dummy-ticket">HoldFare vs a classic dummy ticket</a> · <a href="/en/blog/how-to-verify-flight-reservation-pnr">How to verify a PNR</a> · <a href="/en/blog/hotel-reservation-for-visa">Hotel reservation for visa applications</a></p>`,
  };
}


// ─── Porovnávacie a všeobecné články ──────────────────────────────────────────
const GENERAL = [
  {
    slug: "holdfare-vs-dummy-ticket",
    cat: "Comparisons",
    title: "HoldFare vs Dummy Ticket Services: What Is the Difference?",
    desc: "HoldFare creates real, verifiable reservation holds with a live PNR – not edited PDFs. How we compare to classic dummy ticket sites and why verifiability matters.",
    h1: "HoldFare vs a Classic Dummy Ticket",
    faq: [
      { q: "Is HoldFare a dummy ticket service?", a: "We provide what the market calls a dummy ticket – but a genuine one: a real reservation in the airline booking system with a live PNR, not an edited image or fabricated PDF. The name is similar, the product category is very different." },
      { q: "Why does verifiability matter so much?", a: "Embassies, airlines and immigration officers can check any booking reference online in seconds. A verifiable PNR returns a real booking; a fake one returns nothing – and being caught with a fabricated document can end a visa file or get you denied entry." },
      { q: "How long does a HoldFare reservation last?", a: "You choose: 72 hours, 7 days or 21 days for flights (€9.90 / €19.90 / €49.90, from €7.92 with the welcome code), and 7, 14 or 31 days for hotels. The PNR stays verifiable for the entire hold window." },
      { q: "What do I actually receive?", a: "A PDF confirmation with your booking reference (PNR), flight details and a QR code that opens live verification. It arrives by e-mail within minutes of payment." },
    ],
    body: `
<p>Search for a "dummy ticket" and you will find two very different products hiding under the same name. Understanding the difference is the single most important thing before you attach anything to a visa file or show anything at an airport.</p>
<h2>The two kinds of "dummy ticket"</h2>
<p><strong>1. Fabricated PDFs.</strong> Some services sell a Photoshop-edited image of a ticket with an invented booking reference. It looks convincing on paper, but the PNR does not exist in any airline system. The moment a consular officer, airline agent or border officer checks it – and they can check in seconds on the airline's website – the document is worthless and your credibility is gone. Presenting a fabricated document can also have legal consequences.</p>
<p><strong>2. Genuine reservation holds.</strong> HoldFare creates a real booking in the reservation system – the same kind of hold travel agencies use – with a live, six-character booking reference (PNR). Anyone can verify it: the embassy, the airline, immigration. You are paying for a verifiable reservation service, not for artwork.</p>
<h2>Side-by-side</h2>
<ul>
<li><strong>PNR verification:</strong> HoldFare – real, live reference. Classic dummy sites – invented or expired reference.</li>
<li><strong>Risk at the embassy:</strong> HoldFare – the document checks out. Fabricated PDFs – instant rejection if verified.</li>
<li><strong>Delivery:</strong> both promise "minutes by e-mail" – but only one sends a document that survives verification.</li>
<li><strong>Price:</strong> fabricated PDFs can be cheaper because there is no real booking behind them; HoldFare's €9.90–€49.90 one-time fee covers an actual reservation hold.</li>
</ul>
<h2>When a hold is the right tool</h2>
<p>Use a verifiable hold when you need proof of onward travel, a flight itinerary for a visa application, or a hotel reservation for a visa file – and buying the real ticket or stay is premature. The hold releases automatically when it expires; you never pay airfare.</p>
${ORDER_CTA}
<h2>Frequently asked questions</h2>`,
  },
  {
    slug: "dummy-ticket-vs-onward-ticket",
    cat: "Comparisons",
    title: "Dummy Ticket vs Onward Ticket: What Is the Difference?",
    desc: "Dummy ticket, onward ticket, flight reservation – the names overlap. What each term means, when you need which one, and what immigration accepts.",
    h1: "Dummy Ticket vs Onward Ticket",
    faq: [
      { q: "Is a dummy ticket the same as an onward ticket?", a: "Practically yes – both are verifiable flight reservations that are not paid tickets. 'Dummy ticket' is the older term used around visa applications; 'onward ticket' is used at borders. A genuine provider's product covers both needs." },
      { q: "Which one do I need for a visa application?", a: "For visa files you need a round-trip reservation (dummy ticket) showing entry and exit. For border checks you need an onward ticket proving you will leave the country. One genuine reservation hold can serve both if the dates work." },
      { q: "Can either be used to fly?", a: "No. Both are reservations, not paid tickets – you cannot check in or board with them. They exist to document your travel plan for visa and immigration purposes." },
      { q: "How much should I pay?", a: "Expect a one-time service fee of roughly €8–€50 depending on hold length. Be sceptical of prices that look too cheap – a real booking has real costs behind it; a fabricated PDF does not." },
    ],
    body: `
<p>The terminology around reservation holds is genuinely confusing because three terms describe almost the same document. Here is the clean map.</p>
<h2>What each term means</h2>
<p><strong>Dummy ticket</strong> – the traditional visa-world term for a flight reservation used in an application instead of a purchased ticket. "Dummy" refers to the fact that no fare is paid; the reservation itself is real and verifiable.</p>
<p><strong>Onward ticket</strong> – the border-control term: a reservation proving you will leave the country you are entering. Thailand, Indonesia, the Philippines and many Latin American countries ask for onward proof at check-in or on arrival.</p>
<p><strong>Flight reservation</strong> – the formal term embassies use in checklists ("evidence of travel plans", "flight itinerary"). It is the same document again.</p>
<h2>Which one do you need?</h2>
<ul>
<li><strong>Visa application</strong> (Schengen, UK, Canada, Australia, China…): a round-trip <em>flight reservation</em> matched to your dates, hotel bookings and insurance.</li>
<li><strong>Border / airline check with a one-way plan</strong>: an <em>onward ticket</em> to any third country within your permitted stay.</li>
<li><strong>Both at once</strong>: a round-trip reservation hold works for the visa file and doubles as onward proof on entry.</li>
</ul>
<h2>What never changes</h2>
<p>Whatever the name, the document must carry a real, verifiable booking reference. Every legitimate use case – embassy, airline, immigration – ends with someone typing your PNR into an airline website. A reservation that verifies is accepted everywhere; one that does not is a liability everywhere.</p>
${ORDER_CTA}
<h2>Frequently asked questions</h2>`,
  },
  {
    slug: "dummy-ticket-vs-refundable-ticket",
    cat: "Comparisons",
    title: "Dummy Ticket vs Refundable Ticket: Which Proof of Onward Travel?",
    desc: "Compare costs, risks and verification of dummy ticket reservation holds versus fully refundable fares – and which option fits visa and onward travel needs.",
    h1: "Dummy Ticket vs Refundable Ticket",
    faq: [
      { q: "Is a refundable ticket better than a dummy ticket?", a: "Only if you are certain of your dates and can tie up the fare. For visa applications a refundable ticket is usually unnecessary – embassies accept reservations – and for border checks a hold is faster and cheaper." },
      { q: "What does a refundable ticket really cost?", a: "Refundable fares typically run 2–5× the cheapest fare (often €500–€1,500+ long-haul), refunds take days to weeks, and some 'refundable' fares still carry fees. The €9.90–€49.90 hold fee is the budget comparison." },
      { q: "Do airlines hold my money on a refundable booking?", a: "Yes – the full fare is charged to your card immediately and returned later. During a visa review that can mean weeks with hundreds or thousands of euros locked up." },
      { q: "When should I still buy a refundable ticket?", a: "When your dates are fixed, the visa is essentially certain (e.g. renewal of an existing visa), or the destination's rules explicitly demand a paid ticket – rare for tourist visas, but check your specific case." },
    ],
    body: `
<p>Travellers comparing their options for visa or onward-travel proof usually narrow it to two: a reservation hold ("dummy ticket") or a fully refundable fare. Here is the honest comparison.</p>
<h2>Cost and cash flow</h2>
<p>A refundable ticket ties up the entire fare – commonly €300–€1,500 or more on intercontinental routes – from the day you book until the refund lands, which can take 5–20 business days. A reservation hold costs a one-time service fee of €9.90–€49.90 and nothing else, because no fare is ever charged.</p>
<h2>Risk profile</h2>
<ul>
<li><strong>Visa refused:</strong> refundable ticket → you must cancel and wait for the refund; hold → nothing to cancel, the reservation simply expires.</li>
<li><strong>Dates change:</strong> refundable fares often change with fees anyway; a fresh hold with new dates costs minutes and a small fee.</li>
<li><strong>Verification:</strong> both verify during the validity window – a refundable ticket as long as you keep it, a hold for 72 hours to 21 days.</li>
</ul>
<h2>Which to choose</h2>
<p>For visa applications, embassies themselves advise against buying tickets before approval – a reservation is what the checklist asks for. For border checks, officers need credible exit proof, not a paid seat. The refundable ticket only wins when your travel is certain and you want a document with no expiry; for everything else, the hold is cheaper, faster and carries zero financial risk.</p>
${ORDER_CTA}
<h2>Frequently asked questions</h2>`,
  },
  {
    slug: "how-to-verify-flight-reservation-pnr",
    cat: "Guides",
    title: "How to Verify a Flight Reservation PNR (Booking Reference)",
    desc: "A booking reference (PNR) can be checked in seconds on the airline's website. How verification works, what a valid result looks like, and red flags.",
    h1: "How to Verify a Flight Reservation PNR",
    faq: [
      { q: "What is a PNR?", a: "PNR (Passenger Name Record) is the six-character booking reference – letters and numbers like X7QK2Z – that identifies a reservation in the airline system. Every genuine flight reservation has one." },
      { q: "How long does verification take?", a: "Under a minute. Open the airline's 'Manage booking' page, enter the reference and the passenger's last name, and the booking appears – or it does not." },
      { q: "What if the PNR shows nothing?", a: "Either the hold has expired, or the document was never a real booking. For embassy purposes an expired hold must be replaced with a fresh one before submission." },
      { q: "Does HoldFare provide verifiable PNRs?", a: "Yes. Every HoldFare confirmation includes a booking reference and a QR code that opens live verification, and the reservation stays verifiable for the full hold window – 72 hours, 7 days or 21 days." },
    ],
    body: `
<p>Every legitimate flight reservation carries a six-character booking reference called a PNR. Verification is simple, public and takes less than a minute – which is exactly why embassies, airlines and border officers rely on it.</p>
<h2>How to check any PNR in three steps</h2>
<ul>
<li><strong>Find the airline</strong> on the reservation document, then open its website (e.g. the carrier shown on your itinerary).</li>
<li><strong>Open "Manage my booking" / "My trips"</strong> – every major airline has this on its homepage.</li>
<li><strong>Enter the booking reference and the passenger's family name</strong> exactly as printed. A real reservation returns your name, route and dates instantly.</li>
</ul>
<p>You can also scan the QR code on a HoldFare confirmation – it opens the verification directly.</p>
<h2>What the result tells you</h2>
<p><strong>Booking found:</strong> the reservation is live in the airline system. Note the flight dates – a hold verifies only within its validity window.</p>
<p><strong>Nothing found:</strong> three possibilities. The hold expired (reservations release automatically when the window closes). The name was typed differently than booked. Or the document was fabricated – an invented reference on an edited PDF. Only the first two are fixable.</p>
<h2>Red flags when buying a reservation</h2>
<ul>
<li>No booking reference at all, or a reference longer/shorter than six characters.</li>
<li>A provider who refuses to say which airline the booking is on.</li>
<li>Verification that only works through the provider's own link and nowhere else.</li>
<li>Prices that are suspiciously low – a real booking has real costs.</li>
</ul>
<p>HoldFare confirmations always state the operating airline and include both the PNR and a QR code for direct verification, and the reservation remains verifiable for the entire hold you paid for.</p>
${ORDER_CTA}
<h2>Frequently asked questions</h2>`,
  },
  {
    slug: "hotel-reservation-for-visa",
    cat: "Guides",
    title: "Hotel Reservation for Visa Applications: How Holds Work",
    desc: "Embassies ask for proof of accommodation, not paid hotel stays. How a verifiable hotel reservation hold works for Schengen, UK, US and other visas.",
    h1: "Hotel Reservation for Visa Applications",
    faq: [
      { q: "Do I need to pay for the hotel before my visa is approved?", a: "No. Consulates ask for proof of accommodation – a reservation confirming your stay – not proof of payment. Paid, non-refundable bookings before a decision are an unnecessary financial risk." },
      { q: "How long is a hotel reservation hold valid?", a: "HoldFare hotel holds last 7, 14 or 31 days (€7.90 / €21.90 / €35.90, discounted to €6.32–€28.72 with the welcome code) – long enough to cover typical embassy review times." },
      { q: "Can I combine a hotel hold with a flight hold?", a: "Yes – the pack option adds a hotel hold to your flight reservation for half the hotel fee, in a single order and a single payment, delivered as one consistent document set." },
      { q: "What does the hotel confirmation include?", a: "Hotel name, address, phone, check-in and check-out dates, guest name and a booking reference – everything consulates list under proof of accommodation." },
    ],
    body: `
<p>Proof of accommodation sits next to the flight reservation on virtually every tourist visa checklist – Schengen, UK, Canada, Australia and most of the world. And just like the flight document, it is a reservation the consulate wants, not a paid, non-refundable stay.</p>
<h2>Why paying early is a bad trade</h2>
<p>A typical application needs hotel evidence for your whole trip. Paying upfront locks your money into stays you may not use if the visa is delayed or refused – and date changes on prepaid rates often cost fees. A reservation hold documents the identical itinerary at a fraction of the exposure: €7.90–€35.90 one-time, released automatically after the hold.</p>
<h2>Consistency is what gets checked</h2>
<ul>
<li>Hotel dates must cover your flight dates – arrival night to departure night.</li>
<li>The guest name must match the passport and the flight reservation.</li>
<li>The city must match your application form's itinerary day by day.</li>
<li>For Schengen multi-country trips, the country where you sleep most nights determines which embassy you apply to – your reservations should tell that story.</li>
</ul>
<h2>Flight + hotel in one order</h2>
<p>HoldFare's pack adds a hotel hold to any flight reservation for half the hotel fee, in one checkout, with one consistent set of dates across both documents – the cleanest possible file for the officer reviewing your application.</p>
<p><a class="btn" href="/en/hotels">Get a hotel reservation hold</a> <a class="btn ghost" href="/en/order">Flight + hotel pack</a></p>
<h2>Frequently asked questions</h2>`,
  },
  {
    slug: "proof-of-onward-travel-explained",
    cat: "Guides",
    title: "Proof of Onward Travel: What It Is and How to Get It (2026)",
    desc: "Many countries demand proof you will leave again. What counts as onward-travel proof, which countries enforce it hardest and how a reservation hold solves it.",
    h1: "Proof of Onward Travel, Explained",
    faq: [
      { q: "Which countries require proof of onward travel?", a: "Most enforce it in practice for visitors on one-way plans – notably Thailand, Indonesia (Bali), the Philippines, Malaysia, Vietnam, much of Latin America, and airlines flying to the US, UK, Australia and New Zealand. Rules change, so check your destination before travel." },
      { q: "What documents count as onward proof?", a: "A return or onward flight reservation with a verifiable booking reference is the standard. Some countries also accept overland exit tickets or ferry bookings, but a flight reservation is accepted everywhere." },
      { q: "Who actually checks it – the airline or immigration?", a: "Often both. Airlines check at check-in because carriers pay fines for passengers denied entry; immigration can re-check on arrival. Your document must survive both." },
      { q: "Is a reservation hold enough, or do I need a paid ticket?", a: "A genuine reservation hold with a live PNR satisfies both airline and immigration checks. You only need a paid ticket if you actually intend to fly it." },
    ],
    body: `
<p>"Proof of onward travel" is the requirement – written or unwritten – that you show a credible plan to leave a country before your permitted stay ends. It appears in visa checklists, at airline check-in desks and at border crossings, and it is the single most common surprise obstacle for travellers on one-way tickets.</p>
<h2>Why it exists</h2>
<p>Countries want assurance visitors will not overstay. Airlines have an even harder incentive: carriers are fined and must fly back passengers refused entry, so check-in agents verify exit documents strictly – sometimes stricter than the border itself.</p>
<h2>What counts as proof</h2>
<ul>
<li><strong>Return flight reservation</strong> – the classic: back to your home country within your stay.</li>
<li><strong>Onward flight reservation</strong> – a ticket to any third country within your permitted stay; perfect for multi-country trips.</li>
<li><strong>Overland or ferry exit tickets</strong> – accepted in some regions, but a flight reservation is universally understood.</li>
<li><strong>Residence permits or long visas</strong> for your next destination – occasionally accepted in place of a ticket.</li>
</ul>
<p>The common denominator: the document should be verifiable. A reservation with a live PNR that anyone can check on the airline's website is what passes.</p>
<h2>Where enforcement is strictest</h2>
<p>Southeast Asia (Thailand, Bali, Vietnam, the Philippines, Malaysia) is famous for airline checks; the US, UK, Australia and New Zealand verify exit plans routinely; much of Latin America asks on arrival. Even where the written rule is soft, the airline desk is the checkpoint that stops you – so travel with your onward reservation confirmed and accessible.</p>
<h2>The cheap, safe solution</h2>
<p>A reservation hold gives you a real, verifiable booking for a one-time fee of €9.90–€49.90, delivered in minutes – with no fare charged and the booking releasing automatically after the hold. It is the difference between proving your plan and paying for a trip you have not committed to.</p>
${ORDER_CTA}
<h2>Frequently asked questions</h2>`,
  },
];

// ─── Výstup ───────────────────────────────────────────────────────────────────
export const ARTICLES = [
  ...COUNTRIES.map(countryArticle),
  ...GENERAL.map(g => ({
    slug: g.slug, cat: g.cat, title: g.title, desc: g.desc, h1: g.h1, faq: g.faq,
    body: g.body + "\n" + g.faq.map(f => `<h3>${f.q}</h3>\n<p>${f.a}</p>`).join("\n")
       + `\n<p class="muted" style="margin-top:28px">Related: <a href="/en/blog">All guides</a> · <a href="/en/blog/flight-reservation-schengen-visa">Schengen flight reservation</a> · <a href="/en/blog/proof-of-onward-travel-explained">Proof of onward travel</a></p>`,
  })),
];

export const ARTICLE_SLUGS = new Set(ARTICLES.map(a => a.slug));
