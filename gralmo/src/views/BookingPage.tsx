import { useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, Clock3, LoaderCircle, Plane, User } from "lucide-react";
import Countdown from "@/components/Countdown";
import HoldPicker from "@/components/HoldPicker";
import QrCode from "@/components/QrCode";
import { BOOKING_OPEN, arrivalMinutes, fmtDuration, fmtTime, storeReservation, type Flight, type HoldChoice, type Passenger, type Reservation } from "@/lib/booking";
import { createProviderHold, ProviderApiError } from "@/lib/api";
import { createInternalHold, holdFee, HoldApiError } from "@/lib/holds";
import { verificationUrl } from "@/lib/provider-booking";
import { providerCopy } from "@/i18n/provider";
import { HOLD } from "@/i18n/hold";
import { getAttribution, trackEvent } from "@/lib/analytics";
import { useI18n } from "@/i18n";

interface Props {
  flight: Flight;
  pax: number;
  partnerKey: string;
  onBack: () => void;
  onManage: () => void;
  onHome: () => void;
}

const newPassenger = (): Passenger => ({ firstName: "", lastName: "", email: "", phone: "", bornOn: "", title: "mr", gender: "m" });

export default function BookingPage({ flight: f, pax, partnerKey, onBack, onManage, onHome }: Props) {
  const { tr, lang, fmtMoney, fmtDate, fmtDateTime, fill } = useI18n();
  const copy = providerCopy(lang);
  const h = HOLD[lang];
  const [passengers, setPassengers] = useState<Passenger[]>(Array.from({ length: pax }, newPassenger));
  const [choice, setChoice] = useState<HoldChoice>(0);
  const externalOrderId = useRef(crypto.randomUUID());
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const fare = f.priceLight * pax;
  const fee = choice === 0 ? 0 : holdFee(choice, pax);
  const total = fare + fee;

  const updatePax = (index: number, patch: Partial<Passenger>) => {
    setPassengers((list) => list.map((passenger, i) => (i === index ? { ...passenger, ...patch } : passenger)));
  };

  const submit = async () => {
    if (!BOOKING_OPEN || submitting) return;
    if (passengers.some((p) => !p.firstName.trim() || !p.lastName.trim() || !p.email.trim() || !p.phone.trim() || !p.bornOn || !p.title || !p.gender)) {
      setError(tr.bk.errReq);
      return;
    }
    if (passengers.some((p) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email))) {
      setError(tr.bk.errEm);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const created = choice === 0
        ? await createProviderHold(f, passengers, partnerKey)
        : await createInternalHold(f, passengers, partnerKey, choice, externalOrderId.current);
      externalOrderId.current = crypto.randomUUID();
      const confirmed = { ...created, attribution: getAttribution() };
      trackEvent("booking_created", {
        value: confirmed.total,
        currency: confirmed.currency ?? confirmed.snapshot.currency ?? "EUR",
        passengers: confirmed.passengers.length,
        provider_live: confirmed.providerLive === true,
        hold_hours: confirmed.holdHours,
      });
      storeReservation(confirmed);
      setReservation(confirmed);
    } catch (cause) {
      if (cause instanceof HoldApiError && cause.code === "offer_unavailable") {
        setError(h.expiredOffer);
      } else if (cause instanceof ProviderApiError &&
          (cause.code === "order_created_storage_failed" || cause.code === "order_created_mapping_failed")) {
        const ids = ["reference", "providerOrderId", "airlinePnr"]
          .map((key) => {
            const value = cause.details[key];
            return typeof value === "string" && value ? `${key}=${value}` : "";
          })
          .filter(Boolean)
          .join(" · ");
        setError(`${copy.partialFailure}${ids ? ` ${fill(copy.partialReference, { ids })}` : ""}`);
      } else {
        setError(copy.failed);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (reservation) {
    const r = reservation;
    const verification = verificationUrl(r);
    return (
      <div className="min-h-screen bg-night-50/50 pb-20 pt-28">
        <div className="mx-auto max-w-3xl px-4"><div className="card overflow-hidden">
          <div className="sky-gradient px-6 py-10 text-center text-white md:px-10">
            <CheckCircle2 className="mx-auto h-14 w-14" />
            <h1 className="mt-4 font-display text-3xl font-extrabold">{tr.cf.title}</h1>
            <div className="mt-6 flex flex-col items-center justify-center gap-4 md:flex-row">
              <a href={verification} className="rounded-2xl bg-white p-3.5 shadow-lg" aria-label={copy.qr}><QrCode value={verification} size={132} /></a>
              <div className="space-y-3 text-start">
                <div className="rounded-2xl bg-white/10 px-6 py-4 ring-1 ring-white/25 backdrop-blur"><div className="text-[11px] font-bold uppercase tracking-widest text-night-200">{copy.reference}</div><div className="font-display text-2xl font-extrabold tracking-wider">{r.code}</div></div>
                {r.airlinePnr ? (
                  <div className="rounded-2xl bg-white/10 px-6 py-4 ring-1 ring-white/25 backdrop-blur"><div className="text-[11px] font-bold uppercase tracking-widest text-night-200">{copy.airlinePnr}</div><div className="font-display text-2xl font-extrabold tracking-wider">{r.airlinePnr}</div></div>
                ) : (
                  <div className="rounded-2xl bg-amber-400/20 px-6 py-4 ring-1 ring-amber-300/40 backdrop-blur"><div className="text-[11px] font-bold uppercase tracking-widest text-amber-100">{h.internalTag}</div><div className="text-sm font-semibold">{h.internalNote}</div></div>
                )}
              </div>
            </div>
            <p className="mt-4 text-xs text-night-200">{copy.qr}</p>
          </div>
          <div className="p-6 md:p-8">
            {r.holdUntil !== null && <div className="rounded-2xl border border-night-100 bg-night-50/60 p-5"><div className="text-xs font-bold uppercase tracking-wider text-night-500">{tr.cf.expIn}</div><div className="mt-3"><Countdown reservation={r} /></div><div className="mt-3 text-xs text-night-500">{fill(tr.cf.expAt, { t: fmtDateTime(r.holdUntil) })}</div></div>}
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <FlightSummary flight={r.snapshot} />
              <div className="rounded-2xl border border-night-100 p-5"><div className="text-xs font-bold uppercase tracking-wider text-night-500">{tr.cf.pay}</div><ul className="mt-2 space-y-1 text-sm text-night-700">{r.passengers.map((p, i) => <li key={i}>{p.firstName} {p.lastName}</li>)}</ul><div className="mt-3 flex justify-between border-t border-night-100 pt-3 font-display text-base font-extrabold"><span>{tr.bk.total}</span><span>{fmtMoney(r.total, r.currency)}</span></div></div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3"><button className="btn-primary" onClick={onManage}>{tr.cf.track}</button><button className="btn-outline" onClick={onHome}>{tr.cf.home}</button></div>
          </div>
        </div></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-night-50/50 pb-20 pt-24"><div className="mx-auto max-w-5xl px-4">
      <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-night-600 hover:text-night-900"><ArrowLeft className="h-4 w-4" /> {tr.bk.back}</button>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]"><div className="space-y-6">
        <section className="card p-6"><h2 className="flex items-center gap-2 font-display text-lg font-extrabold"><User className="h-5 w-5 text-night-600" /> {tr.bk.paxT}</h2>
          {passengers.map((p, i) => <div key={i} className="mt-5 rounded-xl border border-night-100 p-4"><div className="mb-3 text-xs font-bold uppercase tracking-wider text-night-500">{fill(tr.bk.paxN, { n: i + 1 })}</div><div className="grid gap-3 md:grid-cols-2">
            <input className="input" placeholder={tr.bk.fn} value={p.firstName} onChange={(e) => updatePax(i, { firstName: e.target.value })} />
            <input className="input" placeholder={tr.bk.ln} value={p.lastName} onChange={(e) => updatePax(i, { lastName: e.target.value })} />
            <label className="text-xs font-semibold text-night-500">{copy.bornOn}<input className="input mt-1" type="date" value={p.bornOn} onChange={(e) => updatePax(i, { bornOn: e.target.value })} /></label>
            <label className="text-xs font-semibold text-night-500">{tr.bk.ph}<input className="input mt-1" type="tel" placeholder={tr.bk.ph} value={p.phone} onChange={(e) => updatePax(i, { phone: e.target.value })} /></label>
            <input className="input" type="email" placeholder={tr.bk.em} value={p.email} onChange={(e) => updatePax(i, { email: e.target.value })} />
            <div className="grid grid-cols-2 gap-3"><label className="text-xs font-semibold text-night-500">{copy.title}<select className="input mt-1" value={p.title} onChange={(e) => updatePax(i, { title: e.target.value as "mr" | "ms" })}><option value="mr">{copy.mr}</option><option value="ms">{copy.ms}</option></select></label><label className="text-xs font-semibold text-night-500">{copy.gender}<select className="input mt-1" value={p.gender} onChange={(e) => updatePax(i, { gender: e.target.value as "m" | "f" })}><option value="m">{copy.male}</option><option value="f">{copy.female}</option></select></label></div>
          </div></div>)}
        </section>
        <section className="card p-6"><h2 className="flex items-center gap-2 font-display text-lg font-extrabold"><Clock3 className="h-5 w-5 text-night-600" /> {h.title}</h2><HoldPicker value={choice} onChange={setChoice} pax={pax} disabled={submitting} /></section>
      </div>
      <aside className="h-fit lg:sticky lg:top-24"><div className="card overflow-hidden"><div className="sky-gradient px-5 py-4 text-white"><div className="flex flex-wrap items-center gap-2 font-display font-extrabold">{f.from.city} ({f.from.code})<Plane className="h-4 w-4" />{f.to.city} ({f.to.code})</div><div className="mt-1 text-xs text-night-200">{fmtDate(f.date)} · {f.flightNo} · {fmtDuration(f.durationMinutes)}</div>{f.airline && <div className="mt-1 text-xs text-night-200">{fill(copy.operatedBy, { airline: f.airline })}</div>}</div><div className="p-5 text-sm"><div className="flex justify-between gap-2 text-night-600"><span>{copy.providerFare} ({pax}×)</span><span className="font-semibold tabular-nums">{fmtMoney(fare, f.currency)}</span></div>{fee > 0 && <div className="mt-2 flex justify-between gap-2 text-night-600"><span>Hold fee ({pax}×)</span><span className="font-semibold tabular-nums">{fmtMoney(fee, f.currency)}</span></div>}<div className="mt-3 flex justify-between border-t border-night-100 pt-3 font-display text-lg font-extrabold"><span>{tr.bk.total}</span><span className="tabular-nums">{fmtMoney(total, f.currency)}</span></div><p className="mt-3 text-[11px] leading-relaxed text-night-500">{copy.holdTerms}</p>{error && <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-600" role="alert">{error}</p>}{BOOKING_OPEN ? <button className="btn-primary mt-4 w-full" onClick={submit} disabled={submitting || !f.bookable || (choice === 0 && !f.holdEligible)}>{submitting ? <><LoaderCircle className="h-4 w-4 animate-spin" />{copy.creating}</> : tr.bk.submit}</button> : <><p className="mt-4 rounded-lg bg-amber-50 p-2.5 text-xs font-semibold text-amber-700">{tr.bk.closedNote}</p><button type="button" disabled className="btn-primary mt-3 w-full cursor-not-allowed opacity-50">{tr.bk.submit}</button></>}</div></div></aside>
      </div>
    </div></div>
  );
}

function FlightSummary({ flight: f }: { flight: Flight }) {
  const { tr, lang, fmtDate, fill } = useI18n();
  const copy = providerCopy(lang);
  return <div className="rounded-2xl border border-night-100 p-5"><div className="text-xs font-bold uppercase tracking-wider text-night-500">{tr.cf.flight}</div><div className="mt-2 flex flex-wrap items-center gap-3 font-display text-lg font-extrabold">{f.from.city} ({f.from.code})<Plane className="h-4 w-4 text-night-400" />{f.to.city} ({f.to.code})</div><div className="mt-1 text-sm text-night-600">{fmtDate(f.date)} · {fmtTime(f.departMinutes)} – {fmtTime(arrivalMinutes(f))} · {f.flightNo}</div>{f.airline && <div className="mt-1 text-sm text-night-600">{fill(copy.operatedBy, { airline: f.airline })}</div>}<div className="mt-1 text-sm text-night-600">{f.aircraft || copy.aircraftTbc} · {f.stops === 0 ? tr.flight.direct : f.stops === 1 ? tr.flight.stop1 : fill(copy.stops, { n: f.stops })}</div></div>;
}
