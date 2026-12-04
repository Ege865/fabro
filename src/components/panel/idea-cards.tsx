"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "@/components/ui/field";
import { ArrowRight } from "@/components/ui/icons";
import { basisLabel } from "@/lib/types";
import type { Idea } from "@/server/ai/schemas";

const lvl = { dusuk: "Düşük", orta: "Orta", yuksek: "Yüksek" } as const;
const k = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}K` : String(n));

/** Idea cards as drawn in the design: badge, one-liner, three metrics, details. */
export function IdeaCards({ ideaSetId, ideas }: { ideaSetId: string; ideas: { idea: Idea; index: number }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(null);
  const [picking, setPicking] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function pick(index: number) {
    setPicking(index);
    setError(null);
    const res = await fetch("/api/discovery/select", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ideaSetId, index }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Seçim kaydedilemedi.");
      setPicking(null);
      return;
    }
    router.push("/panel");
    router.refresh();
  }

  if (!ideas.length) return <p className="py-8 text-center text-[0.88rem] text-mute">Bu kategoride fikir yok.</p>;

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {ideas.map(({ idea, index }) => {
          const badge = idea.risk === "dusuk" ? "Düşük Risk" : idea.difficulty === "dusuk" ? "Kolay Başlangıç" : `${idea.model}`;
          const isOpen = open === index;
          return (
            <article key={index} className="flex flex-col rounded-[16px] border border-white/90 bg-white/70 p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[1.02rem] font-semibold leading-snug">{idea.title}</h3>
                <span className="shrink-0 rounded-full bg-lav-mist px-2.5 py-0.5 text-[0.68rem] font-medium text-lav-deep">{badge}</span>
              </div>
              <p className="mt-2 text-[0.84rem] leading-relaxed text-ink-2">{idea.oneLiner}</p>
              <dl className="mt-4 grid grid-cols-3 gap-2 rounded-[12px] bg-ivory/70 p-3 text-center">
                <div>
                  <dt className="text-[0.68rem] text-mute">Başlangıç Maliyeti</dt>
                  <dd className="mt-1 text-[0.9rem] font-semibold tabular-nums">₺{k(idea.startupCost.min)}-{k(idea.startupCost.max)}</dd>
                  <dd className="mt-0.5 text-[0.6rem] uppercase tracking-wide text-faint">{basisLabel[idea.startupCost.basis]}</dd>
                </div>
                <div>
                  <dt className="text-[0.68rem] text-mute">Zorluk Seviyesi</dt>
                  <dd className="mt-1 text-[0.9rem] font-semibold">{lvl[idea.difficulty]}</dd>
                </div>
                <div>
                  <dt className="text-[0.68rem] text-mute">Rekabet</dt>
                  <dd className="mt-1 text-[0.9rem] font-semibold">{lvl[idea.competition]}</dd>
                </div>
              </dl>

              <div data-open={isOpen}>
                <div className="acc-body">
                  <div>
                    <div className="space-y-3 pt-4 text-[0.82rem] leading-relaxed text-ink-2">
                      <p>{idea.description}</p>
                      <p><span className="font-medium text-ink">Neden sen: </span>{idea.whyYou}</p>
                      <p><span className="font-medium text-ink">Gelir modeli: </span>{idea.revenueModel}</p>
                      <p><span className="font-medium text-ink">İlk gelire kadar: </span>{idea.timeToFirstRevenue} (tahmin)</p>
                      <div>
                        <p className="font-medium text-ink">İlk yapılacaklar</p>
                        <ol className="mt-1 list-decimal space-y-1 pl-5">{idea.firstSteps.map((s) => <li key={s}>{s}</li>)}</ol>
                      </div>
                      <div>
                        <p className="font-medium text-ink">Riskler</p>
                        <ul className="mt-1 list-disc space-y-1 pl-5">{idea.risks.map((s) => <li key={s}>{s}</li>)}</ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
                <button type="button" onClick={() => setOpen(isOpen ? null : index)} aria-expanded={isOpen} className="btn btn-glass btn-sm">
                  {isOpen ? "Daha Az" : "Detayları Gör"} <ArrowRight size={14} className={`transition-transform ${isOpen ? "-rotate-90" : ""}`} />
                </button>
                <button type="button" onClick={() => pick(index)} disabled={picking !== null} className="btn btn-plum btn-sm">
                  {picking === index && <Spinner />} Bu fikirle devam et
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-err-soft px-4 py-3 text-[0.85rem] text-err">{error}</p>}
    </div>
  );
}
