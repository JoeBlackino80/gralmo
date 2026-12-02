import { useState } from "react";
import { ArrowLeft, LoaderCircle, Plane, Radar, Search } from "lucide-react";
import AirportPicker from "@/components/AirportPicker";
import { arrivalMinutes, fmtDuration, fmtTime, type Flight } from "@/lib/booking";
import { ProviderApiError, searchFlights } from "@/lib/api";
import { providerCopy } from "@/i18n/provider";
import { useI18n } from "@/i18n";

function todayStr(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function StatusPage({ onBack }: { onBack: () => void }) {
  const { tr, lang, fill, fmtDate, fmtDateTime } = useI18n();
  const copy = providerCopy(lang);
  const [from, setFrom] = useState("AUH");
  const [to, setTo] = useState("JFK");
  const [date, setDate] = useState(todayStr());
  const [flights, setFlights] = useState<Flight[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkedAt, setCheckedAt] = useState("");

  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    if (from === to) {
      setFlights([]);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await searchFlights({ from, to, date, pax: 1 });
      setFlights(result);
      setCheckedAt(result[0]?.sourceCheckedAt ?? "");
    } catch (reason: unknown) {
      setFlights([]);
      setCheckedAt("");
      setError(reason instanceof ProviderApiError ? reason.code : "provider_unavailable");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-night-50/50 pb-20 pt-28">
      <div className="mx-auto max-w-4xl px-4">
        <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-night-600 hover:text-night-900"><ArrowLeft className="h-4 w-4" /> {tr.res.back}</button>
        <div className="card p-6 md:p-8">
          <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold"><Radar className="h-6 w-6 text-night-600" /> {copy.scheduleTitle}</h1>
          <p className="mt-2 text-sm text-night-600">{copy.scheduleSub}</p>
          <form onSubmit={search} className="mt-5 grid gap-3 md:grid-cols-[1fr_1fr_auto_auto]">
            <AirportPicker value={from} onChange={setFrom} />
            <AirportPicker value={to} onChange={setTo} />
            <input type="date" className="input" value={date} onChange={(event) => setDate(event.target.value)} required />
            <button type="submit" className="btn-primary shrink-0" disabled={loading}><Search className="h-4 w-4" /> {tr.x.stGo}</button>
          </form>
        </div>
        {loading && <div className="card mt-6 flex items-center justify-center gap-3 p-8 text-night-600" role="status"><LoaderCircle className="h-5 w-5 animate-spin" />{copy.loading}</div>}
        {!loading && error && <div className="card mt-6 p-8 text-center text-sm font-semibold text-red-600" role="alert">{error === "provider_not_configured" ? copy.providerMissing : copy.searchError}</div>}
        {!loading && !error && checkedAt && <p className="mt-6 text-xs text-night-500">{fill(copy.checkedAt, { t: fmtDateTime(Date.parse(checkedAt)) })}</p>}
        {!loading && !error && flights !== null && flights.length === 0 && <div className="card mt-6 p-8 text-center text-sm font-semibold text-night-500">{tr.x.stNone}</div>}
        {!loading && !error && flights?.map((flight) => (
          <article key={flight.id} className="card mt-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="font-display text-lg font-extrabold">{flight.flightNo}</div>
                <div className="mt-1 text-sm font-semibold text-night-800">{flight.from.city} ({flight.from.code}) <Plane className="inline h-4 w-4" /> {flight.to.city} ({flight.to.code})</div>
                <div className="mt-1 text-xs text-night-500">{fmtDate(flight.date)} · {fmtTime(flight.departMinutes)}–{fmtTime(arrivalMinutes(flight))} · {fmtDuration(flight.durationMinutes)}</div>
                {flight.airline && <div className="mt-2 text-xs font-semibold text-night-700">{fill(copy.operatedBy, { airline: flight.airline })}</div>}
                <div className="mt-1 text-xs text-night-500">{flight.aircraft || copy.aircraftTbc}{flight.aircraft ? ` · ${copy.aircraftNote}` : ""}</div>
              </div>
              <div className="text-end text-xs text-night-500">{flight.stops === 0 ? tr.flight.direct : flight.stops === 1 ? tr.flight.stop1 : fill(copy.stops, { n: flight.stops })}</div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
