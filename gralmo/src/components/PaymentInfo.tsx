// ─── GRALMO air – pokyny k platbe bankovým prevodom ─────────────────────────
// Zobrazuje sa v potvrdení rezervácie, v správe rezervácie a v e-maile.
// IBAN číta z config.ts – kým nie je vyplnený, zobrazí sa len všeobecná poznámka.

import { Landmark } from "lucide-react";
import { useI18n } from "@/i18n";
import { PAYMENT_BANK, PAYMENT_BENEFICIARY, PAYMENT_IBAN } from "@/lib/config";

export default function PaymentInfo({
  total,
  pnr,
}: {
  total: number;
  pnr: string;
}) {
  const { tr, fmtMoney } = useI18n();
  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
      <div className="flex items-center gap-2 font-display text-base font-extrabold text-emerald-800">
        <Landmark className="h-5 w-5" /> {tr.cf.payTitle}
      </div>
      {PAYMENT_IBAN ? (
        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-night-600">{tr.cf.payTo}</dt>
            <dd className="font-semibold">{PAYMENT_BENEFICIARY}</dd>
          </div>
          {PAYMENT_BANK && (
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-night-600">{tr.cf.payBank}</dt>
              <dd className="font-semibold">{PAYMENT_BANK}</dd>
            </div>
          )}
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-night-600">IBAN</dt>
            <dd className="font-mono font-bold tracking-wide">{PAYMENT_IBAN}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-night-600">{tr.cf.payAmt}</dt>
            <dd className="font-display font-extrabold">{fmtMoney(total)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-night-600">{tr.cf.payVs}</dt>
            <dd className="font-mono font-bold tracking-widest">{pnr}</dd>
          </div>
        </dl>
      ) : (
        <p className="mt-3 text-sm font-semibold text-emerald-800">
          {tr.cf.payPending}
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-emerald-800">
        {tr.cf.payNote}
      </p>
    </div>
  );
}
