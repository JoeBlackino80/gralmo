import * as gralmo from "./gralmo.js";
import { gralmoFlightNumber } from "./gralmo-flight-number.js";

export async function resolveVerification(pnr, lastName, client = gralmo) {
  try {
    const data = await client.verifyPnr(pnr, lastName);
    return {
      ok: true,
      kind: "flight",
      data: {
        ...data,
        from: data.from ?? data.flight?.from?.code,
        to: data.to ?? data.flight?.to?.code,
        gralmoFlightNo: gralmoFlightNumber(data.pnr, data.createdAt),
      },
    };
  }
  catch {
    try { return { ok: true, kind: "hotel", data: await client.verifyHotelHold(pnr, lastName) }; }
    catch { return { ok: false }; }
  }
}
export function verificationInput(source) {
  return { pnr: String(source?.pnr ?? "").toUpperCase().trim().slice(0, 12), lastName: String(source?.lastName ?? "").trim().slice(0, 60) };
}
