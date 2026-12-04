"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, Spark } from "@/components/ui/icons";

export interface SearchItem {
  label: string;
  href: string;
  group: string;
}

const pages: SearchItem[] = [
  { label: "Ana Sayfa", href: "/panel", group: "Sayfalar" },
  { label: "İşletmem", href: "/panel/isletmem", group: "Sayfalar" },
  { label: "Şirket Kuruluşu", href: "/panel/kurulus", group: "Sayfalar" },
  { label: "Satış Hattı", href: "/panel/satis", group: "Sayfalar" },
  { label: "AI Araçları", href: "/panel/araclar", group: "Sayfalar" },
  { label: "AI Asistanı", href: "/panel/ortak", group: "Sayfalar" },
  { label: "İş Fikri Keşfi", href: "/panel/kesif", group: "AI Araçları" },
  { label: "Pazar Araştırması", href: "/panel/pazar-arastirmasi", group: "AI Araçları" },
  { label: "İş Planı", href: "/panel/is-plani", group: "AI Araçları" },
  { label: "Marka Oluşturma", href: "/panel/marka", group: "AI Araçları" },
  { label: "Web Sitesi & Dijital Varlık", href: "/panel/web", group: "AI Araçları" },
  { label: "Pazarlama", href: "/panel/pazarlama", group: "AI Araçları" },
  { label: "Satış Asistanı", href: "/panel/satis", group: "AI Araçları" },
  { label: "Finans ve İş Yönetimi", href: "/panel/yonetim", group: "Sayfalar" },
  { label: "Görevler", href: "/panel/gorevler", group: "Sayfalar" },
  { label: "Belgeler", href: "/panel/belgeler", group: "Sayfalar" },
  { label: "Ayarlar", href: "/panel/ayarlar", group: "Sayfalar" },
  { label: "Paket ve krediler", href: "/panel/abonelik", group: "Sayfalar" },
];

const norm = (s: string) => s.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Search bar with a ⌘K palette over pages and the user's documents; bell; AI assistant. */
export function Topbar({ documents, overdue }: { documents: SearchItem[]; overdue: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const all = [...pages, ...documents];
    if (!q.trim()) return all.slice(0, 9);
    const n = norm(q);
    return all.filter((i) => norm(i.label).includes(n)).slice(0, 12);
  }, [q, documents]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => inputRef.current?.focus(), 0);
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    router.push(href);
  };

  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="relative w-full max-w-[25rem]">
        <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <circle cx="9" cy="9" r="5.75" />
          <path d="m13.25 13.25 3.5 3.5" />
        </svg>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setIdx(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setIdx((i) => Math.min(results.length - 1, i + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setIdx((i) => Math.max(0, i - 1));
            } else if (e.key === "Enter" && results[idx]) go(results[idx].href);
          }}
          placeholder="Aradığın şeyi yaz... (⌘ + K)"
          aria-label="Panelde ara"
          role="combobox"
          aria-expanded={open}
          aria-controls="panel-search"
          className="h-12 w-full rounded-full border border-white/80 bg-white/60 pl-11 pr-4 text-[0.9rem] shadow-[0_1px_2px_rgba(60,30,40,0.04)] backdrop-blur placeholder:text-faint focus:border-ink/20 focus:bg-white focus:outline-none"
        />
        {open && results.length > 0 && (
          <ul id="panel-search" role="listbox" className="absolute left-0 right-0 top-full z-30 mt-2 max-h-[22rem] overflow-y-auto rounded-[16px] border border-line-soft bg-paper p-1.5 shadow-[0_20px_50px_-20px_rgba(40,20,30,0.35)]">
            {results.map((r, i) => (
              <li key={r.href + r.label} role="option" aria-selected={i === idx}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(r.href)}
                  className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left text-[0.875rem] ${i === idx ? "bg-ivory" : "hover:bg-ivory/70"}`}
                >
                  <span className="truncate">{r.label}</span>
                  <span className="ml-3 shrink-0 text-[0.7rem] text-faint">{r.group}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="ml-auto flex items-center gap-3">
        <Link
          href="/panel/gorevler"
          className="relative grid size-11 place-items-center rounded-full border border-white/80 bg-white/60 backdrop-blur transition-colors hover:bg-white"
          aria-label={overdue ? `${overdue} geciken görev` : "Görevler"}
        >
          <Bell size={19} />
          {overdue > 0 && <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-err ring-2 ring-white" />}
        </Link>
        <Link href="/panel/ortak" className="btn btn-ink h-11 px-5 text-[0.875rem]">
          <Spark size={16} /> AI Asistanı
        </Link>
      </div>
    </div>
  );
}
