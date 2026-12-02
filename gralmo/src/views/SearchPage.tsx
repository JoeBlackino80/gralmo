import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, LoaderCircle, Plane, PlaneTakeoff, ShieldCheck } from "lucide-react";
import SearchForm, { defaultDate, type SearchParams } from "@/components/SearchForm";
import { BOOKING_OPEN, arrivalMinutes, fmtDuration, fmtTime, type Flight } from "@/lib/booking";
import { ProviderApiError, searchFlights } from "@/lib/api";
import { providerCopy } from "@/i18n/provider";
import { useI18n } from "@/i18n";

interface Props {
  params: SearchParams;
  onBack: () => void;
  onSearch: (p: SearchParams) => void;
  onSelect: (flight: Flight) => void;
}

type SortKey = "depart" | "price" | "duration";
type SearchState = { flights: Flight[]; loading: boolean; error: string; checkedAt: string };
const emptyState = { flights: [], loading: false, error: "", checkedAt: "" };

function useProviderFlights(
  input: { from: string; to: string; date: string; pax: number },
  enabled: boolean,
  requestVersion: number,
) {
  const { from, to, date, pax } = input;
  const [state, setState] = useState<SearchState>({ ...emptyState, loading: enabled });
  useEffect(() => {
    if (!enabled) {
      setState(emptyState);
      return;
    }
    const controller = new AbortController();
    setState((current) => ({ ...current, flights: [], loading: true, error: "" }));
    searchFlights({ from, to, date, pax }, controller.signal)
      .then((flights) => setState({
        flights,
        loading: false,
        error: "",
        checkedAt: flights[0]?.sourceCheckedAt ?? "",
      }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          flights: [],
          loading: false,
          error: error instanceof ProviderApiError ? error.code : "provider_unavailable",
          checkedAt: "",
        });
      });
    return () => controller.abort();
  }, [from, to, date, pax, enabled, requestVersion]);
  return state;
}

export default function SearchPage({ params, onBack, onSearch, onSelect }: Props) {
  const { tr, lang, fmtDate, fill } = useI18n();
  const copy = providerCopy(lang);
  const date = params.date || defaultDate();
  const returnDate = params.returnDate || defaultDate(14);
  const [sort, setSort] = useState<SortKey>("depart");
  const [requestVersion, setRequestVersion] = useState(0);
  const retrySearch = (next: SearchParams) => {
    setRequestVersion((version) => version + 1);
    onSearch(next);
  };
  const outbound = useProviderFlights({ from: params.from, to: params.to, date, pax: params.pax }, true, requestVersion);
  const returning = useProviderFlights({ from: params.to, to: params.from, date: returnDate, pax: params.pax }, params.trip === "round", requestVersion);

  const sorted = useMemo(() => sortFlights(outbound.flights, sort), [outbound.flights, sort]);
  const sortedReturn = useMemo(() => sortFlights(returning.flights, sort), [returning.flights, sort]);
  const paxLabel = params.pax === 1 ? tr.res.pax1 : fill(params.pax < 5 ? tr.res.pax2 : tr.res.paxN, { n: params.pax });

  return (
    <div className="min-h-screen bg-night-50/50 pb-20 pt-24">
      <div className="mx-auto max-w-5xl px-4">
        <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-night-600 hover:text-night-900">
          <ArrowLeft className="h-4 w-4" /> {tr.res.back}
        </button>
        <div className="card p-5">
          <SearchForm initial={{ ...params, date, returnDate }} onSearch={retrySearch} />
        </div>
        {params.trip === "round" && <p className="mt-5 rounded-xl border border-night-100 bg-white p-4 text-sm leading-relaxed text-night-600">{copy.separateOrders}</p>}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-night-500">{tr.res.outbound}</p>
            <h1 className="font-display text-2xl font-extrabold">
              {outbound.flights[0]?.from.city ?? params.from} → {outbound.flights[0]?.to.city ?? params.to}
            </h1>
            <p className="mt-1 text-sm text-night-600">{fmtDate(date)} · {paxLabel}</p>
          </div>
          <SortButtons sort={sort} onChange={setSort} />
        </div>
        <Results state={{ ...outbound, flights: sorted }} pax={params.pax} onSelect={onSelect} />
        {params.trip === "round" && (
          <section className="mt-12" aria-label={tr.res.returnFlight}>
            <div className="mb-6">
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-night-500">{tr.res.returnFlight}</p>
              <h2 className="font-display text-2xl font-extrabold">
                {returning.flights[0]?.from.city ?? params.to} → {returning.flights[0]?.to.city ?? params.from}
              </h2>
              <p className="mt-1 text-sm text-night-600">{fmtDate(returnDate)} · {paxLabel}</p>
            </div>
            <Results state={{ ...returning, flights: sortedReturn }} pax={params.pax} onSelect={onSelect} />
          </section>
        )}
      </div>
    </div>
  );
}

