import Link from "next/link";
import type { ReactNode } from "react";
import { aiStatus } from "@/server/ai";
import type { StageState } from "@/server/progress";
import { ArrowRight } from "@/components/ui/icons";

export function PageHead({ eyebrow, title, lead, actions }: { eyebrow: string; title: ReactNode; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-10 flex flex-col gap-6 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-[44rem]">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display mt-3 text-[clamp(2.3rem,4.6vw,3.5rem)]">{title}</h1>
        {lead && <div className="mt-4 text-[0.98rem] leading-relaxed text-ink-2">{lead}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({ title, action, children, className = "", id }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`surface p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-4">
          {title && <h2 className="eyebrow">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function AiNotice() {
  const s = aiStatus();
  if (s.configured) return null;
  return (
    <div role="status" className="mb-8 flex flex-col gap-2 rounded-[12px] border border-warn/25 bg-warn-soft px-5 py-4 text-[0.875rem] text-warn sm:flex-row sm:items-center sm:justify-between">
      <p>
        <span className="font-medium">Yapay zekâ bağlantısı yapılandırılmadı.</span> Belgeler, görevler ve yönetim çalışır; AI çıktıları için
        sunucuya bir API anahtarı eklenmeli.
      </p>
      <code className="shrink-0 rounded bg-paper/70 px-2 py-1 font-mono text-[0.72rem] text-ink-2">ANTHROPIC_API_KEY → .env.local</code>
    </div>
  );
}

export function JourneyBar({ stages }: { stages: StageState[] }) {
  return (
    <ol className="grid grid-cols-6 gap-1.5" aria-label="İş kurma yolculuğu">
      {stages.map((s) => (
        <li key={s.n} className="min-w-0" aria-current={s.current ? "step" : undefined}>
          <div className={`h-[3px] rounded-full transition-colors duration-700 ${s.done ? "bg-ink" : s.current ? "bg-lav" : "bg-line"}`} />
          <p className={`mt-2 hidden truncate text-[0.72rem] md:block ${s.current ? "font-medium text-ink" : s.done ? "text-ink-2" : "text-faint"}`}>
            <span className="font-mono text-[0.65rem] text-faint">{s.n}</span> {s.title}
          </p>
          <span className="sr-only">
            {s.title}: {s.done ? "tamamlandı" : s.current ? "şu anki aşama" : "sırada"}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function EmptyState({ title, body, href, cta }: { title: string; body: string; href?: string; cta?: string }) {
  return (
    <div className="rounded-[14px] border border-dashed border-line px-6 py-14 text-center sm:px-10">
      <p className="display text-[1.8rem]">{title}</p>
      <p className="mx-auto mt-3 max-w-[46ch] text-[0.95rem] leading-relaxed text-mute">{body}</p>
      {href && cta && (
        <Link href={href} className="btn btn-ink mt-7">
          {cta} <ArrowRight className="arrow" size={16} />
        </Link>
      )}
    </div>
  );
}
