import Link from "next/link";
import { Wordmark } from "./wordmark";
import { enabledLocales, localeNames } from "@/i18n/config";
import { social } from "@/config/site";

const groups = [
  { title: "Ürünler", href: "/ozellikler" },
  { title: "Kaynaklar", href: "/nasil-calisir" },
  { title: "Şirket", href: "/hakkimizda" },
  { title: "Destek", href: "/#sss" },
];

const legal = [
  { href: "/yasal/kvkk", label: "KVKK" },
  { href: "/yasal/gizlilik", label: "Gizlilik" },
  { href: "/yasal/kosullar", label: "Koşullar" },
  { href: "/yasal/cerezler", label: "Çerezler" },
];

const SocialIcon = ({ name }: { name: string }) => {
  const paths: Record<string, string> = {
    linkedin: "M4.5 7.5h2.75v8.25H4.5ZM5.9 3.5a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2ZM8.9 7.5h2.6v1.15c.4-.7 1.3-1.35 2.7-1.35 2.8 0 3.3 1.8 3.3 4.2v4.25h-2.7v-3.75c0-.95 0-2.15-1.3-2.15s-1.55 1-1.55 2.1v3.8H8.9Z",
    x: "M4 3.5h3.6l3 4.3 3.6-4.3H16l-4.6 5.4 5.1 7.6h-3.6l-3.3-4.8-4 4.8H3.8l5-5.9Z",
    youtube: "M17.2 6.6a2 2 0 0 0-1.4-1.4C14.5 4.9 10 4.9 10 4.9s-4.5 0-5.8.3a2 2 0 0 0-1.4 1.4A21 21 0 0 0 2.5 10a21 21 0 0 0 .3 3.4 2 2 0 0 0 1.4 1.4c1.3.3 5.8.3 5.8.3s4.5 0 5.8-.3a2 2 0 0 0 1.4-1.4 21 21 0 0 0 .3-3.4 21 21 0 0 0-.3-3.4ZM8.5 12.2V7.8l3.8 2.2Z",
    instagram: "M10 6.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Zm0 5.4a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm3.6-6.4a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6ZM10 3c-1.9 0-2.1 0-2.9.05C4.6 3.15 3.15 4.6 3.05 7.1 3 7.9 3 8.1 3 10s0 2.1.05 2.9c.1 2.5 1.55 3.95 4.05 4.05.8.05 1 .05 2.9.05s2.1 0 2.9-.05c2.5-.1 3.95-1.55 4.05-4.05.05-.8.05-1 .05-2.9s0-2.1-.05-2.9C16.85 4.6 15.4 3.15 12.9 3.05 12.1 3 11.9 3 10 3Z",
  };
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden>
      <path d={paths[name]} fillRule="evenodd" />
    </svg>
  );
};

/** Ink footer that continues the closing CTA band, as in the design. */
export function SiteFooter() {
  const links = Object.entries(social).filter(([, url]) => !!url);
  return (
    <footer className="bg-[#0e0d0e] text-paper">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-10 border-t border-paper/10 py-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Wordmark tone="paper" className="text-[2rem]" />
            <p className="mt-2 font-mono text-[0.65rem] tracking-[0.22em] text-paper/45">BUILD SOMETHING REAL.</p>
          </div>
          <nav aria-label="Alt menü" className="flex flex-wrap gap-x-10 gap-y-3 text-[0.9rem]">
            {groups.map((g) => (
              <Link key={g.title} href={g.href} className="text-paper/75 transition-colors hover:text-paper">
                {g.title}
              </Link>
            ))}
          </nav>
          {links.length > 0 && (
            <ul className="flex items-center gap-5">
              {links.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={name} className="text-paper/70 transition-colors hover:text-paper">
                    <SocialIcon name={name} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-col gap-3 border-t border-paper/10 py-6 text-[0.78rem] text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FABRO. Tüm hakları saklıdır.</p>
          <p className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legal.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-paper">
                {l.label}
              </Link>
            ))}
            <span>{enabledLocales.map((l) => localeNames[l]).join(" · ")}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
