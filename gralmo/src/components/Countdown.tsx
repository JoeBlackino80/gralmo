import { useEffect, useState } from "react";
import { remaining, type Reservation } from "@/lib/booking";
import { useI18n } from "@/i18n";

export default function Countdown({ reservation }: { reservation: Reservation }) {
  const { tr } = useI18n();
  const [, force] = useState(0);

  useEffect(() => {
    const t = setInterval(() => force((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const r = remaining(reservation);

  if (r.ms <= 0) {
    return (
      <div className="text-lg font-bold text-red-500">{tr.cd.expired}</div>
    );
  }

  const cells = [
    { v: r.d, l: tr.cd.d },
    { v: r.h, l: tr.cd.h },
    { v: r.m, l: tr.cd.m },
    { v: r.sec, l: tr.cd.s },
  ];

  return (
    <div className="flex items-end gap-3">
      {cells.map((c) => (
        <div key={c.l} className="text-center">
          <div className="min-w-[3.2rem] rounded-xl bg-night-950 px-2 py-2 font-display text-2xl font-extrabold tabular-nums text-white">
            {String(c.v).padStart(2, "0")}
          </div>
          <div className="mt-1 text-[11px] font-bold uppercase tracking-wide text-night-500">
            {c.l}
          </div>
        </div>
      ))}
    </div>
  );
}
