import type { Metadata } from "next";
import { PageIntro } from "@/components/site/page-intro";
import { Pricing } from "@/components/site/pricing";
import { Faq } from "@/components/site/faq";
import { Check, Minus } from "@/components/ui/icons";
import { creditCost, plans } from "@/config/plans";

export const metadata: Metadata = {
  title: "Paketler",
  description: "FABRO paketleri: Keşif, Kurucu ve Büyüme. Ücretsiz deneme hesabıyla başla.",
};

type Cell = boolean | string;
const rows: { group: string; items: { label: string; values: [Cell, Cell, Cell] }[] }[] = [
  {
    group: "İşini kur",
    items: [
      { label: "İş fikri keşfi", values: [true, true, true] },
      { label: "Pazar araştırması", values: [true, true, true] },
      { label: "Güncel web kaynaklı araştırma", values: [false, true, true] },
      { label: "Düzenlenebilir iş planı", values: [true, true, true] },
      { label: "Marka stüdyosu", values: [false, true, true] },
      { label: "Web stüdyosu", values: [false, true, true] },
    ],
  },
  {
    group: "Müşteri bul ve büyü",
    items: [
      { label: "Pazarlama stüdyosu", values: [false, true, true] },
      { label: "Satış asistanı", values: [false, true, true] },
      { label: "İş yönetimi (gelir-gider, hedefler)", values: [true, true, true] },
      { label: "AI iş ortağı", values: [true, true, true] },
    ],
  },
  {
    group: "Kapasite",
    items: [
      { label: "Aylık AI kredisi", values: [String(plans.kesif.credits), String(plans.kurucu.credits), "2.000"] },
      { label: "İşletme alanı", values: ["1", "1", "3"] },
      { label: "Destek", values: ["E-posta", "E-posta", "Öncelikli"] },
    ],
  },
];

const billingFaq = [
  {
    q: "Deneme hesabında neler var?",
    a: `Kayıt olduğunda ${plans.deneme.credits} AI kredisi tanımlanır ve tüm modülleri deneyebilirsin. Kredi kartı istenmez. Kredilerin bittiğinde belgelerin ve görevlerin kalır; devam etmek için bir paket seçersin.`,
  },
  {
    q: "Krediler nasıl harcanır?",
    a: `İş ortağına bir mesaj ${creditCost.partnerMessage}, iş fikri keşfi ${creditCost.kesif}, pazar araştırması ${creditCost.pazar} (web araştırmasıyla +${creditCost.pazarResearch}), iş planı ${creditCost.plan}, diğer stüdyolar ${creditCost.marka} kredi kullanır. Başarısız olan bir işlemin kredisi otomatik iade edilir.`,
  },
  {
    q: "Paketimi değiştirebilir veya iptal edebilir miyim?",
    a: "Evet. Yükseltme hemen geçerli olur; düşürme ve iptal dönem sonunda uygulanır. İptal ettiğinde verilerin silinmez, dilediğinde dışa aktarabilirsin.",
  },
  {
    q: "Fatura kesiliyor mu?",
    a: "Evet, tüm ödemeler için e-fatura/e-arşiv fatura düzenlenir. Fiyatlara KDV dahildir.",
  },
];

export default function PricingPage() {
  return (
    <>
      <PageIntro
        eyebrow="Paketler"
        title={
          <>
            Önce dene.
            <br />
            <span className="text-mute">Sonra işini kur.</span>
          </>
        }
        lead={<p>Ücretsiz deneme hesabıyla fikrini bul. İşini kurmaya hazır olduğunda, ihtiyacın olan araçları açan paketi seç. İstediğin zaman değiştir ya da iptal et.</p>}
      />

      <section className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
        <Pricing />
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-24 sm:px-6 lg:px-10 lg:py-32" aria-labelledby="karsilastirma">
        <h2 id="karsilastirma" className="display text-[clamp(2rem,3.6vw,3rem)]" data-reveal>Ayrıntılı karşılaştırma</h2>
        <div className="mt-10 overflow-x-auto" data-reveal>
          <table className="w-full min-w-[640px] border-collapse text-[0.925rem]">
            <thead>
              <tr className="border-b border-ink text-left">
                <th className="py-4 pr-4 font-normal text-mute">Özellik</th>
                {(["kesif", "kurucu", "buyume"] as const).map((p) => (
                  <th key={p} className={`w-[18%] py-4 text-center font-display text-[1.3rem] font-medium ${p === "kurucu" ? "text-lav-deep" : ""}`}>
                    {plans[p].name}
                  </th>
                ))}
              </tr>
            </thead>
            {rows.map((g) => (
              <tbody key={g.group}>
                <tr>
                  <th colSpan={4} className="pb-2 pt-8 text-left">
                    <span className="eyebrow">{g.group}</span>
                  </th>
                </tr>
                {g.items.map((r) => (
                  <tr key={r.label} className="border-b border-line-soft">
                    <td className="py-3.5 pr-4 text-ink-2">{r.label}</td>
                    {r.values.map((v, i) => (
                      <td key={i} className={`py-3.5 text-center ${i === 1 ? "bg-lav-mist/60" : ""}`}>
                        {typeof v === "string" ? (
                          <span className="tabular-nums">{v}</span>
                        ) : v ? (
                          <Check size={17} className="mx-auto text-ink" aria-label="Var" />
                        ) : (
                          <Minus size={17} className="mx-auto text-stone-deep" aria-label="Yok" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 pb-28 sm:px-6 lg:px-10 lg:pb-40" aria-labelledby="odeme-sss">
        <div className="grid gap-10 lg:grid-cols-12">
          <h2 id="odeme-sss" className="display text-[clamp(2rem,3.6vw,3rem)] lg:col-span-4" data-reveal>Ödeme ve krediler</h2>
          <div className="lg:col-span-8" data-reveal>
            <Faq items={billingFaq} />
          </div>
        </div>
      </section>
    </>
  );
}
