import { RadioTower } from "lucide-react";
import { useI18n } from "@/i18n";
import { TRUST } from "@/i18n/trust";

export default function KnownIssues() {
  const { lang, fill } = useI18n();
  const t = TRUST[lang];
  const now = new Date();
  const hhmm = `${String(now.getUTCHours()).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(2, "0")}`;

  return (
    <section className="border-b border-night-100 bg-night-950 text-night-100">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-2.5 text-xs">
        <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-night-400">
          <RadioTower className="h-3.5 w-3.5" /> {t.issuesTitle}
        </span>
        <span className="font-semibold text-night-200">{fill(t.issuesNone, { t: hhmm })}</span>
      </div>
    </section>
  );
}
