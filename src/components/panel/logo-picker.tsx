"use client";

import { useState, useTransition } from "react";
import { chooseLogo } from "@/app/panel/actions";
import { ArrowRight, Check } from "@/components/ui/icons";

/** Logo concept tiles from the design. The choice is saved to the business memory. */
export function LogoPicker({ name, concepts, palette }: { name: string; concepts: { title: string; description: string }[]; palette: string[] }) {
  const [sel, setSel] = useState(0);
  const [saved, setSaved] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const c1 = palette[0] ?? "#4a2c72";
  const c2 = palette[1] ?? "#6c4fa0";
  const initial = name.trim()[0]?.toLocaleUpperCase("tr-TR") ?? "F";

  const tile = (i: number) => {
    switch (i % 4) {
      case 0:
        return (
          <svg viewBox="0 0 24 24" className="size-9" aria-hidden>
            <path d="M12 2c.5 5 4.5 9 10 10-5.5 1-9.5 5-10 10-.5-5-4.5-9-10-10 5.5-1 9.5-5 10-10Z" fill={c1} />
          </svg>
        );
      case 1:
        return <span className="font-display text-[1.4rem]" style={{ color: c1 }}>{name}</span>;
      case 2:
        return (
          <svg viewBox="0 0 24 24" className="size-9" aria-hidden>
            <circle cx="12" cy="12" r="9" fill={c2} />
            <path d="M12 6v12M6 12h12" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        );
      default:
        return <span className="font-sans text-[2rem] font-black tracking-tighter" style={{ color: c1 }}>{initial}</span>;
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-baseline justify-between">
        <div>
          <p className="font-display text-[1.25rem]">Logo Önerileri</p>
          <p className="text-[0.8rem] text-mute">Favorini seç veya özelleştir.</p>
        </div>
      </div>
      <div role="radiogroup" aria-label="Logo konseptleri" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {concepts.map((c, i) => (
          <button
            key={c.title}
            type="button"
            role="radio"
            aria-checked={sel === i}
            onClick={() => setSel(i)}
            className={`relative grid aspect-[5/4] place-items-center rounded-[14px] border bg-white/70 transition-all ${sel === i ? "border-lav-deep shadow-[0_0_0_3px_rgba(108,79,160,0.15)]" : "border-white hover:border-lav/40"}`}
          >
            {sel === i && <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-lav-deep text-white"><Check size={11} /></span>}
            {tile(i)}
          </button>
        ))}
      </div>
      {concepts[sel] && (
        <div className="mt-4 rounded-[14px] border border-white/90 bg-white/65 p-4">
          <p className="text-[0.88rem] font-semibold">{concepts[sel].title}</p>
          <p className="mt-1 text-[0.82rem] leading-relaxed text-ink-2">{concepts[sel].description}</p>
          <p className="mt-2 text-[0.72rem] text-faint">Kutudaki çizim konseptin taslağıdır; son logo tasarımcı veya görsel üretim aracıyla hazırlanır.</p>
        </div>
      )}
      <div className="mt-5 flex items-center justify-center gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await chooseLogo(concepts[sel].title);
              setSaved(concepts[sel].title);
            })
          }
          className="btn btn-glass btn-sm"
        >
          Bu Logoyu Kullan <ArrowRight size={14} />
        </button>
        {saved && <span className="text-[0.78rem] text-ok">Kaydedildi: {saved}</span>}
      </div>
    </div>
  );
}