function SortButtons({ sort, onChange }: { sort: SortKey; onChange: (sort: SortKey) => void }) {
  const { tr } = useI18n();
  const options: [SortKey, string][] = [["depart", tr.res.sortD], ["price", tr.res.sortP], ["duration", tr.res.sortDur]];
  return <div className="flex flex-wrap gap-2">{options.map(([key, label]) => (
    <button key={key} onClick={() => onChange(key)} className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${sort === key ? "bg-night-700 text-white" : "bg-white text-night-600 ring-1 ring-night-200 hover:ring-night-400"}`}>
      {label}
    </button>
  ))}</div>;
}

function Results({ state, pax, onSelect }: { state: SearchState; pax: number; onSelect: (flight: Flight) => void }) {
  const { tr, lang, fill, fmtDateTime } = useI18n();
  const copy = providerCopy(lang);
  if (state.loading) return <div className="card mt-6 flex items-center justify-center gap-3 p-10 text-night-600" role="status"><LoaderCircle className="h-5 w-5 animate-spin" />{copy.loading}</div>;
  if (state.error) return <div className="card mt-6 p-8 text-center text-sm font-semibold text-red-600" role="alert">{state.error === "provider_not_configured" ? copy.providerMissing : copy.searchError}</div>;
  return <>
    {state.checkedAt && <p className="mt-4 text-xs text-night-500">{fill(copy.checkedAt, { t: fmtDateTime(Date.parse(state.checkedAt)) })}</p>}
    <div className="mt-4 space-y-4">
      {state.flights.map((flight) => <FlightCard key={flight.id} flight={flight} pax={pax} onSelect={() => onSelect(flight)} />)}
      {state.flights.length === 0 && <div className="card p-10 text-center text-night-500">{tr.res.none}</div>}
    </div>
  </>;
}

function sortFlights(flights: Flight[], sort: SortKey): Flight[] {
  const list = [...flights];
  if (sort === "price") list.sort((a, b) => a.priceLight - b.priceLight);
  else if (sort === "duration") list.sort((a, b) => a.durationMinutes - b.durationMinutes);
  else list.sort((a, b) => a.departMinutes - b.departMinutes);
  return list;
}

function dayOffset(flight: Flight): number {
  if (flight.departAt && flight.arriveAt) {
    const from = Date.parse(`${flight.departAt.slice(0, 10)}T00:00:00Z`);
    const to = Date.parse(`${flight.arriveAt.slice(0, 10)}T00:00:00Z`);
    return Math.max(0, Math.round((to - from) / 86400000));
  }
  return Math.max(0, Math.floor(arrivalMinutes(flight) / 1440));
}

function FlightCard({ flight: f, pax, onSelect }: { flight: Flight; pax: number; onSelect: () => void }) {
  const { tr, lang, fmtMoney, fill } = useI18n();
  const copy = providerCopy(lang);
  const bookable = f.bookable === true && f.holdEligible === true;
  return (
    <article className="card overflow-hidden">
      <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center">
        <div className="flex flex-1 items-center gap-4">
          <div><div className="font-display text-xl font-extrabold tabular-nums">{fmtTime(f.departMinutes)}</div><div className="text-xs font-bold text-night-500">{f.from.code}</div></div>
          <div className="flex flex-1 flex-col items-center px-2">
            <span className="text-[11px] font-semibold text-night-500">{fmtDuration(f.durationMinutes)}</span>
            <div className="relative mt-1 h-px w-full bg-night-200"><Plane className="absolute start-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rotate-90 bg-white text-night-400 rtl:-rotate-90" /></div>
            <span className="mt-1 text-[11px] font-semibold text-night-500">{f.stops === 0 ? tr.flight.direct : f.stops === 1 ? tr.flight.stop1 : fill(copy.stops, { n: f.stops })}</span>
          </div>
          <div className="text-end"><div className="font-display text-xl font-extrabold tabular-nums">{fmtTime(arrivalMinutes(f))}</div><div className="text-xs font-bold text-night-500">{f.to.code}{dayOffset(f) > 0 ? ` · +${dayOffset(f)} d` : ""}</div></div>
        </div>
        <div className="text-xs text-night-500 lg:max-w-44 lg:text-end">
          <div className="font-bold tabular-nums text-night-700">{f.flightNo}</div>
          {f.airline && <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-night-400">{fill(copy.operatedBy, { airline: f.airline })}</div>}
          <div>{f.aircraft || copy.aircraftTbc}</div>
          {f.aircraft && <div className="mt-0.5 text-[10px]">{copy.aircraftNote}</div>}
        </div>
        <div className="text-end"><div className="font-display text-2xl font-extrabold tabular-nums text-night-800">{fmtMoney(f.priceLight, f.currency)}</div><div className="text-xs text-night-500">{tr.flight.perPerson}</div></div>
      </div>
      <div className="border-t border-night-100 bg-night-50/50 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-1.5 text-xs font-semibold text-night-600"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-night-500" /><span>{!BOOKING_OPEN ? tr.bk.closedNote : bookable ? copy.holdTerms : copy.unavailable}</span></div>
          <button className="btn-primary !py-2.5 disabled:cursor-not-allowed disabled:opacity-50" onClick={onSelect} disabled={!BOOKING_OPEN || !bookable}>
            <PlaneTakeoff className="h-4 w-4" />{tr.flight.cont} – {fmtMoney(f.priceLight * pax, f.currency)}
          </button>
        </div>
      </div>
    </article>
  );
}
