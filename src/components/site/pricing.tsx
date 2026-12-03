"use client";

import Link from "next/link";
import { useState } from "react";
import { annualMonthly, purchasablePlans } from "@/config/plans";
import { formatNumber } from "@/lib/format";
import { ArrowRight, Check } from "@/components/ui/icons";

/**
 * Plans laid out as one ruled sheet with three columns, not three floating
 * cards. The featured plan is an ink column that breaks the rhythm once.
 */
export function Pricing({ compact = false }: { compact?: boolean }) {
  const [annual, setAnnual] = useState(false);

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div role="radiogroup" aria-label="Faturalama dönemi" className="relative inline-flex rounded-full border border-line bg-paper p-1 text-sm">
          <span
            aria-hidden
            className="absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-ink transition-transform duration-500"
            style={{ transform: annual ? "translateX(100%)" : "translateX(0)", transitionTimingFunction: "var(--ease-soft)", left: 4 }}
          />
          {[
            { v: false, label: "Aylık" },
            { v: true, label: "Yıllık" },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={annual === o.v}
              onClick={() => setAnnual(o.v)}
              className={`relative z-10 h-9 w-24 rounded-full font-medium transition-colors duration-300 ${annual === o.v ? "text-paper" : "text-ink-2"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <p className="text-right text-[0.8rem] text-mute">
          Yıllıkta <span className="text-ink">2 ay bizden</span>
        </p>
      </div>

      <div className="grid overflow-hidden rounded-[14px] border border-line md:grid-cols-3">
        {purchasablePlans.map((p, i) => {
          const price = annual ? annualMonthly(p) : p.monthlyPrice;
          const dark = p.featured;
          return (
            <div
              key={p.id}
              data-reveal
              style={{ ["--d" as string]: i }}
              className={`relative flex flex-col p-7 sm:p-8 ${dark ? "bg-ink text-paper" : "bg-paper"} ${i > 0 && !dark ? "border-t border-line md:border-l md:border-t-0" : ""}`}
            >
              <div className="flex items-baseline justify-between">
                <h3 className="display text-[1.9rem]">{p.name}</h3>
                {p.featured && <span className="eyebrow !text-lav-soft">Önerimiz</span>}
              </div>
              <p className={`mt-2 min-h-[2.75rem] text-[0.925rem] leading-snug ${dark ? "text-paper/65" : "text-mute"}`}>{p.tagline}</p>

              <div className="mt-6 flex items-end gap-1.5">
                <span className="font-display text-[3.1rem] font-medium leading-none tracking-[-0.03em] tabular-nums">
                  ₺{formatNumber(price)}
                </span>
                <span className={`pb-1.5 text-sm ${dark ? "text-paper/55" : "text-mute"}`}>/ay</span>
              </div>
              <p className={`mt-1.5 h-5 text-[0.78rem] ${dark ? "text-paper/45" : "text-faint"}`}>
                {annual ? `Yılda ₺${formatNumber(price * 12)} olarak faturalanır` : "Aylık faturalanır, istediğin zaman iptal"}
              </p>

              {!compact && (
                <ul className={`mt-7 space-y-3 border-t pt-6 text-[0.925rem] ${dark ? "border-paper/15" : "border-line"}`}>
                  {p.highlights.map((h) => (
                    <li key={h} className="flex gap-3">
                      <Check size={16} className={`mt-0.5 shrink-0 ${dark ? "text-lav-soft" : "text-lav"}`} />
                      <span className={dark ? "text-paper/85" : "text-ink-2"}>{h}</span>
                    </li>
                  ))}
                </ul>
              )}

              <Link
                href={`/kayit?paket=${p.id}`}
                className={`btn mt-8 w-full ${compact ? "" : "md:mt-auto"} ${dark ? "btn-lav" : "btn-ghost"}`}
              >
                {p.name} ile başla <ArrowRight className="arrow" size={16} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
