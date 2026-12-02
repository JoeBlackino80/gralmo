import { useState } from "react";
import {
  ArrowRight,
  Building2,
  Globe2,
  Landmark,
  MapPin,
  Plane,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { FLEET } from "@/lib/booking";
import { useI18n } from "@/i18n";
import { CO } from "@/i18n/co-staging";

interface Props {
  onBook: () => void;
}

type Tab = "about" | "fleet" | "hub" | "data";

export default function CompanyPage({ onBook }: Props) {
  const { lang } = useI18n();
  const co = CO[lang];
  const [tab, setTab] = useState<Tab>("about");

  const tabs: { key: Tab; label: string }[] = [
    { key: "about", label: co.tabAbout },
    { key: "fleet", label: co.tabFleet },
    { key: "hub", label: co.tabHub },
    { key: "data", label: co.tabData },
  ];

  return (
    <div className="min-h-screen pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden pb-16 pt-32 text-white">
        <img
          src="/fleet/hero.jpg"
          alt="Gralmo Air Airbus A350"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-night-950/80 via-night-950/55 to-night-950/85" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(white 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 animate-fade-up">
          <span className="badge bg-white/10 text-night-100 ring-1 ring-white/20">
            <Sparkles className="h-3.5 w-3.5" /> {co.badge}
          </span>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
            {co.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-night-100 md:text-lg">
            {co.sub}
          </p>

          {/* Tabs */}
          <div className="mt-10 flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                  tab === t.key
                    ? "bg-white text-night-800"
                    : "bg-white/10 text-night-100 ring-1 ring-white/20 hover:bg-white/20"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        {tab === "about" && <About />}
        {tab === "fleet" && <Fleet />}
        {tab === "hub" && <Hub />}
        {tab === "data" && <Data />}

        {/* CTA */}
        <div className="sky-gradient mt-16 rounded-3xl px-6 py-12 text-center text-white md:px-12">
          <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
            {co.ctaTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-night-100">{co.ctaText}</p>
          <button
            className="btn-primary mt-6 !bg-white !text-night-800 hover:!bg-night-100"
            onClick={onBook}
          >
            {co.ctaBtn} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function About() {
  const { lang } = useI18n();
  const co = CO[lang];

  const values = [
    { icon: ShieldCheck, t: co.v1t, x: co.v1 },
    { icon: Building2, t: co.v2t, x: co.v2 },
    { icon: Plane, t: co.v3t, x: co.v3 },
  ];

  return (
    <div className="animate-fade-up py-12">
      <h2 className="font-display text-3xl font-extrabold tracking-tight">
        {co.aboutTitle}
      </h2>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <p className="leading-relaxed text-night-700">{co.about1}</p>
        <p className="leading-relaxed text-night-700">{co.about2}</p>
      </div>

      <h3 className="mt-14 font-display text-xl font-extrabold">
        {co.valuesTitle}
      </h3>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {values.map((v) => (
          <div key={v.t} className="card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-night-50 text-night-700">
              <v.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 font-bold">{v.t}</div>
            <p className="mt-1 text-sm text-night-600">{v.x}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Fleet() {
  const { lang, locale } = useI18n();
  const co = CO[lang];
  const fmtNum = (n: number) => new Intl.NumberFormat(locale).format(n);

  return (
    <div className="animate-fade-up py-12">
      <h2 className="font-display text-3xl font-extrabold tracking-tight">
        {co.fleetTitle}
      </h2>
      <p className="mt-2 text-night-600">{co.fleetSub}</p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {FLEET.map((a) => (
          <div key={a.type} className="card overflow-hidden">
            <div className="relative">
              <img
                src={a.img}
                alt={`Gralmo Air ${a.type}`}
                className="h-52 w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night-950/85 via-night-950/10 to-transparent" />
              <div className="absolute bottom-3 start-4 end-4 text-white">
                <div className="font-display text-lg font-extrabold drop-shadow">
                  {a.type}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-night-100">
                  {co[a.roleKey]}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 divide-x divide-night-100 text-center rtl:divide-x-reverse">
              <div className="p-4">
                <div className="font-display text-xl font-extrabold text-night-800">
                  {fmtNum(a.seats)}
                </div>
                <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-night-500">
                  {co.seats}
                </div>
              </div>
              <div className="p-4">
                <div className="font-display text-xl font-extrabold text-night-800">
                  {fmtNum(a.rangeKm)}
                </div>
                <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-night-500">
                  {co.range} · km
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Hub() {
  const { lang } = useI18n();
  const co = CO[lang];

  const points = [
    { icon: Landmark, t: co.h1t, x: co.h1 },
    { icon: Globe2, t: co.h2t, x: co.h2 },
    { icon: Wrench, t: co.h3t, x: co.h3 },
  ];

  return (
    <div className="animate-fade-up py-12">
      <h2 className="flex flex-wrap items-center gap-3 font-display text-3xl font-extrabold tracking-tight">
        {co.hubTitle}
        <span className="badge bg-night-100 text-night-700">AUH</span>
      </h2>
      <p className="mt-3 max-w-2xl text-night-600">{co.hubSub}</p>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {points.map((p) => (
          <div key={p.t} className="card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-night-50 text-night-700">
              <p.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 font-bold">{p.t}</div>
            <p className="mt-1 text-sm leading-relaxed text-night-600">
              {p.x}
            </p>
          </div>
        ))}
      </div>

      <div className="sky-gradient mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-6 py-6 text-white">
        <div className="flex items-center gap-3">
          <MapPin className="h-6 w-6" />
          <div>
            <div className="font-display font-extrabold">
              Zayed International Airport
            </div>
            <div className="text-xs text-night-200">
              {co.registeredValue.split(/[,،]/)[0]} → Abu Dhabi
            </div>
          </div>
        </div>
        <div className="font-display text-2xl font-extrabold tracking-widest">
          AUH
        </div>
      </div>
    </div>
  );
}

function Data() {
  const { lang } = useI18n();
  const co = CO[lang];

  const rows: [string, string][] = [
    [co.legalName, co.legalValue],
    [co.registered, co.registeredValue],
    [co.base, co.baseValue],
    [co.founded, co.foundedValue],
  ];

  return (
    <div className="animate-fade-up py-12">
      <h2 className="font-display text-3xl font-extrabold tracking-tight">
        {co.dataTitle}
      </h2>
      <p className="mt-2 text-night-600">{co.dataSub}</p>

      <div className="card mt-8 overflow-hidden">
        <dl>
          {rows.map(([k, v], i) => (
            <div
              key={k}
              className={`flex flex-wrap items-center justify-between gap-2 px-6 py-4 ${
                i % 2 === 0 ? "bg-night-50/50" : "bg-white"
              }`}
            >
              <dt className="text-sm font-semibold text-night-500">{k}</dt>
              <dd className="text-sm font-bold text-night-900">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
