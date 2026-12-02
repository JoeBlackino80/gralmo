// ─── holdfare.com – zoznam štátov (ISO 3166-1 alpha-2) ───────────────────────
// Názvy sa generujú cez natívne Intl.DisplayNames (Node má plné ICU),
// takže netreba ťahať externú knižnicu ani veľký slovník.

const REGION_NAMES = new Intl.DisplayNames(["en"], { type: "region" });

const CODES = (
  "AF AL DZ AD AO AR AM AU AT AZ BH BD BY BE BZ BJ BT BO BA BW BR BN BG " +
  "BF BI KH CM CA CV CF TD CL CN CO KM CG CR HR CU CY CZ CD DK DJ DM DO " +
  "EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT " +
  "HN HU IS IN ID IR IQ IE IL IT CI JM JP JO KZ KE KW KG LA LV LB LS LR " +
  "LY LI LT LU MK MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM " +
  "NA NR NP NL NZ NI NE NG KP NO OM PK PW PA PG PY PE PH PL PT QA RO RU " +
  "RW WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH " +
  "SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN " +
  "YE ZM ZW"
).split(" ");

/** [[kód, názov], …] zoradené podľa názvu. */
export const COUNTRIES = CODES
  .map((c) => [c, REGION_NAMES.of(c)])
  .sort((a, b) => a[1].localeCompare(b[1]));

export const COUNTRY_CODES = new Set(CODES);
