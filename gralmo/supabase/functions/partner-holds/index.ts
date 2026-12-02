import { makeGralmoReference } from "../../../src/lib/provider-booking.ts";
import { handlePartnerHold } from "./handler.ts";

Deno.serve((req) => handlePartnerHold(req, {
  env: Deno.env, fetchFn: fetch, now: () => Date.now(), reference: makeGralmoReference,
}));
