# GRALMO interné GRL holdy — staging návrh

Dátum: 2026-11-30

## Cieľ

HoldFare a schválení partneri budú môcť po platbe vytvoriť internú GRALMO hold rezerváciu pod GRL referenciou na 72, 168 alebo 504 hodín. Duffel sa použije výlučne na vyhľadanie a opätovné overenie ponuky. Systém nesmie vytvoriť objednávku u Duffel ani volať `POST /air/orders`.

Implementácia bude prebiehať iba v izolovaných staging kópiách GRALMO a HoldFare. Živé gralmo.com, holdfare.com, živý Supabase projekt, platby a refundácie sa nesmú zmeniť.

## Rozsah

- Duffel live vyhľadávanie cez existujúci `partner-book` ostane zachované.
- Nový partnerský endpoint `POST /functions/v1/partner-holds` vytvorí interný hold.
- HoldFare prenesie `sourceOfferId` od výberu letu až po spracovanie platby.
- GRALMO pred vytvorením holdu znova načíta ponuku cez `GET /air/offers/:id`.
- E-mail, PDF a QR použijú údaje z tejto serverom overenej ponuky.
- Existujúce overovanie a rušenie interných rezervácií ostane použiteľné.
- Existujúce plány HoldFare a ich cenník sa nemenia: 72 h, 168 h a 504 h.

Mimo rozsahu sú zmeny cien, platených plánov, hotelov, Stripe pravidiel, refundačných pravidiel, verejného predaja na gralmo.com, produkčné nasadenie a redizajn spiatočného objednávkového toku.

## Zvolená architektúra

Vznikne samostatný `partner-holds` endpoint. Existujúci `provider-order` zostane vyhradený pre skutočné objednávky u poskytovateľa a počas tejto práce ostane blokovaný. Interné holdy sa nebudú označovať ako Duffel objednávky a nedostanú polia `airlinePnr`, `providerOrderId` ani `providerLive: true`.

Zdieľaný adaptér `mapDuffelOffers` ostane zdrojom údajov o dopravcovi, lete, miestnych časoch, trvaní, lietadle, cene a mene. Chýbajúce údaje sa nebudú dopĺňať vymyslenými hodnotami.

## Tok údajov

1. HoldFare zavolá existujúce GRALMO vyhľadávanie.
2. Pri výbere letu uloží `sourceOfferId` spolu s objednávkou a prenesie ho cez platbu.
3. Po zaplatení HoldFare zavolá `partner-holds` s ID ponuky, cestujúcimi, plánom a vlastným ID objednávky.
4. Server overí partnerský kľúč a odvodí identitu partnera z databázy, nie z tela požiadavky.
5. Server skontroluje idempotenciu pred kontaktovaním Duffel.
6. Pri novej objednávke server znova načíta ponuku a overí jej platnosť, live režim a počet cestujúcich.
7. Server vypočíta `holdUntil = createdAt + holdHours`, vygeneruje GRL referenciu a uloží hold.
8. HoldFare dostane rovnakú základnú odpoveď ako doteraz (`pnr` a `holdUntil`) plus serverom overený snapshot letu.
9. E-mail a PDF použijú tento snapshot. QR bude obsahovať priamy HTTPS odkaz na HoldFare overenie s GRL referenciou a priezviskom hlavného cestujúceho.

## API kontrakt

### Požiadavka

```json
{
  "sourceOfferId": "off_0000Example",
  "externalOrderId": "hf_0123456789abcdef01",
  "holdHours": 72,
  "passengers": [
    {
      "firstName": "Test",
      "lastName": "Passenger",
      "email": "passenger@example.com",
      "phone": "+400000000",
      "nationality": "SK"
    }
  ]
}
```

Povolené hodnoty `holdHours` sú iba `72`, `168` a `504`. Počet cestujúcich je 1–9. `externalOrderId` je povinné, obmedzené na existujúci formát HoldFare identifikátora a použité na idempotenciu.

### Úspešná odpoveď

```json
{
  "pnr": "GRLABCDE",
  "code": "GRLABCDE",
  "recordType": "internal_hold",
  "status": "active",
  "holdHours": 72,
  "holdUntil": "2026-12-03T12:00:00.000Z",
  "total": 123.45,
  "currency": "EUR",
  "pax": 1,
  "flight": {
    "sourceOfferId": "off_0000Example",
    "flightNo": "U22305",
    "airline": "easyJet"
  },
  "passengers": [
    {
      "firstName": "Test",
      "lastName": "Passenger",
      "email": "passenger@example.com",
      "phone": "+400000000",
      "nationality": "SK"
    }
  ]
}
```

