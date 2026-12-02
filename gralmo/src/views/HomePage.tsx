import {
  ArrowRight,
  Globe2,
  Luggage,
  Plane,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import SearchForm, { type SearchParams } from "@/components/SearchForm";
import FaqSection from "@/components/FaqSection";
import { AIRPORTS, POPULAR_DESTINATIONS } from "@/lib/booking";
import { useI18n } from "@/i18n";
import { TRUST } from "@/i18n/trust";
import KnownIssues from "@/components/KnownIssues";

interface Props {
  onSearch: (p: SearchParams) => void;
  onManage: () => void;
}

export default function HomePage({ onSearch, onManage }: Props) {
  const { tr, lang, fmtMoney, countryName, fill } = useI18n();
  const tx = TRUST[lang];

  return (
    <div>
      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden pb-24 pt-32">
        <img
          src="/fleet/hero.jpg"
          alt="Gralmo Air aircraft climbing at twilight"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-night-950/80 via-night-950/60 to-night-950/85" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(white 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-3xl text-center text-white animate-fade-up">
            <span className="badge bg-white/10 text-night-100 ring-1 ring-white/20">
              <Sparkles className="h-3.5 w-3.5" /> {tr.hero.badge}
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              {tr.hero.t1}
              <br />
              {tr.hero.t2}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-night-100 md:text-lg">
              {tr.hero.sub}
            </p>
          </div>

          <div className="card mx-auto mt-10 max-w-5xl p-5 md:p-6 animate-fade-up">
            <SearchForm onSearch={onSearch} />
          </div>
        </div>
      </section>

      <KnownIssues />

      {/* ─── Číselná lišta dôveryhodnosti ─── */}
      <section className="border-b border-night-100 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 text-center sm:grid-cols-3">
          {[
            { n: "4", label: tx.fleet },
            { n: "72–504", label: tx.holds },
            { n: "PNR", label: tr.stats.lookup },
          ].map((s) => (
            <div key={s.label}>
              <div className="font-display text-3xl font-extrabold tracking-tight text-night-900">
                {s.n}
              </div>
              <div className="mt-1 text-xs font-bold uppercase tracking-wider text-night-500">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Destinácie ─── */}
      <section className="bg-night-50/60 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="badge bg-white text-night-700 ring-1 ring-night-100">
                <Globe2 className="h-3.5 w-3.5" /> {tr.dest.badge}
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                {tr.dest.title}
              </h2>
            </div>
            <p className="max-w-md text-sm text-night-600">
              {fill(tr.dest.text, { p: fmtMoney(59) })}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {POPULAR_DESTINATIONS.map((d) => {
              const a = AIRPORTS.find((x) => x.code === d.code)!;
              return (
                <button
                  key={d.code}
                  onClick={() =>
                    onSearch({ from: "AUH", to: d.code, date: "", pax: 1 })
                  }
                  className={`card group relative overflow-hidden text-start transition hover:-translate-y-1 hover:shadow-md`}
                >
                  {/* Fotka destinácie */}
                  <div className="relative h-24 overflow-hidden">
                    <img
                      src={d.img}
                      alt={a.city}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  </div>
                  <div className="p-4">
                    <div className="font-display font-bold">{a.city}</div>
                    <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-night-500">
                      <span className="truncate">{countryName(a.countryCode)}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition group-hover:opacity-100" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <FaqSection />

      {/* ─── Prečo Gralmo ─── */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
              {tr.why.title}
            </h2>
            <ul className="mt-8 space-y-5">
              {[
                { icon: Plane, title: tr.why.f1t, text: tr.why.f1 },
                { icon: ShieldCheck, title: tr.why.f2t, text: tr.why.f2 },
                { icon: Luggage, title: tr.why.f3t, text: tr.why.f3 },
              ].map((f) => (
                <li key={f.title} className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-night-50 text-night-700">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold">{f.title}</div>
                    <p className="mt-1 text-sm leading-relaxed text-night-600">
                      {f.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <button
              className="btn-primary mt-8"
              onClick={() => onSearch({ from: "AUH", to: "DXB", date: "", pax: 1 })}
            >
              {tr.why.cta} <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="sky-gradient relative overflow-hidden rounded-3xl p-8 text-white">
            <div className="pointer-events-none absolute -end-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-16 -start-16 h-56 w-56 rounded-full bg-white/10" />
            <Plane className="h-10 w-10" />
            <div className="mt-6 font-display text-4xl font-extrabold tracking-wide">GRALMO</div>
            <div className="mt-1 font-semibold text-night-100">
              {tr.hero.badge}
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/20 pt-6 text-center">
              <div>
                <div className="font-display text-2xl font-extrabold">AUH</div>
                <div className="mt-1 text-xs text-night-200">{tr.stats.base}</div>
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold">7</div>
                <div className="mt-1 text-xs text-night-200">{tr.stats.languages}</div>
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold">PNR</div>
                <div className="mt-1 text-xs text-night-200">{tr.stats.lookup}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="sky-gradient rounded-3xl px-6 py-14 text-center text-white md:px-12">
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            {tr.cta.title}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-night-100">{tr.cta.text}</p>
          <button
            className="btn-primary mt-7 !bg-white !text-night-800 hover:!bg-night-100"
            onClick={onManage}
          >
            {tr.cta.btn}
          </button>
        </div>
      </section>
    </div>
  );
}
