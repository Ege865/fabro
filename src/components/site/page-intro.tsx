import type { ReactNode } from "react";

/** Inner-page opening: eyebrow, oversized title, a lead set off to the right. */
export function PageIntro({ eyebrow, title, lead }: { eyebrow: string; title: ReactNode; lead: ReactNode }) {
  return (
    <section className="mx-auto max-w-[1240px] px-4 pb-16 pt-32 sm:px-6 lg:px-10 lg:pb-24 lg:pt-44">
      <p className="eyebrow flex items-center gap-3 animate-rise">
        <span className="h-px w-8 bg-ink/40" aria-hidden />
        {eyebrow}
      </p>
      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
        <h1 className="display text-[clamp(2.9rem,7.4vw,6.2rem)] lg:col-span-8 animate-rise [animation-delay:80ms]">{title}</h1>
        <div className="text-[1.05rem] leading-relaxed text-ink-2 lg:col-span-4 lg:pb-3 animate-rise [animation-delay:160ms]">{lead}</div>
      </div>
    </section>
  );
}
