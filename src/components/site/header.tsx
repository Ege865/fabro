"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "./wordmark";
import { ArrowRight, Close, Menu } from "@/components/ui/icons";

const nav = [
  { href: "/nasil-calisir", label: "Nasıl Çalışır" },
  { href: "/ozellikler", label: "Özellikler" },
  { href: "/paketler", label: "Paketler" },
  { href: "/hakkimizda", label: "Hakkımızda" },
];

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu when the route changes (state adjusted during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scrolled && !open ? "border-b border-line-soft bg-ivory/85 backdrop-blur-md" : "border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-10">
          <Wordmark className="text-[1.3rem]" />

          <nav aria-label="Ana menü" className="hidden items-center gap-9 lg:flex">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`link-draw text-[0.9rem] tracking-[-0.005em] ${pathname === n.href ? "text-ink bg-[length:100%_1px]" : "text-ink-2"}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {signedIn ? (
              <Link href="/panel" className="btn btn-ink btn-sm">
                Panele git <ArrowRight className="arrow" size={16} />
              </Link>
            ) : (
              <>
                <Link href="/giris" className="btn btn-sm text-ink-2 hover:text-ink">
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

      {/* Mobile menu: a full sheet, big serif links, staggered in. */}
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
              key={n.href}
              href={n.href}
              tabIndex={open ? 0 : -1}
              className="group flex items-baseline justify-between border-b border-line py-5"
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
              <Link href="/giris" tabIndex={open ? 0 : -1} className="btn btn-ghost h-14 w-full text-base">
                Giriş Yap
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