Skutočná odpoveď obsahuje úplný serverom overený `flight` a všetkých cestujúcich. Neobsahuje airline PNR ani Duffel order ID.

## Databáza a idempotencia

Staging migrácia rozšíri `reservations` o nullable polia:

- `record_type` — pri nových záznamoch `internal_hold`;
- `partner` — identita overeného partnera;
- `external_order_id` — HoldFare objednávka;
- `request_hash` — odtlačok povinných vstupov požiadavky.

Unikátny čiastočný index na `(partner, external_order_id)` zabráni dvom holdom pre tú istú objednávku. Pri opakovanej požiadavke s rovnakým obsahom server vráti pôvodný hold bez ďalšieho Duffel requestu. Rovnaké ID objednávky s odlišným obsahom vráti `409 idempotency_conflict`. Kolízia GRL referencie sa rieši novým vygenerovaním referencie v rámci obmedzeného počtu pokusov.

Existujúce riadky a historické správanie sa nemenia. Overovanie cez `partner-book` doplní `recordType`, pričom staré záznamy ostávajú čitateľné. Interné holdy možno zrušiť lokálne; provider objednávky zostávajú chránené existujúcim pravidlom `provider_cancellation_required`.

## HoldFare zmeny

- Formulár a serverová objednávka si uložia `sourceOfferId` vybraného letu.
- Verejný formulár aj partnerské API použijú pri vytvorení holdu nový endpoint.
- Pri viacerých cestujúcich sa odošle celé pole; ak staršia objednávka obsahuje iba hlavného cestujúceho, použije sa existujúci jeden záznam.
- PDF a e-mail prevezmú časy, trvanie, dopravcu, lietadlo a cenu z odpovede `partner-holds`, nie z hidden polí.
- QR sa zmení z textového bloku na skutočný HTTPS verifikačný odkaz.
- `GET /:lang/verify?pnr=...&lastName=...` vykoná rovnaké overenie ako existujúci POST a zobrazí výsledok. Spoločná funkcia sa použije pre GET aj POST, aby sa správanie nerozišlo.

## Chyby a zlyhania

- Neplatný alebo chýbajúci partnerský kľúč: `401 unauthorized`.
- Neplatné pole, plán, cestujúci alebo ID objednávky: `400 invalid_hold` alebo špecifická validačná chyba.
- Ponuka už neexistuje, expirovala, nie je live alebo nesedí počet cestujúcich: `409 offer_unavailable`.
- Výpadok Duffel pri čítaní ponuky: `502 provider_unavailable`.
- Konflikt idempotencie: `409 idempotency_conflict`.
- Chyba databázy: `500 db_error` bez tvrdenia, že hold vznikol.

Po uložení sa pri čítaní práve vytvoreného záznamu overí jeho stav pred úspešnou odpoveďou. Opakovaný webhook HoldFare nesmie vytvoriť duplicitu. Staging testy nevykonávajú žiadnu platbu ani refundáciu.

## Testovanie a bezpečnostné dôkazy

Automatické testy pokryjú:

- autentifikáciu partnera a odmietnutie verejného prístupu;
- akceptáciu iba 72/168/504 hodín;
- opätovné načítanie presne zvoleného `sourceOfferId`;
- odmietnutie pozmenenej ceny, expirovanej/test ponuky a nesprávneho počtu cestujúcich;
- zachovanie všetkých cestujúcich a skutočných údajov letu;
- správny GRL formát a presnú expiráciu;
- idempotentnú odpoveď a konflikt pozmeneného vstupu;
- overenie a zrušenie interného holdu;
- priame QR overenie cez GET;
- kompatibilitu historických rezervácií;
- absenciu Duffel tokenu vo frontende a logoch;
- sieťový zámok, ktorý každý request na `/air/orders` označí za zlyhanie testu.

Pred odovzdaním sa spustia všetky existujúce aj nové testy, TypeScript kontrola, produkčné buildy a prehliadačové testy stagingu. Nasadenie nie je súčasťou tohto návrhu.
