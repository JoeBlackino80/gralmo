import { useState } from "react";
import {
  BadgePercent,
  CheckCircle2,
  Handshake,
  KeyRound,
  Mail,
  Search,
  UserCheck,
} from "lucide-react";
import { useI18n } from "@/i18n";
import { MODEL } from "@/i18n/model";
import { CONSENT } from "@/i18n/legal";
import { syncInviteRequest } from "@/lib/api";

const LS_KEY = "gralmo-invite-requests";

interface Props {
  onPrivacy: () => void;
}

export default function ModelSection({ onPrivacy }: Props) {
  const { lang } = useI18n();
  const m = MODEL[lang];
  const c = CONSENT[lang];
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError(m.reqName + " · " + m.reqEm);
      return;
    }
    if (!consent) {
      setError(c.err);
      return;
    }
    setError("");
    try {
      const list = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
      list.push({ name: name.trim(), email: email.trim(), at: new Date().toISOString() });
      localStorage.setItem(LS_KEY, JSON.stringify(list));
    } catch {
      // localStorage unavailable – request is still confirmed visually
    }
    syncInviteRequest(name.trim(), email.trim());
    setDone(true);
  };

  const features = [
    { icon: Handshake, title: m.f1t, text: m.f1 },
    { icon: BadgePercent, title: m.f2t, text: m.f2 },
    { icon: UserCheck, title: m.f3t, text: m.f3 },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <span className="badge bg-night-100 text-night-700">{m.badge}</span>
        <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
          {m.title}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-night-600 md:text-base">
          {m.sub}
        </p>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-night-50 text-night-700">
              <f.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 font-bold">{f.title}</div>
            <p className="mt-1.5 text-sm leading-relaxed text-night-600">
              {f.text}
            </p>
          </div>
        ))}
      </div>

      <div className="card mt-8 flex flex-col items-center justify-between gap-4 bg-night-50/60 p-6 md:flex-row">
        <p className="text-sm font-semibold text-night-700">{m.note}</p>
        {!open && !done && (
          <button className="btn-primary shrink-0" onClick={() => setOpen(true)}>
            {m.cta}
          </button>
        )}
      </div>

      {(open || done) && (
        <div className="card mx-auto mt-6 max-w-lg p-6">
          {done ? (
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <div className="font-bold">{m.reqDone}</div>
              </div>
            </div>
          ) : (
            <>
              <h3 className="font-display text-xl font-extrabold">{m.reqT}</h3>
              <p className="mt-1.5 text-sm text-night-600">{m.reqSub}</p>
              <form onSubmit={submit} className="mt-5 space-y-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={m.reqName}
                  className="input w-full"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={m.reqEm}
                  className="input w-full"
                />
                <label className="flex items-start gap-2.5 text-xs text-night-600">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-night-600"
                  />
                  <span>
                    {c.text}{" "}
                    <button
                      type="button"
                      onClick={onPrivacy}
                      className="font-bold underline underline-offset-2"
                    >
                      {c.link}
                    </button>
                  </span>
                </label>
                {error && (
                  <p className="rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-600">
                    {error}
                  </p>
                )}
                <button type="submit" className="btn-primary w-full">
                  {m.reqBtn}
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* ─── Pre partnerov: API a hold ticketing ─── */}
      <div className="sky-gradient relative mt-16 overflow-hidden rounded-3xl p-8 text-white md:p-10">
        <div className="pointer-events-none absolute -end-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
        <div className="flex flex-wrap items-center gap-3">
          <span className="badge bg-white/15 text-white ring-1 ring-white/25">
            <KeyRound className="h-3.5 w-3.5" /> {m.psBadge}
          </span>
        </div>
        <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight md:text-3xl">
          {m.psTitle}
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-night-100">
          {m.psSub}
        </p>
        <ul className="mt-6 grid gap-3 md:grid-cols-3">
          {[
            { icon: Search, text: m.psB1 },
            { icon: CheckCircle2, text: m.psB2 },
            { icon: KeyRound, text: m.psB3 },
          ].map((b) => (
            <li
              key={b.text}
              className="flex items-start gap-2.5 rounded-2xl bg-white/10 p-4 text-sm font-semibold"
            >
              <b.icon className="mt-0.5 h-5 w-5 shrink-0" />
              {b.text}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5">
          <p className="flex items-center gap-2 text-sm font-bold">
            <Mail className="h-4 w-4" /> {m.psMail}{" "}
            <a
              href="mailto:partners@gralmo.com"
              className="underline underline-offset-2"
            >
              partners@gralmo.com
            </a>
          </p>
          <p className="text-xs text-night-200">{m.psNote}</p>
        </div>
      </div>
    </section>
  );
}
