import { useState } from "react";
import { ArrowLeft, CheckCircle2, KeyRound } from "lucide-react";
import { verifyPartnerKey } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";
import { providerCopy } from "@/i18n/provider";
import { useI18n } from "@/i18n";

interface Props {
  onBack: () => void;
  onOpenHoldBooking: (key: string) => void;
}

export default function PartnersPage({ onBack, onOpenHoldBooking }: Props) {
  const { tr, lang } = useI18n();
  const copy = providerCopy(lang);
  const [key, setKey] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setChecking(true);
    setError("");
    try {
      const ok = await verifyPartnerKey(key.trim());
      setUnlocked(ok);
      if (ok) trackEvent("partner_access", { access_granted: true });
      else setError(tr.pr.keyError);
    } catch {
      setUnlocked(false);
      setError(tr.pr.keyError);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-night-50/50 pb-20 pt-28">
      <div className="mx-auto max-w-3xl px-4">
        <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-night-600 hover:text-night-900"><ArrowLeft className="h-4 w-4" /> {tr.res.back}</button>
        <div className="card p-6 md:p-8">
          <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold"><KeyRound className="h-6 w-6 text-night-600" /> {tr.pr.title}</h1>
          <p className="mt-2 text-sm text-night-600">{copy.holdTerms}</p>
          <form onSubmit={submit} className="mt-6">
            <label className="mb-1.5 block text-xs font-bold text-night-600">{tr.pr.keyLabel}</label>
            <div className="flex gap-3">
              <input className="input font-mono tracking-wider" placeholder={tr.pr.keyPlaceholder} value={key} onChange={(event) => setKey(event.target.value)} disabled={checking} autoComplete="off" />
              <button type="submit" className="btn-primary shrink-0" disabled={checking}>{checking ? "…" : "OK"}</button>
            </div>
            {error && <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-600">{error}</p>}
          </form>
          {unlocked && (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /><div><p className="text-sm font-bold text-emerald-800">{tr.pr.loggedIn}</p><button className="btn-primary mt-3 !py-2.5" onClick={() => onOpenHoldBooking(key.trim())}>{tr.pr.openBtn}</button></div></div>
            </div>
          )}
        </div>
        {unlocked && <div className="card mt-6 p-6 md:p-8">
          <h2 className="font-display text-lg font-extrabold">{tr.pr.apiTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-night-600">{copy.holdTerms}</p>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-night-950 p-4 text-xs leading-relaxed text-night-100">{`POST /functions/v1/provider-order
Authorization: Bearer <secret-key>
Content-Type: application/json

{
  "flight": <current offer from flight-search>,
  "passengers": [{
    "firstName": "…",
    "lastName": "…",
    "bornOn": "YYYY-MM-DD",
    "title": "mr",
    "gender": "m",
    "email": "…",
    "phone": "…"
  }]
}`}</pre>
        </div>}
      </div>
    </div>
  );
}
