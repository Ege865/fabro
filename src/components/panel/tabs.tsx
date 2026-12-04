"use client";

import { useId, useState, type ReactNode } from "react";

/** Underlined tab row from the reference screens. Panels are rendered on the server. */
export function Tabs({ tabs, initial = 0 }: { tabs: { label: string; content: ReactNode }[]; initial?: number }) {
  const [active, setActive] = useState(initial);
  const id = useId();
  return (
    <div>
      <div role="tablist" className="scroll-thin flex gap-1 overflow-x-auto border-b border-line-soft">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            id={`${id}-t${i}`}
            role="tab"
            type="button"
            aria-selected={active === i}
            aria-controls={`${id}-p${i}`}
            onClick={() => setActive(i)}
            className={`relative shrink-0 px-4 py-3.5 text-[0.88rem] transition-colors ${active === i ? "font-medium text-ink" : "text-mute hover:text-ink"}`}
          >
            {t.label}
            <span className={`absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-ink transition-opacity ${active === i ? "opacity-100" : "opacity-0"}`} />
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} id={`${id}-p${i}`} role="tabpanel" aria-labelledby={`${id}-t${i}`} hidden={active !== i} className="pt-6">
          {t.content}
        </div>
      ))}
    </div>
  );
}
