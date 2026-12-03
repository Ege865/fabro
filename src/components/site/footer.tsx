import Link from "next/link";
import { Wordmark } from "./wordmark";
import { enabledLocales, localeNames } from "@/i18n/config";

const cols = [
  {
    title: "Ürün",
    links: [
      { href: "/nasil-calisir", label: "Nasıl çalışır" },
      { href: "/ozellikler", label: "Özellikler" },
      { href: "/paketler", label: "Paketler" },
      { href: "/kayit", label: "Ücretsiz dene" },
    ],
  },
  {
    title: "Şirket",
    links: [
      { href: "/hakkimizda", label: "Hakkımızda" },
      { href: "/hakkimizda#ilkeler", label: "İlkelerimiz" },
      { href: "/hakkimizda#iletisim", label: "İletişim" },
    ],
  },
  {
    title: "Yasal",
    links: [
      { href: "/yasal/kvkk", label: "KVKK aydınlatma metni" },
      { href: "/yasal/gizlilik", label: "Gizlilik politikası" },
      { href: "/yasal/kosullar", label: "Kullanım koşulları" },
      { href: "/yasal/cerezler", label: "Çerez politikası" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-20 sm:px-6 lg:px-10 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Wordmark tone="paper" className="text-[2.6rem] sm:text-[3.4rem]" />
            <p className="mt-6 max-w-[34ch] text-[0.95rem] leading-relaxed text-paper/60">
              Fikrinden ilk müşterine, her adımda yanında. Yapay zekâ destekli iş kurma platformu.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {cols.map((c) => (
              <div key={c.title}>
                <h2 className="eyebrow !text-paper/45">{c.title}</h2>
                <ul className="mt-5 space-y-3">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-draw text-[0.925rem] text-paper/80 hover:text-paper">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-20 flex flex-col gap-4 border-t border-paper/12 pt-7 text-[0.8rem] text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FABRO. Build something real.</p>
          <p className="flex items-center gap-4">
            <span>Dil: {enabledLocales.map((l) => localeNames[l]).join(" · ")}</span>
            <span aria-hidden>·</span>
            <span>Fiyatlara KDV dahildir</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
