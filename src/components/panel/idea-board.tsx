"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Plus } from "@/components/ui/icons";
import { Spinner } from "@/components/ui/field";
import { basisLabel, type Basis } from "@/lib/types";
import type { Idea } from "@/server/ai/schemas";

const lvl = { dusuk: "Düşük", orta: "Orta", yuksek: "Yüksek" } as const;
const tl = (n: number) => `₺${n.toLocaleString("tr-TR")}`;

function Tag({ basis }: { basis: Basis }) {
  return <span className={`basis basis-${basis}`}>{basisLabel[basis]}</span>;
}

function Meter({ value }: { value: keyof typeof lvl }) {
  const n = value === "dusuk" ? 1 : value === "orta" ? 2 : 3;
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex gap-0.5" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-2.5 w-1.5 rounded-[2px] ${i <= n ? "bg-ink" : "bg-line"}`} />
        ))}
      </span>
      <span>{lvl[value]}</span>
    </span>
  );
}

export function IdeaBoard({ ideaSetId, ideas, summary, caveats, activeBusiness }: { ideaSetId: string; ideas: Idea[]; summary: string; caveats: string; activeBusiness: string | null }) {
  const router = useRouter();
  const [picking, setPicking] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);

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

  const rows: { label: string; render: (i: Idea) => React.ReactNode }[] = [
    { label: "Başlangıç maliyeti", render: (i) => <span className="flex flex-wrap items-center gap-2"><span className="tabular-nums">{tl(i.startupCost.min)} – {tl(i.startupCost.max)}</span><Tag basis={i.startupCost.basis} /></span> },
    { label: "İlk gelire kadar", render: (i) => <span className="flex flex-wrap items-center gap-2">{i.timeToFirstRevenue}<Tag basis="tahmin" /></span> },
    { label: "Gelir modeli", render: (i) => i.revenueModel },
    { label: "Rekabet", render: (i) => <Meter value={i.competition} /> },
    { label: "Zorluk", render: (i) => <Meter value={i.difficulty} /> },
    { label: "Risk", render: (i) => <Meter value={i.risk} /> },
  ];

  return (
    <div>
      <p className="max-w-[52rem] text-[1.02rem] leading-relaxed text-ink-2">{summary}</p>
      {activeBusiness && (
        <p className="mt-4 text-[0.85rem] text-mute">
          Aktif işletmen: <span className="text-ink">{activeBusiness}</span>. Yeni bir fikir seçersen ayrı bir çalışma alanı açılır (paket limitine bağlı).
        </p>
      )}

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {ideas.map((idea, i) => (
          <article key={idea.title} className="flex flex-col rounded-[14px] border border-line bg-paper animate-rise" style={{ animationDelay: `${i * 90}ms` }}>
            {/* fixed intro height on desktop so comparison rows line up across cards */}
            <div className="p-6 lg:min-h-[16rem]">
              <p className="font-mono text-[0.7rem] text-faint">
                0{i + 1} · {idea.model}
              </p>
              <h2 className="display mt-3 text-[1.85rem] !leading-[1.05]">{idea.title}</h2>
              <p className="mt-3 text-[0.92rem] leading-relaxed text-ink-2">{idea.oneLiner}</p>
            </div>
            <dl className="border-t border-line-soft px-6 text-[0.85rem]">
              {rows.map((r) => (
                <div key={r.label} className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-line-soft py-3 last:border-b-0 lg:min-h-[3.4rem]">
                  <dt className="text-mute">{r.label}</dt>
                  <dd className="text-ink">{r.render(idea)}</dd>
                </div>
              ))}
            </dl>

            <div data-open={open === i} className="border-t border-line-soft">
              <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between px-6 py-4 text-[0.85rem] text-ink-2 hover:text-ink">
                Ayrıntılar
                <Plus size={15} className={`transition-transform duration-500 ${open === i ? "rotate-45" : ""}`} />
              </button>
              <div className="acc-body">
                <div>
                  <div className="space-y-5 px-6 pb-6 text-[0.875rem] leading-relaxed">
                    <p className="text-ink-2">{idea.description}</p>
                    <div>
                      <p className="eyebrow mb-1.5">Neden sen</p>
                      <p className="text-ink-2">{idea.whyYou}</p>
                    </div>
                    <div>
                      <p className="eyebrow mb-1.5">Hedef müşteri</p>
                      <p className="text-ink-2">{idea.targetCustomers}</p>
                    </div>
                    <div>
                      <p className="eyebrow mb-1.5">Aylık giderler</p>
                      <ul className="space-y-1.5">
                        {idea.expenseItems.map((e) => (
                          <li key={e.item} className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-ink-2">{e.item}</span>
                            <span className="flex items-center gap-2"><span className="tabular-nums">{e.monthly}</span><Tag basis={e.basis} /></span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <List title="Gerekli beceriler" items={idea.requiredSkills} />
                    <List title="Riskler" items={idea.risks} />
                    <List title="İlk yapılacaklar" items={idea.firstSteps} ordered />
                    <List title="Doğrulanacak varsayımlar" items={idea.assumptions} />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-auto p-6 pt-2">
              <button type="button" onClick={() => pick(i)} disabled={picking !== null} className={`btn w-full ${i === 0 ? "btn-ink" : "btn-ghost"}`}>
                {picking === i ? <Spinner /> : null}
                {picking === i ? "Çalışma alanı açılıyor" : "Bu fikirle devam et"}
                {picking !== i && <ArrowRight className="arrow" size={16} />}
              </button>
            </div>
          </article>
        ))}
      </div>

      {error && <p role="alert" className="mt-6 rounded-lg border border-err/25 bg-err-soft px-4 py-3 text-[0.875rem] text-err">{error}</p>}
      <p className="mt-8 max-w-[60rem] border-l-2 border-warn/40 pl-4 text-[0.85rem] leading-relaxed text-mute">{caveats}</p>
    </div>
  );
}

function List({ title, items, ordered }: { title: string; items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <div>
      <p className="eyebrow mb-1.5">{title}</p>
      <Tag className={`space-y-1 pl-4 text-ink-2 ${ordered ? "list-decimal" : "list-disc"} marker:text-faint`}>
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </Tag>
    </div>
  );
}
