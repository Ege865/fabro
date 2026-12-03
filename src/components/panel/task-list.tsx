"use client";

import Link from "next/link";
import { useOptimistic, useRef, useTransition } from "react";
import { addTask, removeTask, toggleTask } from "@/app/panel/actions";
import { Check, Plus, Trash } from "@/components/ui/icons";
import { moduleHref, moduleById } from "@/config/modules";
import type { Task } from "@/lib/types";

const dueLabel = (iso: string) => {
  const d = new Date(iso + "T12:00:00");
  const days = Math.round((d.getTime() - Date.now()) / 864e5);
  if (days < 0) return { text: `${-days} gün gecikti`, late: true };
  if (days === 0) return { text: "Bugün", late: false };
  if (days === 1) return { text: "Yarın", late: false };
  return { text: d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }), late: false };
};

export function TaskList({ tasks, limit, showAdd = true }: { tasks: Task[]; limit?: number; showAdd?: boolean }) {
  const [optimistic, apply] = useOptimistic(tasks, (state, patch: { id: string; status?: Task["status"]; remove?: boolean }) =>
    patch.remove ? state.filter((t) => t.id !== patch.id) : state.map((t) => (t.id === patch.id ? { ...t, status: patch.status ?? t.status } : t)),
  );
  const [, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const open = optimistic.filter((t) => t.status === "open");
  const done = optimistic.filter((t) => t.status === "done");
  const shown = limit ? [...open, ...done].slice(0, limit) : [...open, ...done];

  return (
    <div>
      {shown.length === 0 ? (
        <p className="py-6 text-[0.9rem] text-mute">Görev yok. İş ortağın ya da modüller yeni görevler önerdikçe burada görünecek.</p>
      ) : (
        <ul className="divide-y divide-line-soft">
          {shown.map((t) => {
            const isDone = t.status === "done";
            const due = t.dueDate && !isDone ? dueLabel(t.dueDate) : null;
            return (
              <li key={t.id} className="group flex items-start gap-3 py-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  aria-label={isDone ? `${t.title} — tamamlandı olarak işaretli` : `${t.title} — tamamla`}
                  onClick={() =>
                    start(async () => {
                      apply({ id: t.id, status: isDone ? "open" : "done" });
                      await toggleTask(t.id, !isDone);
                    })
                  }
                  className={`mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-[5px] border transition-all duration-300 ${
                    isDone ? "border-ink bg-ink text-paper" : "border-stone-deep hover:border-ink"
                  }`}
                >
                  <Check size={12} className={`transition-transform duration-300 ${isDone ? "scale-100" : "scale-0"}`} />
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`text-[0.9rem] leading-snug transition-colors duration-300 ${isDone ? "text-faint line-through" : "text-ink"}`}>{t.title}</p>
                  {(t.description || t.module || t.source === "ai") && !isDone && (
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[0.75rem] text-mute">
                      {t.source === "ai" && <span className="text-lav">İş ortağından</span>}
                      {t.module && (
                        <Link href={moduleHref(t.module)} className="underline-offset-2 hover:underline">
                          {moduleById[t.module]?.name}
                        </Link>
                      )}
                      {t.description && <span className="line-clamp-1">{t.description}</span>}
                    </p>
                  )}
                </div>
                {due && <span className={`shrink-0 font-mono text-[0.7rem] ${due.late ? "text-warn" : "text-faint"}`}>{due.text}</span>}
                <button
                  type="button"
                  onClick={() =>
                    start(async () => {
                      apply({ id: t.id, remove: true });
                      await removeTask(t.id);
                    })
                  }
                  className="shrink-0 text-faint opacity-0 transition-opacity hover:text-err group-hover:opacity-100 focus-visible:opacity-100"
                  aria-label={`${t.title} görevini sil`}
                >
                  <Trash size={15} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {showAdd && (
        <form
          ref={formRef}
          action={async (fd) => {
            await addTask(fd);
            formRef.current?.reset();
          }}
          className="mt-2 flex items-center gap-2 border-t border-line-soft pt-3"
        >
          <Plus size={16} className="shrink-0 text-faint" />
          <label className="sr-only" htmlFor="new-task">Yeni görev</label>
          <input id="new-task" name="title" placeholder="Görev ekle…" maxLength={200} className="h-9 min-w-0 flex-1 bg-transparent text-[0.9rem] outline-none placeholder:text-faint" />
          <label className="sr-only" htmlFor="new-task-due">Son tarih</label>
          <input id="new-task-due" name="due" type="date" className="h-9 w-[8.5rem] rounded-md bg-transparent px-1 font-mono text-[0.72rem] text-mute outline-none focus:bg-ivory" />
        </form>
      )}
    </div>
  );
}
