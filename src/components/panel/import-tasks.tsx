"use client";

import { useState, useTransition } from "react";
import { importTasks } from "@/app/panel/ops-actions";
import { Check, ListCheck } from "@/components/ui/icons";

function Bar({ text, label, items }: { text: string; label: string; items: { title: string; description?: string; inDays?: number }[] }) {
  const [done, setDone] = useState<number | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-lav-soft bg-lav-mist px-5 py-4">
      <p className="flex items-center gap-2.5 text-[0.86rem] text-ink-2">
        <ListCheck size={17} className="text-lav-deep" /> {text}
      </p>
      {done != null ? (
        <span className="flex items-center gap-1.5 text-[0.82rem] text-ok"><Check size={14} /> {done} görev eklendi</span>
      ) : (
        <button
          type="button"
          disabled={pending || !items.length}
          onClick={() => start(async () => setDone((await importTasks(items))?.count ?? 0))}
          className="btn btn-plum btn-sm"
        >
          {label}
        </button>
      )}
    </div>
  );
}

/** Launch phases → dated tasks, spread across each phase. */
export function PlanToTasks({ phases }: { phases: { phase: string; timeframe: string; goals: string[] }[] }) {
  const items = phases.flatMap((p, pi) => p.goals.map((g, gi) => ({ title: g, description: `${p.phase} · ${p.timeframe}`, inDays: pi * 30 + 3 + gi * 4 })));
  return <Bar text={`İlk 90 günün ${items.length} adımını tarihleriyle görev listene ekle.`} label="Yol haritasını görevlere ekle" items={items} />;
}

/** Content calendar → one task per post, two weeks from today. */
export function CalendarToTasks({ items }: { items: { day: string; channel: string; topic: string; caption: string }[] }) {
  const tasks = items.map((c, i) => ({ title: `${c.channel}: ${c.topic}`, description: `${c.day}\n${c.caption}`, inDays: Math.round((i * 14) / Math.max(items.length, 1)) + 1 }));
  return <Bar text={`İçerik takviminin ${tasks.length} paylaşımını görev olarak planla.`} label="Takvimi görevlere ekle" items={tasks} />;
}
