"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import curve from "@/assets/curve.webp";
import { BillingToggle, PlanCards } from "./pricing";
import { ArrowRight, ChevronLeft, ChevronRight, Plus } from "@/components/ui/icons";

/** Pricing row from the design: a concrete curve on the left carries the heading and toggle. */
export function PricingBlock() {
  const [annual, setAnnual] = useState(false);
  return (
    <div className="relative grid gap-10 lg:grid-cols-[0.8fr_2fr] lg:items-center">
      <div className="relative overflow-hidden rounded-[22px] p-7 sm:p-9 lg:min-h-[30rem]">
        <Image src={curve} alt="" fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover object-left opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-br from-ivory/95 via-ivory/80 to-ivory/30" />
        <div className="relative">
          <h2 id="paketler" className="display text-[clamp(2rem,3.4vw,2.8rem)] !leading-[1.05]" data-reveal>
            Her ihtiyaca uygun esnek planlar.
          </h2>
          <p className="mt-4 max-w-[26ch] text-[0.95rem] leading-relaxed text-ink-2" data-reveal>
            İşini kurarken ihtiyacın olan desteği seç, hedeflerine daha hızlı ulaş.
          </p>
          <div className="mt-7" data-reveal>
            <BillingToggle annual={annual} onChange={setAnnual} />
          </div>
          <p className="mt-6 text-[0.8rem] text-mute" data-reveal>
            Önce ücretsiz dene. <Link href="/paketler" className="text-lav-deep underline underline-offset-4">Paketleri karşılaştır</Link>
          </p>
        </div>
      </div>
      <PlanCards annual={annual} />
    </div>
  );
}

type Story = { initials: string; tone: string; who: string; context: string; text: string };

/** Story carousel. Content is illustrative until real customer stories exist. */
export function Stories({ items }: { items: Story[] }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 16), behavior: "smooth" });
  };
  return (
    <div>
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="mb-3 inline-flex rounded-full bg-white/60 px-3 py-1 text-[0.72rem] text-mute">Örnek senaryolar · lansmandan sonra gerçek hikâyelerle değişecek</p>
          <h2 className="display text-[clamp(2.1rem,3.8vw,3.1rem)] !leading-[1.05]" data-reveal>
            Gerçek hikâyeler,
            <br />
            gerçek başarılar.
          </h2>
          <p className="mt-3 max-w-[36ch] text-[0.95rem] text-ink-2" data-reveal>
            FABRO ile işini kuracak girişimcilerin yolculuğu, senin hikâyene ilham olsun.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label="Önceki" className="grid size-10 place-items-center rounded-full border border-line bg-white/60 transition-colors hover:border-ink">
            <ChevronLeft size={17} />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Sonraki" className="grid size-10 place-items-center rounded-full border border-line bg-white/60 transition-colors hover:border-ink">
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <ul ref={track} className="scroll-thin mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:none]">
        {items.map((s) => (
          <li key={s.who} className="card-soft w-[min(20rem,82vw)] shrink-0 snap-start p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full text-[0.8rem] font-semibold text-ink" style={{ background: s.tone }}>
                {s.initials}
              </span>
              <span>
                <span className="block text-[0.9rem] font-semibold">{s.who}</span>
                <span className="block text-[0.75rem] text-mute">{s.context}</span>
              </span>
            </div>
            <p className="mt-4 text-[0.9rem] leading-relaxed text-ink-2">“{s.text}”</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** FAQ as soft white rows with a plus that turns into a cross. */
export function FaqRows({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className="space-y-2.5">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <li key={it.q} data-open={isOpen} className="rounded-[14px] border border-white/80 bg-white/65 backdrop-blur transition-colors hover:bg-white/85">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`sss-${i}`}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-6 px-5 py-4 text-left text-[0.95rem] font-medium"
            >
              {it.q}
              <Plus size={16} className={`shrink-0 transition-transform duration-500 ${isOpen ? "rotate-45" : ""}`} />
            </button>
            <div id={`sss-${i}`} role="region" className="acc-body">
              <div>
                <p className="px-5 pb-5 text-[0.9rem] leading-relaxed text-mute">{it.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function LinkArrow({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-lav-deep underline decoration-lav/40 underline-offset-4 hover:decoration-lav">
      {children}
      <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
    </Link>
  );
}
