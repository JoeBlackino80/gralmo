# GRALMO zákaznícka identita a overovanie

Dátum: 2026-12-01

## Schválený cieľ

Nové zákaznícke PDF, e-maily a verejné výsledky overenia majú jednotne prezentovať GRALMO Air, GRALMO PNR a GRALMO označenie letu. Zákazník nemá byť odkazovaný na overovanie u upstream dopravcu. Duffel a upstream údaje ostávajú interné.

## Zvolený prístup

Prezentácia sa upraví bez zmeny objednávkového alebo platobného toku. Zákaznícke GR označenie letu bude deterministicky odvodené od PNR príslušného úseku, takže rovnaký hold bude mať vždy rovnaké označenie bez databázovej migrácie. Upstream číslo letu a dopravca ostanú uložené len vo vnútornom snapshoti.

Alternatívy, ktoré neboli zvolené:

- prepísanie existujúcich snapshotov alebo partnerského API — zbytočné riziko a nekompatibilita;
- iba manuálna úprava odpovedí podpory — nerieši PDF, QR a automatické e-maily.

## Rozsah

### Letové PDF

- Zobrazí sa GRALMO Air a GR označenie letu odvodené od PNR.
- Upstream názov dopravca a upstream číslo letu sa v zákazníckom PDF nezobrazia.
- QR povedie na `https://gralmo.com/verify/?ref=<PNR>&lastName=<lastName>`.
- Text jednoznačne uvedie aktívnu GRALMO rezerváciu, platnosť a overenie na `gralmo.com/verify`.
- Ostane jasné, že ide o rezervačný hold, nie vystavenú letenku na boarding.

### E-maily

- HTML aj plain-text potvrdenia použijú rovnaké GRALMO označenie letu a PNR ako PDF.
- Upstream dopravca sa v nich nezobrazí a nebude uvedený ako miesto overenia.
- Overovacie odkazy povedú na GRALMO; HoldFare podpora ostáva kontaktným kanálom.
- Chybové a hotelové texty nesmú obsahovať mätúci pokyn overovať GRALMO rezerváciu u iného dopravcu.

### Verejné overenie

- GRALMO stránka zobrazí GRALMO Air a rovnaké GR označenie letu ako PDF/e-mail.
- HoldFare výsledok doplní vystavovateľa GRALMO Air, rovnaké GR označenie a odkaz na GRALMO overenie.
- Existujúce HoldFare GET/POST overenie a staré QR odkazy ostanú funkčné.
- Hotelové QR a odkazy použijú existujúci GRALMO verify fallback.

## Mimo rozsahu

- Žiadna zmena cien, platieb, Stripe webhookov, refundácií, stavov objednávok, PNR, Duffel requestov ani partnerských kľúčov.
- Žiadna zmena existujúcich databázových snapshotov a žiadne hromadné pregenerovanie starých PDF.
- Žiadne odoslanie zákazníckych e-mailov počas testov.
- Žiadny nový Duffel order ani skutočná platba.

## Testy a bezpečné nasadenie

- Unit testy potvrdia stabilný formát GR + štyri číslice a rozdielne označenie outbound/return pri rôznych PNR.
- Testy PDF a e-mailov potvrdia GRALMO identitu, GRALMO QR a absenciu upstream dopravcu v zákazníckom výstupe.
- Existujúce testy rezervácie, verifikácie, hotelového fallbacku, escaping a QR auto-submit musia zostať úspešné.
- Syntaxe a kompletné regresné testy sa spustia pred nasadením.
- Pred nasadením sa vytvoria časovo označené zálohy každého meneného produkčného súboru.
- Nasadia sa iba schválené súbory. Po reštarte sa skontroluje health, existujúce aktívne PNR, nové PDF bez odoslania a QR cieľ.
- Pri akejkoľvek chybe sa obnovia práve zálohované súbory; nedôjde k úprave objednávok ani refundácii.
