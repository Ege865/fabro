"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/app/(auth)/actions";
import {
  ArrowRight,
  Briefcase,
  ChevronDown,
  Close,
  FileText,
  HomeIcon,
  Landmark,
  ListCheck,
  Logout,
  Menu,
  PaperPlane,
  Receipt,
  PieChart,
  Settings,
  Spark,
} from "@/components/ui/icons";

export interface SidebarProps {
  user: { name: string; email: string; planName: string; credits: number; showUpgrade: boolean };
  business: { name: string; stage: number } | null;
}

/** The FABRO mark from the design: a folded ribbon beside the wordmark. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4 4h10.5L9.5 12H4z" fill="currentColor" />
      <path d="M9.5 12H17l-5 8H4.5z" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

const nav = [
  { href: "/panel", label: "Ana Sayfa", icon: HomeIcon, match: (p: string) => p === "/panel" },
  { href: "/panel/isletmem", label: "İşletmem", icon: Briefcase, match: (p: string) => p.startsWith("/panel/isletmem") },
  { href: "/panel/kurulus", label: "Kuruluş", icon: Landmark, match: (p: string) => p.startsWith("/panel/kurulus") },
  {
    href: "/panel/araclar",
    label: "AI Araçları",
    icon: Spark,
    badge: "Yeni",
    match: (p: string) => ["/panel/araclar", "/panel/kesif", "/panel/pazar-arastirmasi", "/panel/is-plani", "/panel/marka", "/panel/web", "/panel/ortak"].some((x) => p.startsWith(x)),
  },
  { href: "/panel/pazarlama", label: "Pazarlama", icon: PaperPlane, match: (p: string) => p.startsWith("/panel/pazarlama") },
  { href: "/panel/satis", label: "Satış", icon: Receipt, match: (p: string) => p.startsWith("/panel/satis") },
  { href: "/panel/yonetim", label: "Finans", icon: PieChart, match: (p: string) => p.startsWith("/panel/yonetim") },
  { href: "/panel/gorevler", label: "Görevler", icon: ListCheck, match: (p: string) => p.startsWith("/panel/gorevler") },
  { href: "/panel/belgeler", label: "Belgeler", icon: FileText, match: (p: string) => p.startsWith("/panel/belgeler") },
  { href: "/panel/ayarlar", label: "Ayarlar", icon: Settings, match: (p: string) => p.startsWith("/panel/ayarlar") || p.startsWith("/panel/abonelik") },
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0]?.toLocaleUpperCase("tr-TR"))
    .join("");
}

export function Sidebar({ user, business }: SidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setMenu(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMenu(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, []);

  const body = (
    <div className="flex h-full flex-col bg-[#141213] text-paper">
      <div className="flex h-[76px] items-center justify-between px-6">
        <Link href="/panel" className="flex items-center gap-2" aria-label="FABRO panel">
          <LogoMark className="size-6 text-paper" />
          <span className="font-display text-[1.45rem] font-medium uppercase tracking-[0.04em]">Fabro</span>
        </Link>
        <button type="button" className="grid size-9 place-items-center rounded-full text-paper/70 lg:hidden" onClick={() => setOpen(false)} aria-label="Menüyü kapat">
          <Close size={18} />
        </button>
      </div>

      <nav aria-label="Panel" className="scroll-thin mt-3 flex-1 overflow-y-auto px-3">
        <ul className="space-y-1">
          {nav.map(({ href, label, icon: Icon, badge, match }) => {
            const active = match(pathname);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3.5 rounded-[12px] px-4 py-[0.7rem] text-[0.9rem] transition-colors duration-200 ${
                    active ? "bg-white/[0.07] text-paper shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" : "text-paper/70 hover:bg-white/[0.04] hover:text-paper"
                  }`}
                >
                  {active && <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-lav" aria-hidden />}
                  <Icon size={19} className="shrink-0" />
                  <span className="flex-1">{label}</span>
                  {badge && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.65rem] text-paper/85">{badge}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        {user.showUpgrade && (
          <div className="relative mx-1 mt-8 overflow-hidden rounded-[16px] border border-white/10 bg-[#1d1a1c] p-4">
            <svg viewBox="0 0 200 120" className="absolute -right-6 -top-4 h-28 w-48 opacity-90" aria-hidden>
              <defs>
                <linearGradient id="sb-swirl" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#8a6cc4" stopOpacity="0" />
                  <stop offset="0.6" stopColor="#8a6cc4" stopOpacity="0.9" />
                  <stop offset="1" stopColor="#c9b6ef" />
                </linearGradient>
              </defs>
              <path d="M10 110C60 100 90 70 110 45s50-35 80-30" fill="none" stroke="url(#sb-swirl)" strokeWidth="1.5" />
              <path d="M20 115C70 98 100 66 118 44s48-30 74-24" fill="none" stroke="url(#sb-swirl)" strokeWidth="0.8" opacity="0.6" />
              <circle cx="168" cy="22" r="4" fill="#c9b6ef" />
            </svg>
            <p className="relative mt-14 font-display text-[1.05rem]">Pro paketine yükselt</p>
            <p className="relative mt-1 text-[0.75rem] leading-snug text-paper/55">Daha fazla özellik, daha fazla özgürlük.</p>
            <Link href="/panel/abonelik" className="relative mt-4 inline-flex items-center gap-1.5 rounded-full border border-lav/40 px-3.5 py-1.5 text-[0.75rem] text-lav-soft transition-colors hover:border-lav-soft">
              Paketleri İncele <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </nav>

      <div className="px-3 pb-4">
        <Link href="/hakkimizda#iletisim" className="flex items-center gap-3 rounded-[12px] px-4 py-3 text-[0.85rem] text-paper/65 hover:text-paper">
          <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <path d="M3.5 11.5V10a6.5 6.5 0 0 1 13 0v1.5M3.5 11.5h2v4h-1a1 1 0 0 1-1-1zM16.5 11.5h-2v4h1a1 1 0 0 0 1-1z" />
          </svg>
          Yardım &amp; Destek
        </Link>
        <div ref={menuRef} className="relative mt-2 border-t border-white/10 pt-3">
          {menu && (
            <div className="absolute bottom-full left-0 right-0 mb-2 rounded-[14px] border border-white/10 bg-[#1f1b1e] p-1.5 shadow-2xl">
              <p className="px-3 py-2 text-[0.72rem] text-paper/50">
                {user.planName} · {user.credits} AI kredisi
              </p>
              <Link href="/panel/ayarlar" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.85rem] text-paper/85 hover:bg-white/5">
                <Settings size={16} /> Ayarlar
              </Link>
              <form action={logout}>
                <button type="submit" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[0.85rem] text-paper/85 hover:bg-white/5">
                  <Logout size={16} /> Çıkış yap
                </button>
              </form>
            </div>
          )}
          <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} className="flex w-full items-center gap-3 rounded-[12px] px-2 py-2 text-left hover:bg-white/[0.04]">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#3a2b4c] text-[0.85rem] font-semibold text-paper">{initials(user.name)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.875rem] text-paper">{user.name}</span>
              <span className="block truncate text-[0.72rem] text-paper/50">{user.email}</span>
            </span>
            <ChevronDown size={16} className={`text-paper/60 transition-transform ${menu ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-[#141213] px-4 text-paper lg:hidden">
        <button type="button" className="-ml-2 grid size-10 place-items-center rounded-full" onClick={() => setOpen(true)} aria-label="Menüyü aç" aria-expanded={open}>
          <Menu size={20} />
        </button>
        <Link href="/panel" className="flex items-center gap-2">
          <LogoMark className="size-5" />
          <span className="font-display text-[1.15rem] font-medium uppercase tracking-[0.04em]">Fabro</span>
        </Link>
        <span className="text-[0.72rem] text-paper/60">{business ? `Aşama ${business.stage}/6` : ""}</span>
      </div>

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[260px] lg:block">{body}</aside>

      <div className={`fixed inset-0 z-40 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <aside
          className={`absolute inset-y-0 left-0 w-[86%] max-w-[300px] shadow-2xl transition-transform duration-500 ${open ? "translate-x-0" : "-translate-x-full"}`}
          style={{ transitionTimingFunction: "var(--ease-soft)" }}
        >
          {body}
        </aside>
      </div>
    </>
  );
}
