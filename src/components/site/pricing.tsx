"use client";

import Link from "next/link";
import { useState } from "react";
import { ANNUAL_DISCOUNT, annualMonthly, purchasablePlans } from "@/config/plans";
import { formatNumber } from "@/lib/format";
import { ArrowRight, Check } from "@/components/ui/icons";

export function BillingToggle({ annual, onChange }: { annual: boolean; onChange: (v: boolean) => void }) {
  return (
    <div role="radiogroup" aria-label="Faturalama dönemi" className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/60 p-1 text-[0.8rem] backdrop-blur">
      {[
        { v: false, label: "Aylık" },
        { v: true, label: "Yıllık" },
      ].map((o) => (
        <button
          key={o.label}
          type="button"
          role="radio"
          aria-checked={annual === o.v}
          onClick={() => onChange(o.v)}
          className={`h-8 rounded-full px-4 font-medium transition-colors duration-300 ${annual === o.v ? "bg-white text-ink shadow-sm" : "text-mute hover:text-ink"}`}
        >
          {o.label}
        </button>
      ))}
      <span className="rounded-full bg-lav-soft px-2.5 py-1 text-[0.72rem] font-medium text-lav-deep">%{ANNUAL_DISCOUNT * 100} indirim</span>
    </div>
  );
}

/** Three plan cards; the featured one gets the plum border, badge and filled button. */
export function PlanCards({ annual }: { annual: boolean }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {purchasablePlans.map((p, i) => {
        const price = annual ? annualMonthly(p) : p.monthlyPrice;
        const featured = !!p.featured;
        const cta = i === 0 ? "Başla" : featured ? "Şimdi Başla" : "İletişime Geç";
        const href = i === purchasablePlans.length - 1 ? "/hakkimizda#iletisim" : `/kayit?paket=${p.id}`;
        return (
          <div
            key={p.id}
            data-reveal
            style={{ ["--d" as string]: i }}
            className={`relative flex flex-col rounded-[18px] p-6 transition-transform duration-500 hover:-translate-y-1 ${
              featured ? "border-[1.5px] border-lav/70 bg-white/80 shadow-[0_24px_50px_-30px_rgba(74,44,114,0.55)]" : "border border-white/80 bg-white/55"
            } backdrop-blur`}
          >
            {featured && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-lav-deep px-3 py-1 text-[0.7rem] font-medium text-white">En Popüler</span>
            )}
            <h3 className="text-[1.15rem] font-semibold tracking-[-0.01em]">{p.name}</h3>
            <p className="mt-0.5 text-[0.8rem] text-mute">{p.tagline}</p>
            <p className="mt-5 flex items-end gap-1.5">
              <span className="text-[2.35rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">₺{formatNumber(price)}</span>
              <span className="pb-1 text-[0.8rem] text-mute">/ay</span>
            </p>
            <p className="mt-1 h-4 text-[0.7rem] text-faint">{annual ? `Yılda ₺${formatNumber(price * 12)} faturalanır` : ""}</p>
            <ul className="mt-4 space-y-2.5 text-[0.85rem]">
              {p.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2.5 text-ink-2">
                  <Check size={15} className="shrink-0 text-ink" />
                  {h}
                </li>
              ))}
              <li className="flex items-center gap-2.5 text-mute">
                <Check size={15} className="shrink-0 text-faint" />
                Aylık {formatNumber(p.credits)} AI kredisi
              </li>
            </ul>
            <Link href={href} className={`btn mt-7 w-full ${featured ? "btn-plum" : "btn-ghost bg-white/60"}`}>
              {cta} <ArrowRight className="arrow" size={16} />
            </Link>
          </div>
        );
      })}
    </div>
  );
}

/** Stand-alone pricing block (used on /paketler). */
export function Pricing() {
  const [annual, setAnnual] = useState(false);
  return (
    <div>
      <div className="mb-10 flex justify-center">
        <BillingToggle annual={annual} onChange={setAnnual} />
      </div>
      <PlanCards annual={annual} />
    </div>
  );
}
