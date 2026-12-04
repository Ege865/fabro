"use client";

import { useOptimistic, useState, useTransition } from "react";
import { checklistToTask, toggleChecklist } from "@/app/panel/ops-actions";
import { ArrowUpRight, Check, Plus } from "@/components/ui/icons";
import type { SetupStep } from "@/config/setup";

export function SetupList({ groups, done }: { groups: { title: string; steps: (SetupStep & { optional?: string })[] }[]; done: string[] }) {
  const [state, apply] = useOptimistic(new Set(done), (s, p: { key: string; on: boolean }) => {
    const n = new Set(s);
    if (p.on) n.add(p.key);
    else n.delete(p.key);
    return n;
  });
  const [, start] = useTransition();
  const [added, setAdded] = useState<string[]>([]);
  const total = groups.reduce((a, g) => a + g.steps.length, 0);
  const count = groups.reduce((a, g) => a + g.steps.filter((s) => state.has(s.key)).length, 0);

  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-lav-mist">
          <div className="h-full rounded-full bg-lav-deep transition-[width] duration-700" style={{ width: `${(count / Math.max(total, 1)) * 100}%` }} />
        </div>
        <span className="font-mono text-[0.78rem] text-mute">{count}/{total}</span>
      </div>
      <div className="mt-6 space-y-7">
        {groups.map((g) => (
          <section key={g.title}>
            <h2 className="mb-3 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-mute">{g.title}</h2>
            <ul className="space-y-2.5">
              {g.steps.map((s) => {
                const on = state.has(s.key);
                return (
                  <li key={s.key} className={`rounded-[16px] border p-4 transition-colors ${on ? "border-ok/20 bg-ok-soft/40" : "border-white/90 bg-white/65"}`}>
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        aria-label={s.title}
                        onClick={() => start(async () => { apply({ key: s.key, on: !on }); await toggleChecklist(s.key, !on); })}
                        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border ${on ? "border-ok bg-ok text-white" : "border-stone-deep hover:border-ink"}`}
                      >
                        {on && <Check size={12} />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className={`text-[0.92rem] font-semibold ${on ? "text-mute line-through" : ""}`}>
                          {s.title}
                          {s.optional && <span className="ml-2 text-[0.72rem] font-normal text-faint">({s.optional})</span>}
                        </p>
                        {!on && <p className="mt-1 text-[0.82rem] leading-relaxed text-ink-2">{s.detail}</p>}
                        {!on && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {s.link && (
                              <a href={s.link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1 text-[0.74rem] hover:border-ink">
                                {s.link.label} <ArrowUpRight size={12} />
                              </a>
                            )}
                            <button
                              type="button"
                              disabled={added.includes(s.key)}
                              onClick={() => start(async () => { await checklistToTask(s.title, `${s.detail}${s.link ? `\n${s.link.href}` : ""}`); setAdded((a) => [...a, s.key]); })}
                              className="inline-flex items-center gap-1 rounded-full border border-lav-soft bg-lav-mist px-3 py-1 text-[0.74rem] text-lav-deep disabled:opacity-60"
                            >
                              {added.includes(s.key) ? <><Check size={12} /> Görevlere eklendi</> : <><Plus size={12} /> Görev olarak ekle</>}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
