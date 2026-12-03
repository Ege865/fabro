"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "./wordmark";
import { ArrowRight, ChevronDown, Close, Menu } from "@/components/ui/icons";
import { modules } from "@/config/modules";

type NavItem = { label: string; href: string; children?: { href: string; label: string; note?: string }[] };

const nav: NavItem[] = [
  {
    label: "Ürünler",
    href: "/ozellikler",
    children: modules.map((m) => ({ href: `/ozellikler#${m.id}`, label: m.name, note: m.produces })),
  },
  {
    label: "Kaynaklar",
    href: "/nasil-calisir",
    children: [
      { href: "/nasil-calisir", label: "Nasıl çalışır?", note: "Altı adımda iş kurma yolculuğu" },
      { href: "/#sss", label: "Sıkça sorulan sorular", note: "Ödeme, iptal, destek" },
      { href: "/yasal/kvkk", label: "KVKK ve gizlilik", note: "Verilerin nasıl korunur" },
    ],
  },
  { label: "Fiyatlar", href: "/paketler" },
  { label: "Hakkımızda", href: "/hakkimizda" },
];

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the menu when the route changes (state adjusted during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
          scrolled && !open ? "border-b border-line-soft bg-ivory/85 backdrop-blur-md" : "border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:h-[76px] lg:px-10">
          <Wordmark className="text-[1.45rem]" />

          <nav aria-label="Ana menü" className="hidden items-center gap-1 lg:flex">
            {nav.map((n) =>
              n.children ? (
                <div key={n.label} className="group relative">
                  <Link
                    href={n.href}
                    className="flex items-center gap-1 rounded-full px-3.5 py-2 text-[0.9rem] text-ink-2 transition-colors hover:text-ink"
                    aria-haspopup="true"
                  >
                    {n.label}
                    <ChevronDown size={14} className="transition-transform duration-300 group-hover:rotate-180 group-focus-within:rotate-180" />
                  </Link>
                  <div className="invisible absolute left-1/2 top-full w-[22rem] -translate-x-1/2 translate-y-1 pt-2 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    <ul className="card-soft !bg-paper/95 p-2">
                      {n.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-ivory">
                            <span className="block text-[0.9rem] text-ink">{c.label}</span>
                            {c.note && <span className="block text-[0.75rem] text-mute">{c.note}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <Link
                  key={n.label}
                  href={n.href}
                  className={`rounded-full px-3.5 py-2 text-[0.9rem] transition-colors hover:text-ink ${pathname === n.href ? "text-ink" : "text-ink-2"}`}
                >
                  {n.label}
                </Link>
              ),
            )}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {signedIn ? (
              <Link href="/panel" className="btn btn-ink btn-sm">
                Panele git <ArrowRight className="arrow" size={16} />
              </Link>
            ) : (
              <>
                <Link href="/giris" className="btn btn-glass btn-sm">
                  Giriş Yap
                </Link>
                <Link href="/kayit" className="btn btn-ink btn-sm">
                  İşini Kurmaya Başla <ArrowRight className="arrow" size={16} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="-mr-2 grid size-11 place-items-center rounded-full lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 flex flex-col bg-ivory px-4 pb-8 pt-24 transition-[opacity,visibility] duration-300 sm:px-6 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
        aria-hidden={!open}
      >
        <nav aria-label="Mobil menü" className="flex flex-col border-t border-line">
          {nav.map((n, i) => (
            <Link
              key={n.label}
              href={n.href}
              tabIndex={open ? 0 : -1}
              className="flex items-baseline justify-between border-b border-line py-5"
              style={{
                transition: "transform .6s var(--ease-soft), opacity .6s var(--ease-soft)",
                transitionDelay: open ? `${80 + i * 60}ms` : "0ms",
                transform: open ? "none" : "translateY(12px)",
                opacity: open ? 1 : 0,
              }}
            >
              <span className="display text-[2.4rem]">{n.label}</span>
              <span className="font-mono text-xs text-faint">0{i + 1}</span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto grid gap-3">
          {signedIn ? (
            <Link href="/panel" tabIndex={open ? 0 : -1} className="btn btn-ink h-14 w-full text-base">
              Panele git <ArrowRight className="arrow" />
            </Link>
          ) : (
            <>
              <Link href="/kayit" tabIndex={open ? 0 : -1} className="btn btn-ink h-14 w-full text-base">
                İşini Kurmaya Başla <ArrowRight className="arrow" />
              </Link>
              <Link href="/giris" tabIndex={open ? 0 : -1} className="btn btn-glass h-14 w-full text-base">
                Giriş Yap
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
