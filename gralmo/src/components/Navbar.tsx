import { useState } from "react";
import { Check, Globe, Menu, Plane, X } from "lucide-react";
import { LANGS, useI18n, type Lang } from "@/i18n";
import { CO } from "@/i18n/co-staging";

interface Props {
  onHome: () => void;
  onManage: () => void;
  onBook: () => void;
  onCompany: () => void;
  onStatus: () => void;
}

export default function Navbar({
  onHome,
  onManage,
  onBook,
  onCompany,
  onStatus,
}: Props) {
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { tr, lang, setLang } = useI18n();

  const link =
    "text-sm font-semibold text-night-100 hover:text-white transition cursor-pointer";

  const langMeta = LANGS.find((l) => l.code === lang)!;

  const pickLang = (l: Lang) => {
    setLang(l);
    setLangOpen(false);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-night-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <button
          onClick={onHome}
          className="flex items-center gap-2 text-white cursor-pointer"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-night-600">
            <Plane className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold uppercase tracking-wide">
            GRALMO<span className="ms-1 text-sm font-semibold normal-case tracking-normal text-night-300">air</span>
          </span>
        </button>

        <nav className="hidden items-center gap-6 lg:flex">
          <button className={link} onClick={onHome}>
            {tr.nav.home}
          </button>
          <button className={link} onClick={onManage}>
            {tr.nav.manage}
          </button>
          <button className={link} onClick={onStatus}>
            {tr.x.stNav}
          </button>
          <button className={link} onClick={onCompany}>
            {CO[lang].navCompany}
          </button>

          {/* Language switcher */}
          <div className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <Globe className="h-4 w-4" />
              {langMeta.label}
            </button>
            {langOpen && (
              <div className="absolute end-0 top-12 z-50 w-44 overflow-hidden rounded-xl border border-night-100 bg-white py-1 shadow-lg">
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => pickLang(l.code)}
                    className="flex w-full items-center justify-between px-4 py-2 text-sm font-semibold text-night-800 hover:bg-night-50"
                  >
                    {l.label}
                    {l.code === lang && (
                      <Check className="h-4 w-4 text-night-600" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button className="btn-primary !py-2" onClick={onBook}>
            {tr.nav.book}
          </button>
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-1 rounded-xl border border-white/20 px-2.5 py-2 text-white"
            aria-label="Language"
          >
            <Globe className="h-4 w-4" />
          </button>
          <button
            className="text-white"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {langOpen && (
        <div className="border-t border-white/10 bg-night-950 px-4 py-3 lg:hidden">
          <div className="flex flex-wrap gap-2">
            {LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => pickLang(l.code)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                  l.code === lang
                    ? "bg-night-600 text-white"
                    : "bg-white/10 text-night-100"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {open && (
        <div className="border-t border-white/10 bg-night-950 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            <button
              className={`${link} text-start`}
              onClick={() => {
                setOpen(false);
                onHome();
              }}
            >
              {tr.nav.home}
            </button>
            <button
              className={`${link} text-start`}
              onClick={() => {
                setOpen(false);
                onManage();
              }}
            >
              {tr.nav.manage}
            </button>
            <button
              className={`${link} text-start`}
              onClick={() => {
                setOpen(false);
                onStatus();
              }}
            >
              {tr.x.stNav}
            </button>
            <button
              className={`${link} text-start`}
              onClick={() => {
                setOpen(false);
                onCompany();
              }}
            >
              {CO[lang].navCompany}
            </button>
            <button
              className="btn-primary"
              onClick={() => {
                setOpen(false);
                onBook();
              }}
            >
              {tr.nav.book}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
