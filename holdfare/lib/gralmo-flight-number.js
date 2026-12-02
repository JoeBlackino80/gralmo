// Zákaznícke číslo letu odvodené z PNR (FNV-1a). Cifry sa nemenia – mení sa
// len prefix: rezervácie vytvorené od GRM_PREFIX_SINCE majú GRM, staršie si
// nechávajú pôvodné GR, aby sedelo s PDF/e-mailom z okamihu kúpy.
// Bez známeho createdAt → GR (legacy-safe: staré záznamy ho nemajú).
export const GRM_PREFIX_SINCE = Date.parse("2026-12-04T00:00:00Z");

export function gralmoFlightNumber(pnr, createdAt) {
  const normalized = String(pnr ?? "").trim().toUpperCase();
  let hash = 0x811c9dc5;
  for (const char of normalized) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const created = typeof createdAt === "number" ? createdAt : Date.parse(createdAt ?? "");
  const prefix = Number.isFinite(created) && created >= GRM_PREFIX_SINCE ? "GRM" : "GR";
  return `${prefix}${1000 + ((hash >>> 0) % 9000)}`;
}
