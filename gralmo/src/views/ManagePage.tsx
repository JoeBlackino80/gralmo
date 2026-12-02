import { useEffect, useState } from "react";
import { ArrowLeft, Ban, CalendarX, LoaderCircle, Plane, Search, Ticket } from "lucide-react";
import Countdown from "@/components/Countdown";
import PaymentInfo from "@/components/PaymentInfo";
import QrCode from "@/components/QrCode";
import { arrivalMinutes, cancelReservation, findReservation, fmtTime, isExpired, loadReservations, type Reservation } from "@/lib/booking";
import { verificationUrl } from "@/lib/provider-booking";
import { providerCopy } from "@/i18n/provider";
import { useI18n } from "@/i18n";
import { fetchReservation, reservationFromRow } from "@/lib/api";
import { backendEnabled } from "@/lib/config";

interface Props {
  onBack: () => void;
  initialCode?: string;
  initialLastName?: string;
}

export default function ManagePage({ onBack, initialCode = "", initialLastName = "" }: Props) {
  const { tr } = useI18n();
  const [code, setCode] = useState(initialCode);
  const [lastName, setLastName] = useState(initialLastName);
  const [result, setResult] = useState<Reservation | null | "notfound">(null);
  const [loading, setLoading] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const lookupValues = async (rawCode: string, rawLastName: string) => {
    const norm = rawCode.trim().toUpperCase();
    setLoading(true);
    let reservation = findReservation(norm);
    if (backendEnabled) {
      const row = await fetchReservation(norm, rawLastName);
      const restored = row ? reservationFromRow(row) : null;
      if (restored) {
        reservation = restored;
        const list = loadReservations().filter((x) => typeof x?.code === "string" && x.code !== restored.code && Array.isArray(x.passengers));
        list.push(restored);
        localStorage.setItem("gralmo-air-reservations", JSON.stringify(list));
      }
    }
    const last = rawLastName.trim().toLowerCase();
    const valid = Boolean(reservation && last.length > 0 && reservation.passengers.some((p) => p.lastName.trim().toLowerCase() === last));
    setResult(reservation && valid ? reservation : "notfound");
    setLoading(false);
  };

  useEffect(() => {
    if (initialCode && initialLastName) void lookupValues(initialCode, initialLastName);
    // QR deep links are evaluated once when the verification page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lookup = async (event: React.FormEvent) => {
    event.preventDefault();
    await lookupValues(code, lastName);
  };

  const cancel = (reservation: Reservation) => {
    if (reservation.providerLive) return;
    cancelReservation(reservation.code, reservation.passengers[0]?.lastName);
    setResult(findReservation(reservation.code)!);
  };

  return (
    <div className="min-h-screen bg-night-50/50 pb-20 pt-28"><div className="mx-auto max-w-3xl px-4">
      <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-night-600 hover:text-night-900"><ArrowLeft className="h-4 w-4" /> {tr.res.back}</button>
      <div className="card p-6 md:p-8"><h1 className="flex items-center gap-2 font-display text-2xl font-extrabold"><Ticket className="h-6 w-6 text-night-600" /> {tr.mg.title}</h1><p className="mt-2 text-sm text-night-600">{tr.mg.sub}</p><form onSubmit={lookup} className="mt-5 flex flex-col gap-3 md:flex-row"><input className="input uppercase tracking-widest" placeholder={tr.mg.ph} value={code} onChange={(e) => setCode(e.target.value)} required /><input className="input" placeholder={tr.mg.lnPh} value={lastName} onChange={(e) => setLastName(e.target.value)} required /><button type="submit" className="btn-primary shrink-0" disabled={loading}>{loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} {tr.mg.find}</button></form></div>
      {result === "notfound" && <div className="card mt-6 p-8 text-center"><CalendarX className="mx-auto h-10 w-10 text-night-300" /><p className="mt-3 font-semibold text-night-700">{tr.mg.nfT}</p><p className="mt-1 text-sm text-night-500">{tr.mg.nf}</p></div>}
      {result && result !== "notfound" && <ReservationCard reservation={result} expired={isExpired(result)} onCancel={() => cancel(result)} />}
    </div></div>
  );
}

function ReservationCard({ reservation: r, expired, onCancel }: { reservation: Reservation; expired: boolean; onCancel: () => void }) {
  const { tr, lang, fmtMoney, fmtDate, fill } = useI18n();
  const copy = providerCopy(lang);
  const cancelled = r.status === "cancelled";
  const verification = verificationUrl(r);
  return (
    <div className="card mt-6 overflow-hidden"><div className={`px-6 py-4 text-white ${cancelled ? "bg-night-400" : expired ? "bg-red-500" : "bg-gradient-to-r from-emerald-600 to-emerald-500"}`}><div className="flex flex-wrap items-center justify-between gap-2"><div><div className="text-[10px] font-bold uppercase tracking-widest text-white/75">{copy.reference}</div><div className="font-display text-lg font-extrabold tracking-wider">{r.code}</div>{r.airlinePnr && <div className="mt-1 text-xs"><span className="text-white/75">{copy.airlinePnr}: </span><strong className="tracking-wider">{r.airlinePnr}</strong></div>}</div><span className="badge bg-white/20">{cancelled ? tr.mg.cancelled : expired ? tr.mg.expB : tr.mg.active}</span></div></div>
      <div className="p-6">
        {!cancelled && !expired && r.holdUntil !== null && <div className="rounded-2xl border border-night-100 bg-night-50/60 p-5"><div className="text-xs font-bold uppercase tracking-wider text-night-500">{tr.cf.expIn}</div><div className="mt-3"><Countdown reservation={r} /></div></div>}
        {!cancelled && !expired && <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl border border-night-100 p-4"><a href={verification} className="rounded-xl bg-white p-2 ring-1 ring-night-100" aria-label={copy.qr}><QrCode value={verification} size={104} /></a><p className="max-w-xs text-xs leading-relaxed text-night-500">{copy.qr}</p></div>}
        <div className="mt-5 grid gap-4 md:grid-cols-2"><div className="rounded-2xl border border-night-100 p-5"><div className="text-xs font-bold uppercase tracking-wider text-night-500">{tr.cf.flight}</div><div className="mt-2 flex flex-wrap items-center gap-3 font-display text-lg font-extrabold">{r.snapshot.from.city} ({r.snapshot.from.code})<Plane className="h-4 w-4 text-night-400" />{r.snapshot.to.city} ({r.snapshot.to.code})</div><div className="mt-1 text-sm text-night-600">{fmtDate(r.snapshot.date)} · {fmtTime(r.snapshot.departMinutes)} – {fmtTime(arrivalMinutes(r.snapshot))} · {r.snapshot.flightNo}</div>{r.snapshot.airline && <div className="mt-1 text-sm text-night-600">{fill(copy.operatedBy, { airline: r.snapshot.airline })}</div>}<div className="mt-1 text-sm text-night-600">{r.snapshot.aircraft || copy.aircraftTbc}</div></div><div className="rounded-2xl border border-night-100 p-5"><div className="text-xs font-bold uppercase tracking-wider text-night-500">{tr.cf.pay}</div><ul className="mt-2 space-y-1 text-sm text-night-700">{r.passengers.map((p, i) => <li key={i}>{p.firstName} {p.lastName}</li>)}</ul><div className="mt-3 flex justify-between border-t border-night-100 pt-3 font-display text-base font-extrabold"><span>{tr.bk.total}</span><span>{fmtMoney(r.total, r.currency)}</span></div></div></div>
        {r.paid && !cancelled && !expired && <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"><div className="font-display text-base font-extrabold text-emerald-800">{copy.partnerPaidTitle}</div><p className="mt-2 text-sm leading-relaxed text-emerald-800">{copy.partnerPaidNote}</p></div>}
        {!r.providerLive && !r.paid && !cancelled && !expired && <div className="mt-5"><PaymentInfo total={r.total} pnr={r.code} /></div>}
        {!r.providerLive && !cancelled && !expired && <button onClick={onCancel} className="mt-6 inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100"><Ban className="h-4 w-4" /> {tr.mg.cancel}</button>}
        {expired && !cancelled && <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-600">{tr.mg.expNote}</p>}
      </div>
    </div>
  );
}
