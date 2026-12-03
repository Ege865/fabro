import { Check, Spark } from "@/components/ui/icons";

/**
 * A faithful, static rendering of the real /panel workspace with an example
 * business. Built in HTML (not a screenshot) so it stays sharp and accessible.
 */
const stages = ["Kendini tanıt", "İş modeli", "İşini oluştur", "Marka & dijital", "Müşteriler", "Büyüme"];
const tasks = [
  { t: "Instagram işletme hesabını aç", done: true },
  { t: "3 rakibin fiyat listesini kaydet", done: true },
  { t: "İlk 12 ürünün fotoğraf çekimini planla", done: false, due: "Cuma" },
  { t: "Kargo firmalarından teklif al", done: false, due: "Pzt" },
];

export function ProductPreview() {
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-[14px] border border-line bg-paper shadow-[0_1px_0_rgba(0,0,0,0.02),0_30px_80px_-40px_rgba(40,30,20,0.35)]">
        {/* window bar */}
        <div className="flex items-center gap-3 border-b border-line-soft px-4 py-3">
          <div className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-stone-deep" />
            <span className="size-2.5 rounded-full bg-stone-deep" />
            <span className="size-2.5 rounded-full bg-stone-deep" />
          </div>
          <span className="mx-auto font-mono text-[0.68rem] text-faint">fabro.app/panel</span>
        </div>

        <div className="grid md:grid-cols-[190px_1fr]">
          {/* sidebar */}
          <aside className="hidden border-r border-line-soft p-4 md:block" aria-hidden>
            <p className="font-display text-[0.95rem] font-semibold uppercase tracking-[0.14em]">Fabro</p>
            <div className="mt-5 rounded-lg border border-line-soft bg-ivory/60 p-2.5">
              <p className="text-[0.72rem] font-medium">Kil &amp; Fırın</p>
              <p className="text-[0.62rem] text-mute">E-ticaret · Aşama 4/6</p>
            </div>
            <ul className="mt-5 space-y-0.5 text-[0.72rem] text-ink-2">
              {["Genel bakış", "İş ortağı", "Pazar araştırması", "İş planı", "Marka stüdyosu", "Web stüdyosu", "Pazarlama", "Satış", "Yönetim"].map((x, i) => (
                <li key={x} className={`relative rounded-md px-2 py-1.5 ${i === 0 ? "bg-ivory font-medium text-ink" : ""}`}>
                  {i === 0 && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded bg-lav" />}
                  {x}
                </li>
              ))}
            </ul>
          </aside>

          {/* main */}
          <div className="p-5 sm:p-7">
            <p className="eyebrow">Perşembe · Aşama 4 / 6</p>
            <h4 className="display mt-2 text-[1.7rem] sm:text-[2rem]">İyi akşamlar, Elif.</h4>

            <div className="mt-5 flex gap-1" aria-label="İş kurma yolculuğu: 6 aşamanın 3'ü tamamlandı">
              {stages.map((s, i) => (
                <div key={s} className="flex-1">
                  <div className={`h-1 rounded-full ${i < 3 ? "bg-ink" : i === 3 ? "bg-lav" : "bg-line"}`} />
                  <p className={`mt-1.5 hidden truncate text-[0.6rem] sm:block ${i === 3 ? "text-ink" : "text-faint"}`}>{s}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
              <div className="rounded-xl bg-ink p-5 text-paper">
                <p className="eyebrow !text-paper/50">Sıradaki adım</p>
                <p className="display mt-2 text-[1.35rem] leading-tight">Web sitesi metinlerini hazırla</p>
                <p className="mt-2 text-[0.78rem] leading-relaxed text-paper/65">
                  Marka sesin belli. Ürün açıklamalarını ve SEO başlıklarını aynı sesle yazalım.
                </p>
                <span className="btn btn-paper btn-sm mt-4 !h-8 !text-[0.75rem]">Başla →</span>
              </div>

              <div className="rounded-xl border border-line-soft p-4">
                <p className="eyebrow">Görevler</p>
                <ul className="mt-3 space-y-2.5">
                  {tasks.map((t) => (
                    <li key={t.t} className="flex items-start gap-2.5 text-[0.75rem]">
                      <span className={`mt-px grid size-3.5 shrink-0 place-items-center rounded-[4px] border ${t.done ? "border-ink bg-ink text-paper" : "border-stone-deep"}`}>
                        {t.done && <Check size={10} />}
                      </span>
                      <span className={t.done ? "text-faint line-through" : "text-ink-2"}>{t.t}</span>
                      {t.due && <span className="ml-auto font-mono text-[0.6rem] text-faint">{t.due}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-xl border border-lav-soft bg-lav-mist p-4">
              <Spark size={16} className="mt-0.5 shrink-0 text-lav" />
              <p className="text-[0.78rem] leading-relaxed text-ink-2">
                <span className="font-medium text-ink">İş ortağın: </span>
                Geçen hafta kupaları ₺420&apos;den satmaya karar vermiştik. Kargo teklifleri gelince birim kârını yeniden hesaplayalım mı?
              </p>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center font-mono text-[0.68rem] uppercase tracking-[0.12em] text-faint">Örnek çalışma alanı · Kil &amp; Fırın, el yapımı seramik</p>
    </div>
  );
}
