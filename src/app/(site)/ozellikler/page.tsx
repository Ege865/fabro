import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { ArrowRight } from "@/components/ui/icons";
import { modules, type ModuleId } from "@/config/modules";

export const metadata: Metadata = {
  title: "Özellikler",
  description: "İş fikri keşfi, pazar araştırması, iş planı, marka stüdyosu, web stüdyosu, pazarlama, satış asistanı ve iş yönetimi — tek bağlamda.",
};

const features: Record<ModuleId, string[]> = {
  kesif: ["Başlangıç bütçesi, ilgi alanları, yetenekler, deneyim", "Günlük zaman, hedef, risk tercihi, iş modeli tercihi", "Her fikir için gelir modeli, maliyet ve gider kalemleri", "Rekabet, zorluk ve risk seviyesi", "İlk yapılacaklar ve doğrulanacak varsayımlar"],
  pazar: ["Pazar analizi ve trendler", "Doğrudan ve dolaylı rakipler", "Hedef kitle ve müşteri personaları", "SWOT ve konumlandırma", "Fiyatlandırma araştırması", "Kurucu ve Büyüme'de güncel web kaynaklarıyla"],
  plan: ["Yönetici özeti, iş modeli, değer önerisi", "Hedef pazar ve müşteri profili", "Gelir modeli ve gider yapısı, başabaş", "Pazarlama ve satış stratejisi", "İlk 90 gün ve büyüme hedefleri", "Risk analizi · düzenle · Markdown/PDF olarak indir"],
  marka: ["İsim ve slogan önerileri", "Marka karakteri ve ses tonu", "Marka hikâyesi", "Renk paleti ve tipografi", "Logo konseptleri", "Marka rehberi ve tescil kontrol listesi"],
  web: ["Site haritası ve landing page metinleri", "Ürün ve hizmet açıklamaları", "SEO başlıkları ve meta açıklamaları", "Blog fikirleri", "Sosyal medya profili metinleri", "Gerekli yasal sayfalar listesi"],
  pazarlama: ["Bütçene uygun kanal seçimi", "İçerik sütunları ve iki haftalık takvim", "Reklam fikirleri", "Kampanya planı ve ölçütler", "E-posta metinleri", "İYS, KVKK ve reklam etiketi uyumu"],
  satis: ["İdeal müşteri profilleri ve sinyaller", "Müşteri bulma stratejileri", "Kişisel ulaşma mesajları", "Teklif şablonu ve paket fiyatları", "İtiraz yanıtları ve takip mesajları", "Satış görüşmesi hazırlığı"],
  yonetim: ["Gelir ve gider kaydı", "Kârlılık ve marj hesabı", "Fiyatlandırma hesaplayıcı", "Hedefler ve ilerleme", "Görevler ve tamamlanan işler", "Yalnızca senin verinle — sahte grafik yok"],
};

export default function FeaturesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Özellikler"
        title={
          <>
            Sekiz modül, <span className="italic font-normal">tek</span> bağlam.
          </>
        }
        lead={<p>Modüller birbirini bilir. Pazar araştırmasındaki hedef kitle iş planına, marka sesi web metinlerine, paket fiyatların satış mesajlarına taşınır. Hiçbir bilgiyi iki kez girmezsin.</p>}
      />

      <div className="mx-auto max-w-[1240px] px-4 pb-28 sm:px-6 lg:px-10 lg:pb-40">
        <div className="grid gap-12 lg:grid-cols-12">
          <nav aria-label="Modüller" className="hidden lg:col-span-3 lg:block">
            <ul className="sticky top-28 space-y-1 border-l border-line">
              {modules.map((m) => (
                <li key={m.id}>
                  <a href={`#${m.id}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-[0.9rem] text-mute transition-colors hover:border-ink hover:text-ink">
                    {m.name}
                  </a>
                </li>
              ))}
              <li>
                <a href="#ortak" className="-ml-px block border-l border-transparent py-1.5 pl-4 text-[0.9rem] text-mute transition-colors hover:border-ink hover:text-ink">
                  AI İş Ortağı
                </a>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-9">
            {modules.map((m, i) => (
              <section key={m.id} id={m.id} className="scroll-mt-28 border-t border-line py-14 first:border-t-ink first:pt-10" data-reveal>
                <div className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:gap-12">
                  <div>
                    <p className="font-mono text-[0.72rem] text-faint">{String(i + 1).padStart(2, "0")} · Aşama {m.stage}</p>
                    <h2 className="display mt-3 text-[clamp(1.9rem,3.2vw,2.6rem)]">{m.name}</h2>
                    <p className="mt-4 text-[1rem] leading-relaxed text-ink-2">{m.description}</p>
                    <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-lav-mist px-3 py-1 text-[0.78rem] text-lav-deep">Çıktı: {m.produces}</p>
                  </div>
                  <ul className="grid content-start gap-0 text-[0.925rem]">
                    {features[m.id].map((f) => (
                      <li key={f} className="flex gap-3 border-b border-line-soft py-3 text-ink-2 last:border-b-0">
                        <span className="mt-[0.55rem] size-1 shrink-0 rounded-full bg-ink" aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ))}

            <section id="ortak" className="scroll-mt-28 mt-6 rounded-[14px] bg-ink p-8 text-paper sm:p-12" data-reveal>
              <p className="eyebrow !text-paper/45">FABRO&apos;nun kalbi</p>
              <h2 className="display mt-4 text-[clamp(2.2rem,4.4vw,3.4rem)]">AI İş Ortağı</h2>
              <div className="mt-8 grid gap-10 md:grid-cols-2">
                <div>
                  <h3 className="text-[0.95rem] font-medium">Hatırladıkları</h3>
                  <p className="mt-3 text-[0.925rem] leading-relaxed text-paper/65">
                    Seçtiğin fikir, işletme adın, marka kimliğin, hedef kitlen, bütçen, iş planın, önceki kararların, tamamladığın görevler, hedeflerin, belgelerin ve aşaman.
                  </p>
                </div>
                <div>
                  <h3 className="text-[0.95rem] font-medium">Yapabildikleri</h3>
                  <p className="mt-3 text-[0.925rem] leading-relaxed text-paper/65">
                    Görev oluşturur ve tamamlar, hedef kaydeder, kararlarını hafızaya yazar, metin ve şablonları belge olarak kaydeder, işletme bilgilerini günceller, seni doğru modüle yönlendirir.
                  </p>
                </div>
              </div>
              <Link href="/kayit" className="btn btn-paper mt-10">
                İş ortağınla tanış <ArrowRight className="arrow" size={16} />
              </Link>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
