"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/site/wordmark";
import { Close, Lock, Logout, Menu } from "@/components/ui/icons";
import { logout } from "@/app/(auth)/actions";

export interface SidebarProps {
  user: { name: string; planName: string; credits: number; creditsMax: number };
  business: { name: string; model: string; stage: number } | null;
  locked: string[]; // hrefs gated by plan
}

const groups: { title?: string; items: { href: string; label: string }[] }[] = [
  {
    items: [
      { href: "/panel", label: "Genel bakış" },
      { href: "/panel/ortak", label: "İş ortağı" },
    ],
  },
  {
    title: "İşini kur",
    items: [
      { href: "/panel/kesif", label: "Fikir keşfi" },
      { href: "/panel/pazar-arastirmasi", label: "Pazar araştırması" },
      { href: "/panel/is-plani", label: "İş planı" },
      { href: "/panel/marka", label: "Marka stüdyosu" },
      { href: "/panel/web", label: "Web stüdyosu" },
    ],
  },
  {
    title: "Müşteri ve büyüme",
    items: [
      { href: "/panel/pazarlama", label: "Pazarlama" },
      { href: "/panel/satis", label: "Satış asistanı" },
      { href: "/panel/yonetim", label: "İş yönetimi" },
    ],
  },
  { items: [{ href: "/panel/belgeler", label: "Belgeler" }] },
];

export function Sidebar({ user, business, locked }: SidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => (href === "/panel" ? pathname === "/panel" : pathname.startsWith(href));
  const pct = Math.max(0, Math.min(1, user.credits / Math.max(user.creditsMax, 1)));

  const body = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Wordmark href="/panel" className="text-[1.15rem]" />
        <button type="button" className="grid size-10 place-items-center rounded-full lg:hidden" onClick={() => setOpen(false)} aria-label="Menüyü kapat">
          <Close size={20} />
        </button>
      </div>

      <div className="px-3">
        {business ? (
          <div className="rounded-[10px] border border-line-soft bg-ivory/70 px-3 py-2.5">
            <p className="truncate text-[0.85rem] font-medium">{business.name}</p>
            <p className="mt-0.5 truncate text-[0.72rem] text-mute">
              {business.model} · Aşama {business.stage}/6
            </p>
          </div>
        ) : (
          <div className="rounded-[10px] border border-dashed border-line px-3 py-2.5">
            <p className="text-[0.8rem] text-mute">Henüz bir işletme yok</p>
          </div>
        )}
      </div>

      <nav aria-label="Panel" className="scroll-thin mt-4 flex-1 overflow-y-auto px-3 pb-4">
        {groups.map((g, gi) => (
          <div key={gi} className={gi > 0 ? "mt-5" : ""}>
            {g.title && <p className="eyebrow mb-1.5 px-2.5 !text-[0.62rem]">{g.title}</p>}
            <ul className="space-y-px">
              {g.items.map((it) => {
                const active = isActive(it.href);
                const isLocked = locked.includes(it.href);
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex items-center justify-between rounded-[8px] px-2.5 py-[0.45rem] text-[0.875rem] transition-colors duration-200 ${
                        active ? "bg-ivory font-medium text-ink" : "text-ink-2 hover:bg-ivory/70 hover:text-ink"
                      }`}
                    >
                      {active && <span className="absolute inset-y-2 left-0 w-[2px] rounded bg-lav" aria-hidden />}
                      {it.label}
                      {isLocked && <Lock size={14} className="text-faint" aria-label="Paketinde yok" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line-soft p-4">
        <Link href="/panel/abonelik" className="group block">
          <div className="flex items-baseline justify-between text-[0.78rem]">
            <span className="text-mute">{user.planName} · AI kredisi</span>
            <span className="font-mono tabular-nums text-ink">{user.credits}</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-line-soft">
            <div className={`h-full rounded-full transition-[width] duration-700 ${pct < 0.15 ? "bg-warn" : "bg-ink"}`} style={{ width: `${pct * 100}%` }} />
          </div>
        </Link>
        <div className="mt-4 flex items-center justify-between gap-2">
          <p className="truncate text-[0.85rem] text-ink-2">{user.name}</p>
          <form action={logout}>
            <button type="submit" className="grid size-9 place-items-center rounded-full text-mute transition-colors hover:bg-ivory hover:text-ink" aria-label="Çıkış yap" title="Çıkış yap">
              <Logout size={17} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line-soft bg-ivory/90 px-4 backdrop-blur-md lg:hidden">
        <button type="button" className="-ml-2 grid size-10 place-items-center rounded-full" onClick={() => setOpen(true)} aria-label="Menüyü aç" aria-expanded={open}>
          <Menu size={20} />
        </button>
        <Wordmark href="/panel" className="text-[1.05rem]" />
        <Link href="/panel/abonelik" className="font-mono text-[0.75rem] tabular-nums text-mute" aria-label={`${user.credits} AI kredisi`}>
          {user.credits} kr
        </Link>
      </div>

      {/* desktop rail */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[248px] border-r border-line-soft bg-paper lg:block">{body}</aside>

      {/* mobile drawer */}
      <div className={`fixed inset-0 z-40 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-ink/30 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <aside
          className={`absolute inset-y-0 left-0 w-[86%] max-w-[300px] bg-paper shadow-2xl transition-transform duration-400 ${open ? "translate-x-0" : "-translate-x-full"}`}
          style={{ transitionTimingFunction: "var(--ease-soft)" }}
        >
          {body}
        </aside>
      </div>
    </>
  );
}
