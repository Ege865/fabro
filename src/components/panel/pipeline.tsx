"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import { addLeadAction, moveLead, removeLead, saveLeadNote, winLead } from "@/app/panel/ops-actions";
import { ArrowLeft, ArrowRight, Check, Close, Plus, Trash } from "@/components/ui/icons";
import type { Lead, LeadStage } from "@/server/ops";

const columns: { key: LeadStage; label: string }[] = [
  { key: "kesif", label: "Keşfet" },
  { key: "iletisim", label: "İletişim" },
  { key: "teklif", label: "Teklif" },
  { key: "kazanildi", label: "Satış" },
];
const order: LeadStage[] = ["kesif", "iletisim", "teklif", "kazanildi"];
const tl = (n: number) => `₺${n.toLocaleString("tr-TR")}`;

/** Sales pipeline: real leads, moved stage by stage; a won deal books the income. */
export function Pipeline({ leads }: { leads: Lead[] }) {
  const [items, setItems] = useOptimistic(leads, (state, p: { id: string; stage?: LeadStage; remove?: boolean }) =>
    p.remove ? state.filter((l) => l.id !== p.id) : state.map((l) => (l.id === p.id ? { ...l, stage: p.stage ?? l.stage } : l)),
  );
  const [, start] = useTransition();
  const [adding, setAdding] = useState(false);
  const [winning, setWinning] = useState<string | null>(null);
  const [openNote, setOpenNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const lost = items.filter((l) => l.stage === "kaybedildi");
  const pipelineValue = items.filter((l) => l.stage !== "kazanildi" && l.stage !== "kaybedildi").reduce((a, l) => a + (l.value ?? 0), 0);
  const won = items.filter((l) => l.stage === "kazanildi").reduce((a, l) => a + (l.value ?? 0), 0);

  const move = (l: Lead, dir: 1 | -1) => {
    const i = order.indexOf(l.stage);
    const next = order[i + dir];
    if (!next || next === "kazanildi") return;
    start(async () => {
      setItems({ id: l.id, stage: next });
      await moveLead(l.id, next);
    });
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-[1.35rem]">Satış Hattı</p>
          <p className="text-[0.8rem] text-mute">
            {items.length ? `Açık fırsatlar ${tl(pipelineValue)} · Kazanılan ${tl(won)}` : "İlk müşteri adayını ekleyerek başla."}
          </p>
        </div>
        <button type="button" onClick={() => setAdding((v) => !v)} className="btn btn-plum btn-sm">
          {adding ? <Close size={14} /> : <Plus size={14} />} {adding ? "Vazgeç" : "Aday Ekle"}
        </button>
      </div>

      {adding && (
        <form
          ref={formRef}
          action={async (fd) => {
            await addLeadAction(fd);
            formRef.current?.reset();
            setAdding(false);
          }}
          className="mt-4 grid gap-2 rounded-[14px] border border-white bg-white/70 p-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input name="name" required maxLength={120} placeholder="Ad soyad *" className="field !h-10 text-[0.85rem]" aria-label="Ad soyad" />
          <input name="company" maxLength={120} placeholder="Firma" className="field !h-10 text-[0.85rem]" aria-label="Firma" />
          <input name="contact" maxLength={160} placeholder="E-posta / telefon" className="field !h-10 text-[0.85rem]" aria-label="İletişim" />
          <input name="value" inputMode="decimal" placeholder="Tahmini tutar (₺)" className="field !h-10 text-[0.85rem]" aria-label="Tahmini tutar" />
          <button type="submit" className="btn btn-ink btn-sm !h-10">Ekle</button>
        </form>
      )}

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((c) => {
          const col = items.filter((l) => l.stage === c.key);
          return (
            <section key={c.key} className="min-h-[9rem] rounded-[16px] bg-ivory/70 p-3" aria-label={c.label}>
              <p className="flex items-center justify-between px-1 pb-2 text-[0.8rem] font-semibold">
                {c.label} <span className="font-mono text-[0.7rem] text-faint">{col.length}</span>
              </p>
              <ul className="space-y-2">
                {col.map((l) => (
                  <li key={l.id} className="rounded-[12px] border border-white bg-white/85 p-3 text-[0.82rem] shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{l.name}</p>
                        {l.company && <p className="truncate text-[0.72rem] text-mute">{l.company}</p>}
                      </div>
                      {l.value != null && <span className="shrink-0 font-mono text-[0.72rem] tabular-nums">{tl(l.value)}</span>}
                    </div>
                    {l.contact && <p className="mt-1 truncate text-[0.72rem] text-ink-2">{l.contact}</p>}
                    {l.source === "site" && <span className="mt-1.5 inline-block rounded-full bg-lav-mist px-2 py-0.5 text-[0.62rem] text-lav-deep">Web formu</span>}

                    {openNote === l.id ? (
                      <form
                        action={(fd) => start(async () => { await saveLeadNote(l.id, String(fd.get("note") ?? "")); setOpenNote(null); })}
                        className="mt-2"
                      >
                        <textarea name="note" defaultValue={l.note} rows={3} className="field !py-2 text-[0.78rem]" aria-label="Not" />
                        <button type="submit" className="btn btn-ink btn-sm mt-1.5 !h-8 !text-[0.72rem]">Kaydet</button>
                      </form>
                    ) : (
                      l.note && <p className="mt-1.5 line-clamp-2 text-[0.72rem] text-mute">{l.note}</p>
                    )}

                    {winning === l.id ? (
                      <form
                        className="mt-2 flex gap-1.5"
                        action={(fd) =>
                          start(async () => {
                            const r = await winLead(l.id, String(fd.get("amount") ?? ""));
                            if (r?.error) setError(r.error);
                            else setWinning(null);
                          })
                        }
                      >
                        <input name="amount" defaultValue={l.value ?? ""} inputMode="decimal" placeholder="Tutar ₺" autoFocus className="field !h-8 !px-2 text-[0.78rem]" aria-label="Satış tutarı" />
                        <button type="submit" className="btn btn-plum btn-sm !h-8 !px-3" aria-label="Satışı kaydet"><Check size={13} /></button>
                      </form>
                    ) : (
                      c.key !== "kazanildi" && (
                        <div className="mt-2.5 flex items-center gap-1">
                          <button type="button" onClick={() => move(l, -1)} disabled={c.key === "kesif"} className="grid size-7 place-items-center rounded-lg text-mute hover:bg-ivory disabled:opacity-30" aria-label="Önceki aşama"><ArrowLeft size={13} /></button>
                          {c.key !== "teklif" && (
                            <button type="button" onClick={() => move(l, 1)} className="grid size-7 place-items-center rounded-lg text-mute hover:bg-ivory" aria-label="Sonraki aşama"><ArrowRight size={13} /></button>
                          )}
                          {c.key === "teklif" && (
                            <button type="button" onClick={() => setWinning(l.id)} className="rounded-lg bg-ok-soft px-2 py-1 text-[0.7rem] font-medium text-ok">Kazanıldı</button>
                          )}
                          <button type="button" onClick={() => setOpenNote(openNote === l.id ? null : l.id)} className="rounded-lg px-2 py-1 text-[0.7rem] text-mute hover:bg-ivory">Not</button>
                          <button type="button" onClick={() => start(async () => { setItems({ id: l.id, stage: "kaybedildi" }); await moveLead(l.id, "kaybedildi"); })} className="rounded-lg px-2 py-1 text-[0.7rem] text-mute hover:bg-ivory">Kaybedildi</button>
                          <button type="button" onClick={() => start(async () => { setItems({ id: l.id, remove: true }); await removeLead(l.id); })} className="ml-auto grid size-7 place-items-center rounded-lg text-faint hover:text-err" aria-label="Adayı sil"><Trash size={13} /></button>
                        </div>
                      )
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {error && <p role="alert" className="mt-3 text-[0.8rem] text-err">{error}</p>}
      {lost.length > 0 && <p className="mt-3 text-[0.75rem] text-faint">{lost.length} aday kaybedildi olarak işaretli.</p>}
      <p className="mt-3 text-[0.72rem] text-faint">“Kazanıldı” dediğin satış, müşteri adıyla gelir kaydı olarak Finans&apos;a eklenir.</p>
    </div>
  );
}
