import { useState } from "react";
import { ArrowRightLeft, CalendarDays, MapPin, Users } from "lucide-react";
import AirportPicker from "@/components/AirportPicker";
import { useI18n } from "@/i18n";

export interface SearchParams {
  from: string;
  to: string;
  date: string;
  pax: number;
  trip?: "one" | "round";
  returnDate?: string;
}

interface Props {
  initial?: Partial<SearchParams>;
  onSearch: (p: SearchParams) => void;
  dark?: boolean;
}

export function defaultDate(daysAhead = 7): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

function offsetDate(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function SearchForm({ initial, onSearch, dark }: Props) {
  const { tr } = useI18n();
  const [from, setFrom] = useState(initial?.from ?? "AUH");
  const [to, setTo] = useState(initial?.to ?? "JFK");
  const [date, setDate] = useState(initial?.date ?? defaultDate());
  const [pax, setPax] = useState(initial?.pax ?? 1);
  const [trip, setTrip] = useState<"one" | "round">(initial?.trip ?? "one");
  const [returnDate, setReturnDate] = useState(
    initial?.returnDate ?? offsetDate(initial?.date ?? defaultDate(), 7)
  );
  const [error, setError] = useState("");

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (from === to) {
      setError(tr.search.err);
      return;
    }
    if (trip === "round" && (!returnDate || returnDate <= date)) {
      setError(tr.search.returnErr);
      return;
    }
    setError("");
    onSearch({ from, to, date, pax, trip, returnDate });
  };

  const fieldLabel = dark ? "text-night-200" : "text-night-600";

  return (
    <form onSubmit={submit} className="w-full">
      <div className="mb-4 flex gap-2" role="group" aria-label={tr.search.roundTrip}>
        {(["one", "round"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={trip === value}
            onClick={() => {
              setTrip(value);
              setError("");
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              trip === value
                ? "bg-night-700 text-white"
                : dark
                  ? "bg-white/10 text-night-100 hover:bg-white/20"
                  : "bg-night-100 text-night-600 hover:bg-night-200"
            }`}
          >
            {value === "one" ? tr.search.oneWay : tr.search.roundTrip}
          </button>
        ))}
      </div>

      <div
        className={`grid gap-3 md:items-end ${
          trip === "round"
            ? "md:grid-cols-2 xl:grid-cols-[1fr_auto_1fr_1fr_1fr_0.7fr_auto]"
            : "md:grid-cols-[1fr_auto_1fr_1fr_0.7fr_auto]"
        }`}
      >
        <div>
          <label className={`mb-1.5 flex items-center gap-1 text-xs font-bold ${fieldLabel}`}>
            <MapPin className="h-3.5 w-3.5" /> {tr.search.from}
          </label>
          <AirportPicker value={from} onChange={setFrom} dark={dark} />
        </div>

        <button
          type="button"
          onClick={swap}
          aria-label="Swap"
          className={`hidden h-[46px] w-[46px] items-center justify-center rounded-xl border transition md:flex ${
            dark
              ? "border-white/20 text-white hover:bg-white/10"
              : "border-night-200 text-night-700 hover:bg-night-50"
          }`}
        >
          <ArrowRightLeft className="h-4 w-4" />
        </button>

        <div>
          <label className={`mb-1.5 flex items-center gap-1 text-xs font-bold ${fieldLabel}`}>
            <MapPin className="h-3.5 w-3.5" /> {tr.search.to}
          </label>
          <AirportPicker value={to} onChange={setTo} dark={dark} />
        </div>

        <div>
          <label className={`mb-1.5 flex items-center gap-1 text-xs font-bold ${fieldLabel}`}>
            <CalendarDays className="h-3.5 w-3.5" /> {tr.search.date}
          </label>
          <input
            type="date"
            required
            className="input"
            min={defaultDate(0)}
            value={date}
            onChange={(e) => {
              const value = e.target.value;
              setDate(value);
              if (returnDate <= value) setReturnDate(offsetDate(value, 7));
            }}
          />
        </div>

        {trip === "round" && (
          <div>
            <label className={`mb-1.5 flex items-center gap-1 text-xs font-bold ${fieldLabel}`}>
              <CalendarDays className="h-3.5 w-3.5" /> {tr.search.returnDate}
            </label>
            <input
              type="date"
              required
              className="input"
              min={offsetDate(date, 1)}
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
            />
          </div>
        )}

        <div>
          <label className={`mb-1.5 flex items-center gap-1 text-xs font-bold ${fieldLabel}`}>
            <Users className="h-3.5 w-3.5" /> {tr.search.pax}
          </label>
          <select
            className="input"
            value={pax}
            onChange={(e) => setPax(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="btn-primary h-[46px]">
          {tr.search.go}
        </button>
      </div>
      {error && <p className="mt-2 text-sm font-semibold text-red-500">{error}</p>}
    </form>
  );
}
