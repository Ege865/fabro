"use client";

import { useId, useState } from "react";
import { Plus } from "@/components/ui/icons";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();
  return (
    <div className="border-t border-line">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} data-open={isOpen} className="border-b border-line">
            <h3>
              <button
                type="button"
                id={`${uid}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${uid}-a${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full items-start justify-between gap-6 py-6 text-left"
              >
                <span className="text-[1.0625rem] font-medium leading-snug tracking-[-0.01em] text-ink sm:text-lg">{item.q}</span>
                <span
                  className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-line transition-transform duration-500 group-hover:border-ink ${isOpen ? "rotate-45 border-ink" : ""}`}
                  style={{ transitionTimingFunction: "var(--ease-soft)" }}
                >
                  <Plus size={14} />
                </span>
              </button>
            </h3>
            <div id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-q${i}`} className="acc-body">
              <div>
                <p className="max-w-[60ch] pb-7 pr-12 text-[0.975rem] leading-relaxed text-mute">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
