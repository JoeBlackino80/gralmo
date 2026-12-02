// ─── holdfare.com – static map z OSM dlaždíc ─────────────────────────────────
// Stiahne dlaždice tile.openstreetmap.org, poskladá okolitú mapu s markrom
// hotela a vráti PNG buffer. Cache na disku (MAP_CACHE_DIR, default ./maps).
// Bez súradníc alebo pri chybe vráti null – PDF sa vygeneruje bez mapy.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

const UA = { "User-Agent": "holdfare-map/1.0 (contact: help@holdfare.com)" };
const W = 520, H = 240, ZOOM = 15;

function lonToX(lon, z) {
  return ((lon + 180) / 360) * 2 ** z;
}
function latToY(lat, z) {
  const r = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z;
}

async function fetchTile(x, y, z) {
  const url = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`tile ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  return PNG.sync.read(buf);
}

/**
 * mapPng(lat, lon) → Buffer PNG (520x240) s markerom, alebo null.
 */
export async function mapPng(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const dir = process.env.MAP_CACHE_DIR ?? path.resolve(process.cwd(), "maps");
  mkdirSync(dir, { recursive: true });
  const name = `${ZOOM}_${lat.toFixed(4)}_${lon.toFixed(4)}.png`;
  const file = path.join(dir, name);
  if (existsSync(file)) return readFileSync(file);

  try {
    const cx = lonToX(lon, ZOOM) * 256; // pixel coords world
    const cy = latToY(lat, ZOOM) * 256;
    const canvas = new PNG({ width: W, height: H });

    const x0 = Math.floor((cx - W / 2) / 256);
    const y0 = Math.floor((cy - H / 2) / 256);
    for (let tx = x0; tx * 256 < cx + W / 2; tx++) {
      for (let ty = y0; ty * 256 < cy + H / 2; ty++) {
        const tile = await fetchTile(tx, ty, ZOOM);
        const ox = tx * 256 - (cx - W / 2);
        const oy = ty * 256 - (cy - H / 2);
        const dstX = Math.max(0, ox), dstY = Math.max(0, oy);
        const srcX = Math.max(0, -ox), srcY = Math.max(0, -oy);
        const bw = Math.min(256 - srcX, W - dstX);
        const bh = Math.min(256 - srcY, H - dstY);
        if (bw > 0 && bh > 0) PNG.bitblt(tile, canvas, srcX, srcY, bw, bh, dstX, dstY);
      }
    }

    // marker: tmavý kruh so zlatým prstencom a bielym stredom (HoldFare štýl)
    const mx = W / 2, my = H / 2;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (mx + dx < 0 || mx + dx >= W || my + dy < 0 || my + dy >= H) continue;
        const idx = ((my + dy) * W + (mx + dx)) * 4;
        if (d <= 6) { // biely stred
          canvas.data[idx] = 255; canvas.data[idx + 1] = 255; canvas.data[idx + 2] = 255;
        } else if (d <= 9) { // zlatý prstenec
          canvas.data[idx] = 0xb8; canvas.data[idx + 1] = 0x89; canvas.data[idx + 2] = 0x2f;
        } else if (d <= 11) { // tmavý obrys
          canvas.data[idx] = 0x1c; canvas.data[idx + 1] = 0x18; canvas.data[idx + 2] = 0x14;
        } else {
          continue;
        }
        canvas.data[idx + 3] = 255;
      }
    }

    const png = PNG.sync.write(canvas);
    writeFileSync(file, png);
    return png;
  } catch (e) {
    console.error("[map] zlyhalo:", e.message);
    return null;
  }
}
