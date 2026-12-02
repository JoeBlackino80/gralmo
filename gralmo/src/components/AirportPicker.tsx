import { useMemo, useRef, useState } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { AIRPORTS, type Airport } from "@/lib/booking";
import { searchAirports } from "@/lib/airport-search";
import { useI18n } from "@/i18n";

interface Props {
  value: string; // IATA code
  onChange: (code: string) => void;
  dark?: boolean;
}

export default function AirportPicker({ value, onChange, dark }: Props) {
  const { tr, countryName } = useI18n();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = AIRPORTS.find((a) => a.code === value);
  const matches = useMemo(() => searchAirports(q, countryName), [q, countryName]);

  const pick = (a: Airport) => {
    onChange(a.code);
    setQ("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const display =
    !open && selected ? `${selected.city} (${selected.code})` : q;

  return (
    <div className="relative">
      <div className="relative">
        <MapPin
          className={`pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
            dark ? "text-night-300" : "text-night-400"
          }`}
        />
        <input
          ref={inputRef}
          type="text"
          className="input"
          style={{ paddingInlineStart: "2.4rem", paddingInlineEnd: "2.4rem" }}
          value={display}
          placeholder={tr.search.ph}
          onFocus={() => {
            setOpen(true);
            setQ("");
          }}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && open && matches.length > 0) {
              e.preventDefault();
              pick(matches[0]);
            }
            if (e.key === "Escape") {
              setOpen(false);
              setQ("");
              inputRef.current?.blur();
            }
          }}
        />
        <ChevronDown
          className={`pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
            dark ? "text-night-300" : "text-night-400"
          }`}
        />
      </div>

      {open && (
        <div className="card absolute inset-x-0 top-full z-50 mt-1 max-h-72 overflow-auto p-1 shadow-xl">
          {matches.length === 0 ? (
            <p className="px-3 py-2 text-xs text-night-500">
              {q.trim() ? tr.search.noRes : tr.search.ph}
            </p>
          ) : (
            matches.map((a) => (
              <button
                key={a.code}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(a);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-sm transition ${
                  a.code === value
                    ? "bg-night-600 text-white"
                    : "hover:bg-night-50"
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{a.city}</span>
                  <span
                    className={`block truncate text-xs ${
                      a.code === value ? "text-night-200" : "text-night-500"
                    }`}
                  >
                    {a.name} · {countryName(a.countryCode)}
                  </span>
                </span>
                <span
                  className={`shrink-0 font-mono text-xs font-bold ${
                    a.code === value ? "text-white" : "text-night-700"
                  }`}
                >
                  {a.code}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
