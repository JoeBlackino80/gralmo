# GRALMO + HoldFare

Súkromný zdrojový repozitár prepojeného rezervačného systému.

## Časti projektu

### `holdfare/`

HoldFare web a server: Node.js 22, Express, EJS, SQLite, Stripe Checkout a webhooky, SMTP e-maily, PDF itineráre, QR overenie a partnerské GRALMO API.

### `gralmo/`

GRALMO web: React, TypeScript a Vite. Backend tvoria Supabase Edge Functions a migrácie. Duffel slúži na načítanie aktuálnych ponúk; interné GRL holdy sa vytvárajú cez `partner-holds` podľa schválených dĺžok 72, 168 a 504 hodín.

## Prepojenie

1. HoldFare vyhľadá letiská a ponuky cez GRALMO `partner-book`.
2. GRALMO načíta ponuky z Duffelu a HoldFare uloží identifikátor vybratej ponuky.
3. Po úspešnej Stripe platbe HoldFare zavolá GRALMO `partner-holds` s interným ID objednávky.
4. GRALMO znova overí ponuku a vytvorí interný GRL hold bez vytvárania Duffel objednávky.
5. HoldFare vytvorí PDF, QR kód a potvrdzujúci e-mail. Overenie prebieha cez HoldFare PNR lookup a GRALMO `partner-book`.
6. Hotelové rezervácie používajú `partner-hotels`.

## Lokálne spustenie

### HoldFare

```bash
cd holdfare
npm ci
cp .env.example .env
# Doplň lokálne hodnoty v .env.
npm run dev
```

### GRALMO web

```bash
cd gralmo
npm ci
npm run dev
```

Verejná klientska konfigurácia Supabase je v `gralmo/src/lib/config.ts`. Service-role kľúč, Duffel token, Stripe kľúče, SMTP heslo, admin token a partner kľúč nesmú byť vo frontende ani v Git-e.

## Testy

```bash
cd holdfare
node --test tests/*.test.mjs

cd ../gralmo
node --test tests/*.test.mjs
```

## Supabase funkcie

Zdrojové kódy sú v `gralmo/supabase/functions/` a databázové migrácie v `gralmo/supabase/migrations/`. Pred nasadením treba nastaviť serverové secrets podľa `gralmo/.env.example` a zvoliť správny Supabase projekt.

`partner-book` používa vlastnú partner autentifikáciu; pri nasadení sa má ponechať `--no-verify-jwt` podľa existujúcej produkčnej konfigurácie.

## Bezpečnosť

- Produkčné `.env`, SSH kľúče, Stripe/Duffel/Supabase secrets, databázy a zákaznícke údaje nie sú súčasťou repozitára.
- Refundácie, zrušenia, objednávky a nasadenie nie sú súčasťou exportu ani sa ním automaticky spúšťajú.
- Upload do GitHubu nemení bežiace produkčné weby ani služby.
