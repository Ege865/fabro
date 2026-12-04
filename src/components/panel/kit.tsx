import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "@/components/ui/icons";

/* Design-kit primitives for the panel, matching the reference screens. */

export function Card({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`rounded-[18px] border border-white/80 bg-white/55 shadow-[0_1px_2px_rgba(60,30,40,0.03),0_20px_44px_-30px_rgba(60,30,40,0.22)] backdrop-blur ${className}`}>
      {children}
    </section>
  );
}

export function CardHead({ title, sub, href, linkLabel = "Detayları Gör" }: { title: ReactNode; sub?: ReactNode; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="font-display text-[1.3rem] leading-tight">{title}</h2>
        {sub && <p className="mt-1 text-[0.82rem] text-mute">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 pt-1 text-[0.75rem] font-medium text-lav-deep hover:underline">
          {linkLabel} <ArrowRight size={13} />
        </Link>
      )}
    </div>
  );
}

/** Line sparkline. Flat dashed line when there is no data, never invented points. */
export function Sparkline({ values, className = "h-10 w-24" }: { values: number[]; className?: string }) {
  const has = values.some((v) => v > 0);
  if (!has) {
    return (
      <svg viewBox="0 0 96 40" className={className} aria-hidden>
        <path d="M2 30 H94" stroke="#cdbfb6" strokeWidth="1.5" strokeDasharray="3 4" fill="none" />
      </svg>
    );
  }
  const max = Math.max(...values);
  const pts = values.map((v, i) => [2 + (i * 92) / Math.max(values.length - 1, 1), 36 - (v / max) * 30]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 96 40" className={className} aria-hidden>
      <path d={d} fill="none" stroke="#5a3a8c" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Delta({ value }: { value: number | null }) {
  if (value == null) return <span className="text-[0.75rem] text-faint">Veri yok</span>;
  const up = value >= 0;
  return (
    <span className={`text-[0.78rem] font-medium ${up ? "text-ok" : "text-err"}`}>
      {up ? "↑" : "↓"} %{Math.abs(value).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}
    </span>
  );
}

export function StatCard({ icon, label, value, delta, foot, series, href }: { icon: ReactNode; label: string; value: string; delta?: number | null; foot?: ReactNode; series: number[]; href?: string }) {
  const inner = (
    <>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lav-mist text-lav-deep">{icon}</span>
        <div className="min-w-0">
          <p className="text-[0.82rem] text-ink-2">{label}</p>
          <p className="mt-1 font-display text-[1.75rem] leading-none tabular-nums">{value}</p>
        </div>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        {foot ?? <Delta value={delta ?? null} />}
        <Sparkline values={series} />
      </div>
    </>
  );
  return (
    <Card className="p-5 transition-transform duration-300 hover:-translate-y-0.5">
      {href ? <Link href={href} className="block">{inner}</Link> : inner}
    </Card>
  );
}

export function Ring({ value, label, size = 136 }: { value: number; label: string; size?: number }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="#ece3ee" strokeWidth="6" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="#4a2c72" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} className="transition-[stroke-dasharray] duration-1000" />
      </svg>
      <div className="text-center">
        <p className="font-display text-[2rem] leading-none tabular-nums">%{Math.round(value)}</p>
        <p className="mt-1 text-[0.75rem] text-ink-2">{label}</p>
      </div>
    </div>
  );
}

export function Pill({ children, tone = "lav" }: { children: ReactNode; tone?: "lav" | "ok" | "warn" | "mute" }) {
  const t = { lav: "bg-lav-mist text-lav-deep", ok: "bg-ok-soft text-ok", warn: "bg-warn-soft text-warn", mute: "bg-ivory text-mute" }[tone];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.7rem] font-medium ${t}`}>{children}</span>;
}

/** Big module header from the reference: copy and CTA on the left, a visual on the right. */
export function ModuleHero({ title, sub, action, visual }: { title: ReactNode; sub: ReactNode; action?: ReactNode; visual: ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-[22px] border border-white/70 bg-gradient-to-br from-[#f7f1ee] via-[#f2eaec] to-[#ebe1e8]">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[52%] sm:w-[46%]" aria-hidden>
        {visual}
      </div>
      <div className="relative max-w-[34rem] px-6 py-9 sm:px-10 sm:py-12">
        <h1 className="display text-[clamp(1.9rem,3.4vw,2.7rem)] !leading-[1.08]">{title}</h1>
        <p className="mt-3 max-w-[30ch] text-[0.92rem] leading-relaxed text-ink-2">{sub}</p>
        {action && <div className="mt-7">{action}</div>}
      </div>
    </section>
  );
}

export function EmptyNote({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-[14px] border border-dashed border-line px-5 py-8 text-center">
      <p className="mx-auto max-w-[46ch] text-[0.9rem] leading-relaxed text-mute">{children}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
