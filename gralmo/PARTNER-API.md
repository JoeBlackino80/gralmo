# GRALMO air – Partner API (staging)

Tento dokument popisuje nový kontrakt staging verzie. Zatiaľ nebol nasadený ani overený voči skutočnému poskytovateľovi. Existujúca integrácia HoldFare musí pred použitím tejto verzie upraviť vyhľadávanie aj vytváranie objednávok.

## Aktuálny search-only režim

Predvolený serverový režim je `SEARCH_ONLY_MODE`, teda vyhľadávanie, autocomplete a overovanie historických referencií sú dostupné, ale nové objednávky a hotely-holdy vracajú `403 booking_unavailable`. Zrušenie historických lokálnych holdov ostáva dostupné. Objednávky je možné otvoriť iba dvoma súčasnými výslovnými nastaveniami `SEARCH_ONLY_MODE=false` a `BOOKING_OPEN=true` na serveri; frontend tento zámok neobchádza.

Nasledujúce objednávkové sekcie popisujú kontrakt až po takomto osobitnom otvorení. Samotné `DUFFEL_MODE=live` objednávky neotvára.

## Autentifikácia

Každá požiadavka používa hlavičku:

```http
Authorization: Bearer gralmo_pk_<PARTNER_KEY>
```

Kľúče sú iba v databáze `partner_keys`. Dokument ani frontend neobsahujú aktívny kľúč.

## 1) Letiská – autocomplete

```http
GET /functions/v1/partner-book?q=AUH
```

Odpoveď obsahuje najviac 8 letísk v poli `airports`.

## 2) Aktuálne ponuky letov

```http
GET /functions/v1/partner-book?from=LTN&to=MAD&date=2026-12-23&pax=1
```

Server vytvorí dopyt do Duffel API. Klient neposiela cenu, dopravcu, čas ani typ lietadla. Odpoveď obsahuje:

- `flights[]` s `sourceOfferId`, skutočným operátorom, číslom letu, ISO časmi, lietadlom, cenou a menou;
- `source: "duffel"` a `sourceCheckedAt`;
- `live: true` iba pri serverovom nastavení `DUFFEL_MODE=live`;
- `bookable` iba pre neexpirovanú live ponuku s identifikátormi cestujúcich;
- `holdEligible` podľa skutočnej možnosti holdu v ponuke.

Bez serverového `DUFFEL_ACCESS_TOKEN` endpoint vráti `503 provider_not_configured`. Nevytvára náhradný letový poriadok.

## 3) Vytvorenie airline hold objednávky

Nové objednávky sa vytvárajú iba cez:

```http
POST /functions/v1/provider-order
Authorization: Bearer gralmo_pk_<PARTNER_KEY>
Content-Type: application/json
```

Príklad tela:

```json
{
  "flight": {
    "sourceOfferId": "off_0000ExampleFromSearch"
  },
  "passengers": [
    {
      "firstName": "Alex",
      "lastName": "Example",
      "bornOn": "1990-01-01",
      "title": "mr",
      "gender": "m",
      "email": "alex@example.com",
      "phone": "+440000000000"
    }
  ]
}
```

V skutočnom klientovi sa posiela celý objekt vybratej ponuky. Server aj tak znova načíta `sourceOfferId` priamo od poskytovateľa a cene, časom ani live príznakom z klienta neverí.

Požiadavky:

- 1–9 cestujúcich s údajmi vyššie;
- aktuálna, neexpirovaná live ponuka;
- `holdEligible: true`;
- server `DUFFEL_MODE=live`; test objednávky sa neakceptujú;
- hold nemá voľby 48/120/240 h. Lehota je `payment_required_by` poskytovateľa.

Úspešná odpoveď:

```json
{
  "reservation": {
    "code": "GRLABCDE",
    "airlinePnr": "X7Y2AB",
    "providerOrderId": "ord_0000Example",
    "providerLive": true,
    "holdUntil": 1799999999999,
    "total": 123.45,
    "currency": "GBP",
    "status": "active"
  }
}
```

`code` je interná referencia GRALMO, nie PNR. Skutočný PNR dopravcu je `airlinePnr`.

Ak objednávka u dopravcu vznikla, ale uloženie alebo mapovanie zlyhalo, server vracia `order_created_storage_failed` alebo `order_created_mapping_failed` spolu s dostupnými identifikátormi `reference`, `providerOrderId` a `airlinePnr`. V takom prípade objednávku neposielajte znova; najprv overte jej stav.

## 4) Interné GRL holdy

Interné holdy pre schválených partnerov sa vytvárajú oddelene od airline objednávok:

```http
POST /functions/v1/partner-holds
Authorization: Bearer gralmo_pk_<PARTNER_KEY>
Content-Type: application/json
```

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

Povolené sú iba `holdHours` 72, 168 a 504 a 1–9 cestujúcich. Server overí partnera cez `partner_keys`, znova načíta presne zvolenú live ponuku cez `GET /air/offers/:id` a uloží úplný overený snapshot letu. Tento endpoint nikdy nevolá Duffel POST /air/orders.

Úspešná odpoveď:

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

`GRL…` je interná referencia holdu. Odpoveď neobsahuje `airlinePnr`, `providerOrderId` ani `providerLive`. Kombinácia `(partner, externalOrderId)` je idempotentná: rovnaký obsah vráti pôvodný hold bez ďalšieho provider requestu, zmenený obsah vráti `409 idempotency_conflict`. Neplatná alebo expirovaná ponuka vráti `409 offer_unavailable`.

## 5) Historické overenie referencie

```http
GET /functions/v1/partner-book?pnr=GRLABCDE&lastName=Example
```

Odpoveď obsahuje interné pole `pnr` pre spätnú kompatibilitu a samostatné `airlinePnr`, `providerOrderId`, `status`, `holdUntil`, `total`, `currency`, `pax` a `paid`.

## 5) Zrušenie

Lokálne zrušenie je ponechané iba pre historické rezervácie bez `providerOrderId`. Nové provider objednávky vracajú `409 provider_cancellation_required`. Zrušenie u poskytovateľa ani refundácia nie sú v staging implementované a nesmú sa vykonávať iba zmenou stavu v databáze.

## Migrácia z pôvodného partner-book POST

Staré požiadavky s vlastným letom, cenou alebo pevným počtom hodín holdu už nevytvoria rezerváciu. Vrátia `409 provider_offer_required`. Najprv načítajte aktuálnu ponuku a potom použite `provider-order`.

## Serverové nastavenie pred produkciou

- `DUFFEL_ACCESS_TOKEN` iba v Edge Function secrets, nikdy nie vo frontende;
- `DUFFEL_MODE=live` až po osobitnom schválení a testovaní;
- `SUPABASE_URL` a `SUPABASE_SERVICE_ROLE_KEY` iba na serveri;
- samostatný live test vyhľadávania, re-fetch ponuky, vytvorenia holdu, PNR overenia a zrušenia;
- dokončená migrácia HoldFare API a webhookov.
