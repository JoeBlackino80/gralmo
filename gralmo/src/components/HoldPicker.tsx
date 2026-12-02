import { Clock3, Info } from "lucide-react";
import { HOLD_OPTIONS, type HoldChoice } from "@/lib/booking";
import { useI18n } from "@/i18n";
import { HOLD } from "@/i18n/hold";

interface Props {
  value: HoldChoice;
  onChange: (value: HoldChoice) => void;
  pax: number;
  disabled?: boolean;
}

export default function HoldPicker({ value, onChange, pax, disabled }: Props) {
  const { lang, fmtMoney } = useI18n();
  const h = HOLD[lang];

  const options: { hours: HoldChoice; label: string; note: string; fee: number }[] = [
    { hours: 0, label: h.reservation, note: h.reservationNote, fee: 0 },
    ...HOLD_OPTIONS.map((o) => ({ hours: o.hours as HoldChoice, label: `${o.tier} · ${o.hours} ${h.hours}`, note: `${o.hours / 24} ${h.days}`, fee: o.fee * pax })),
  ];

  return (
    <div className="mt-4 grid gap-2 md:grid-cols-2">
      {options.map((option) => {
        const active = value === option.hours;
        return (
          <button key={option.hours} type="button" disabled={disabled} aria-pressed={active} onClick={() => onChange(option.hours)}
            className={`rounded-xl border p-4 text-start transition disabled:opacity-50 ${active ? "border-night-700 bg-night-50 ring-1 ring-night-700" : "border-night-200 bg-white hover:border-night-400"}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-display text-sm font-extrabold"><Clock3 className="h-3.5 w-3.5" /> {option.label}</span>
              <span className="text-xs font-bold tabular-nums text-night-700">{option.fee === 0 ? h.free : fmtMoney(option.fee)}</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-night-500">{option.note}</p>
          </button>
        );
      })}
      {value !== 0 && <p className="flex items-start gap-1.5 rounded-lg bg-amber-50 p-3 text-[11px] font-semibold leading-relaxed text-amber-800 md:col-span-2"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />{h.disclaimer}</p>}
    </div>
  );
}
