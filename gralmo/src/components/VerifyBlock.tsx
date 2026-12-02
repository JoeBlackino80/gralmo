import { ShieldCheck } from "lucide-react";
import { useI18n } from "@/i18n";
import { TRUST } from "@/i18n/trust";

const LINKS = [
  { key: "register", href: "https://seychellesoffshore.com/company/117245" },
  { key: "aoc", href: "/#/partners" },
  { key: "spotters", href: "https://www.planespotters.net/" },
  { key: "fr24", href: "https://www.flightradar24.com/" },
  { key: "iata", href: "https://www.iata.org/" },
] as const;

export default function VerifyBlock() {
  const { lang } = useI18n();
  const t = TRUST[lang];
  return (
    <div className="mx-auto max-w-6xl px-4 pb-8">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-night-300">
          <ShieldCheck className="h-3.5 w-3.5" /> {t.verifyTitle}
        </span>
        {LINKS.map((l) => (
          <a key={l.key} href={l.href} target="_blank" rel="noopener noreferrer"
            className="text-xs font-semibold text-night-200 underline underline-offset-2 hover:text-white">
            {t[l.key]}
          </a>
        ))}
      </div>
    </div>
  );
}
