import type { Metadata, Viewport } from "next";
import { Newsreader, Instrument_Sans, Geist_Mono, Caveat } from "next/font/google";
import { defaultLocale } from "@/i18n/config";
import "./globals.css";

const display = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const sans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const hand = Caveat({
  variable: "--font-caveat",
  subsets: ["latin", "latin-ext"],
  weight: ["500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FABRO — Fikrini gerçek bir işe dönüştür",
    template: "%s — FABRO",
  },
  description:
    "FABRO, iş fikrini bulmandan ilk müşterini kazanmana kadar yanında çalışan yapay zekâ destekli iş ortağın. Pazar araştırması, iş planı, marka, web sitesi, pazarlama ve satış — tek bağlamda.",
  applicationName: "FABRO",
};

export const viewport: Viewport = {
  themeColor: "#f3f0e9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={defaultLocale}
      className={`${display.variable} ${sans.variable} ${mono.variable} ${hand.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        {/* Marks that JS runs, so scroll reveals never hide content for no-JS visitors. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="grain min-h-full">{children}</body>
    </html>
  );
}
