import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { ArrowRight } from "@/components/ui/icons";
import { steps } from "@/content/tr";

export const metadata: Metadata = {
  title: "Nasıl Çalışır",
  description: "FABRO ile fikrinden ilk müşterine altı adım: kendini tanıt, iş modelini keşfet, işini oluştur, markanı kur, müşterilerini bul, işini büyüt.",
};

/** What the user brings vs. what FABRO hands back, per step. */
const detail: Record<string, { you: string[]; fabro: string[] }> = {
  "01": {
    you: ["Başlangıç bütçen", "Günde ayırabileceğin süre", "Yeteneklerin ve ilgi alanların", "Hedefin ve risk tercihin"],
    fabro: ["Girişimci profilin", "Sana uymayan modellerin baştan elenmesi"],
  },
  "02": {
    you: ["Fikirleri karşılaştırmak", "Birini seçmek"],
    fabro: ["3 kişisel iş fikri", "Maliyet, gider, rekabet, zorluk, risk", "İlk iki haftanın görevleri", "Doğrulanması gereken varsayımlar"],
  },
  "03": {
    you: ["İstersen ek notlar ve kısıtlar", "Taslağı düzenlemek"],
    fabro: ["Pazar ve rakip analizi", "Personalar, SWOT, konumlandırma", "Fiyat aralıkları", "Dışa aktarılabilir iş planı"],
  },
  "04": {
    you: ["Beğendiğin ismi ve tonu seçmek"],
    fabro: ["İsim ve slogan önerileri", "Ses tonu, renkler, tipografi", "Logo konseptleri", "Landing page, SEO ve sosyal medya metinleri"],
  },
  "05": {
    you: ["Paylaşmak, ulaşmak, görüşmek"],
    fabro: ["Kanal stratejisi ve içerik takvimi", "Kampanya ve e-posta metinleri", "Ulaşma mesajları ve teklif şablonu", "İtiraz yanıtları ve takip mesajları"],
  },
  "06": {
    you: ["Gelir ve giderlerini girmek", "Hedef koymak"],
    fabro: ["Kârlılık ve fiyat hesapları", "Hedef ve görev takibi", "Rakamlarına göre sıradaki adım"],
  },
};

export default function HowItWorksPage() {
  return (
    <>
      <PageIntro
        eyebrow="Nasıl çalışır"
        title={
          <>
            Altı adım.
            <br />
            <span className="text-mute">Her biri gerçek bir çıktıyla biter.</span>
          </>
        }
        lead={<p>Her adımda ne yapacağını ve FABRO&apos;nun senin için ne hazırlayacağını baştan bilirsin. Adımlar sırayla ilerler ama istediğin an geri dönüp güncelleyebilirsin.</p>}
      />

      <div className="mx-auto max-w-[1240px] px-4 pb-28 sm:px-6 lg:px-10 lg:pb-40">
        {steps.map((s, i) => {
          const d = detail[s.n];
          const flip = i % 2 === 1;
          return (
            <section key={s.n} className="grid gap-10 border-t border-line py-16 lg:grid-cols-12 lg:gap-8 lg:py-24" aria-labelledby={`adim-${s.n}`}>
              <div className={`lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8" : ""}`} data-reveal>
                <span className="font-display text-[clamp(5rem,12vw,9.5rem)] font-normal leading-[0.8] tracking-[-0.04em] text-stone-deep">{s.n}</span>
                <h2 id={`adim-${s.n}`} className="display mt-6 text-[clamp(2rem,3.6vw,3rem)]">{s.title}</h2>
                <p className="mt-5 max-w-[40ch] text-[1rem] leading-relaxed text-ink-2">{s.body}</p>
                <p className="mt-6 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-faint">Süre · {s.time}</p>
              </div>
              <div className={`grid gap-px self-end overflow-hidden rounded-[12px] border border-line bg-line sm:grid-cols-2 lg:col-span-6 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`} data-reveal>
                <div className="bg-ivory p-6 sm:p-7">
                  <p className="eyebrow">Sen</p>
                  <ul className="mt-4 space-y-2.5 text-[0.925rem] text-ink-2">
                    {d.you.map((x) => (
                      <li key={x} className="flex gap-2.5"><span className="text-faint">—</span>{x}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-paper p-6 sm:p-7">
                  <p className="eyebrow !text-lav">FABRO</p>
                  <ul className="mt-4 space-y-2.5 text-[0.925rem] text-ink">
                    {d.fabro.map((x) => (
                      <li key={x} className="flex gap-2.5"><span className="text-lav">+</span>{x}</li>
                    ))}
                  </ul>
                  <p className="mt-6 border-t border-line-soft pt-4 text-[0.8rem] text-mute">Çıktı: <span className="text-ink">{s.output}</span></p>
                </div>
              </div>
            </section>
          );
        })}

        <section className="border-t border-ink pt-16 lg:pt-24" data-reveal>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <h2 className="display text-[clamp(2.2rem,4.4vw,3.6rem)] lg:col-span-7">Ve tüm bu süre boyunca, yanında bir iş ortağı.</h2>
            <div className="lg:col-span-5">
              <p className="text-[1rem] leading-relaxed text-ink-2">
                Her adımda iş ortağına danışabilirsin. Önceki adımlarda ne kararlaştırdığını bilir; görev açar, belge hazırlar, seni bir sonraki adıma taşır.
              </p>
              <Link href="/kayit" className="btn btn-ink mt-7">
                İlk adımı at <ArrowRight className="arrow" size={16} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
