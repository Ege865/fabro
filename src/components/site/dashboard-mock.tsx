import Image from "next/image";
import curve from "@/assets/curve.webp";
import { ArrowRight, Bell, Briefcase, HomeIcon, ListCheck, Megaphone, Monitor, PieChart, Settings, Users, Wrench } from "@/components/ui/icons";

/** The FABRO panel as drawn in the design: ink sidebar, soft cards, one photo card. */
export function DashboardMock({ className = "" }: { className?: string }) {
  const nav = [
    { icon: HomeIcon, label: "Ana Sayfa", active: true },
    { icon: Briefcase, label: "İşletmem" },
    { icon: Wrench, label: "Araçlar" },
    { icon: ListCheck, label: "Görevler" },
    { icon: PieChart, label: "Analizler" },
    { icon: Settings, label: "Ayarlar" },
  ];
  const highlights = [
    { icon: Megaphone, text: "Yeni bir pazarlama kampanyası oluşturun." },
    { icon: Monitor, text: "Web sitenizi yayına alın." },
    { icon: Users, text: "Müşteri analizlerinizi inceleyin." },
  ];
  return (
    <div className={`overflow-hidden rounded-[18px] border border-white/70 bg-white/55 shadow-[0_30px_70px_-35px_rgba(60,30,40,0.35)] backdrop-blur ${className}`} aria-label="FABRO paneli, örnek görünüm" role="img">
      <div className="grid h-full grid-cols-[52px_1fr] sm:grid-cols-[176px_1fr]">
        <aside className="bg-[#141213] px-2 py-5 text-paper sm:px-4">
          <p className="px-2 font-display text-[1.15rem] font-medium uppercase tracking-[0.06em]"><span className="sm:hidden">F</span><span className="hidden sm:inline">Fabro</span></p>
          <ul className="mt-6 space-y-1">
            {nav.map(({ icon: Icon, label, active }) => (
              <li key={label} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.75rem] ${active ? "bg-white/10 text-paper" : "text-paper/60"}`}>
                <Icon size={15} className="shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </li>
            ))}
          </ul>
        </aside>
        <div className="p-4 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[1.05rem] font-medium text-ink sm:text-[1.2rem]">Merhaba, Ali Ege 👋</p>
              <p className="mt-0.5 text-[0.72rem] text-mute">İşini büyütme yolculuğunda harika bir adım daha attın!</p>
            </div>
            <div className="flex items-center gap-3 text-mute">
              <Bell size={16} />
              <span className="grid size-7 place-items-center rounded-full bg-lav-soft text-[0.62rem] font-semibold text-lav-deep">AE</span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-[1.35fr_1fr]">
            <div className="rounded-xl border border-white/80 bg-white/70 p-3.5">
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[0.7rem] font-medium text-ink-2">İşletme Gelişim Oranı</p>
                  <p className="mt-1 font-sans text-[1.6rem] font-semibold leading-none tracking-tight">%78</p>
                  <div className="mt-3 h-1.5 rounded-full bg-lav-mist">
                    <div className="h-full w-[78%] rounded-full bg-lav" />
                  </div>
                  <p className="mt-1.5 text-right text-[0.6rem] text-faint">Hedef: %100</p>
                </div>
                <svg viewBox="0 0 120 60" className="hidden h-16 w-28 shrink-0 min-[420px]:block" aria-hidden>
                  <defs>
                    <linearGradient id="dm-area" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#6c4fa0" stopOpacity="0.28" />
                      <stop offset="1" stopColor="#6c4fa0" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M0 50 L15 44 L28 47 L42 36 L56 39 L70 28 L84 31 L98 18 L112 12 L120 6 V60 H0Z" fill="url(#dm-area)" />
                  <path d="M0 50 L15 44 L28 47 L42 36 L56 39 L70 28 L84 31 L98 18 L112 12 L120 6" fill="none" stroke="#6c4fa0" strokeWidth="1.6" />
                </svg>
              </div>
            </div>
            <div className="relative hidden min-h-[8.5rem] overflow-hidden rounded-xl bg-ink sm:block lg:row-span-2">
              <Image src={curve} alt="" fill sizes="240px" className="object-cover opacity-70 grayscale" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5 text-paper">
                <p className="text-[0.85rem] font-medium leading-snug">İşini Büyütmek İçin Doğru Araçlar</p>
                <p className="mt-2 flex items-center gap-1.5 text-[0.68rem] text-paper/80">
                  Şimdi Keşfet <ArrowRight size={12} />
                </p>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[0.75rem] font-medium">Öne Çıkanlar</p>
                <p className="flex items-center gap-1 text-[0.65rem] text-lav">
                  Tümünü Gör <ArrowRight size={11} />
                </p>
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {highlights.map(({ icon: Icon, text }) => (
                  <li key={text} className="rounded-lg border border-white/80 bg-white/70 p-2.5">
                    <Icon size={15} className="text-lav" />
                    <p className="mt-1.5 text-[0.6rem] leading-snug text-ink-2">{text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
