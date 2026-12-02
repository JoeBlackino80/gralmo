import { Globe2, Instagram, Mail, Plane } from "lucide-react";
import { useI18n } from "@/i18n";
import { LEGAL } from "@/i18n/legal";
import VerifyBlock from "@/components/VerifyBlock";

interface Props {
  onPrivacy: () => void;
  onTerms: () => void;
}

export default function Footer({ onPrivacy, onTerms }: Props) {
  const { tr, lang } = useI18n();
  const L = LEGAL[lang];
  const legalLink =
    "cursor-pointer text-sm transition hover:text-white";

  return (
    <footer className="bg-night-950 text-night-200">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-night-600">
              <Plane className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-extrabold uppercase tracking-wide">
              GRALMO<span className="ms-1 text-sm font-semibold normal-case tracking-normal text-night-300">air</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-night-300">
            {tr.footer.tag}
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-night-400">
            <Globe2 className="h-3.5 w-3.5" /> gralmo.com
          </p>
          <a
            href="https://instagram.com/gralmoair"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <Instagram className="h-4 w-4" /> @gralmoair
          </a>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
            {tr.footer.bookings}
          </h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li>{tr.footer.b1}</li>
            <li>{tr.footer.b2}</li>
            <li>{tr.footer.b3}</li>
            <li>{tr.footer.b4}</li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
            {tr.footer.company}
          </h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li>{tr.footer.c1}</li>
            <li>{tr.footer.c2}</li>
            <li>{tr.footer.c3}</li>
            <li>{tr.footer.c4}</li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
            {tr.footer.contact}
          </h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <Globe2 className="mt-0.5 h-4 w-4 shrink-0" /> {tr.footer.operator}
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4" /> bookings@gralmo.com
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4" /> partners@gralmo.com
            </li>
            <li className="flex items-center gap-2">
              <Globe2 className="h-4 w-4" /> {tr.footer.addr}
            </li>
          </ul>
        </div>
      </div>

      <VerifyBlock />

      <div className="border-t border-white/10 py-5 text-center text-xs text-night-400">
        <div className="mb-2 flex items-center justify-center gap-5">
          <button onClick={onPrivacy} className={legalLink}>
            {L.privacyTab}
          </button>
          <span className="text-night-600">·</span>
          <button onClick={onTerms} className={legalLink}>
            {L.termsTab}
          </button>
        </div>
        {tr.footer.rights.replace("{y}", String(new Date().getFullYear()))}
      </div>
    </footer>
  );
}
