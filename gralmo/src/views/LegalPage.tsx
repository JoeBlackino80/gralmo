import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/i18n";
import { LEGAL } from "@/i18n/legal";

interface Props {
  initial: "privacy" | "terms";
  onBack: () => void;
}

export default function LegalPage({ initial, onBack }: Props) {
  const { lang } = useI18n();
  const L = LEGAL[lang];
  const [tab, setTab] = useState<"privacy" | "terms">(initial);

  const t = tab === "privacy"
    ? { title: L.privacyTitle, updated: L.privacyUpdated, sections: L.privacy }
    : { title: L.termsTitle, updated: L.termsUpdated, sections: L.terms };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-28">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-semibold text-night-600 transition hover:text-night-950"
      >
        <ArrowLeft className="h-4 w-4" /> {L.back}
      </button>

      <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight">
        {t.title}
      </h1>
      <p className="mt-1 text-xs text-night-500">{t.updated}</p>

      <div className="mt-6 flex gap-2">
        {(["privacy", "terms"] as const).map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              tab === k
                ? "bg-night-950 text-white"
                : "bg-night-50 text-night-700 hover:bg-night-100"
            }`}
          >
            {k === "privacy" ? L.privacyTab : L.termsTab}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-6">
        {t.sections.map((s, i) => (
          <section key={i} className="card p-5">
            <h2 className="font-display text-lg font-bold">
              {i + 1}. {s.h}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-night-600">{s.p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
