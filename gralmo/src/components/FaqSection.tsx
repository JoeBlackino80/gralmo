import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/i18n";
import { FAQ } from "@/i18n/faq";

export default function FaqSection() {
  const { lang } = useI18n();
  const f = FAQ[lang];
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-night-50/60 py-20">
      <div className="mx-auto max-w-3xl px-4">
        <div className="text-center">
          <span className="badge bg-night-100 text-night-700">{f.badge}</span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            {f.title}
          </h2>
          <p className="mt-3 text-sm text-night-600">{f.sub}</p>
        </div>

        <div className="mt-10 space-y-3">
          {f.qa.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={i} className="card overflow-hidden">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-start"
                >
                  <span className="font-semibold">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-night-500 transition ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="border-t border-night-100 px-5 py-4 text-sm leading-relaxed text-night-600">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
