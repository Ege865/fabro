import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkspace } from "@/server/auth";
import { aiStatus } from "@/server/ai";
import { getDocumentByType } from "@/server/data";
import { AiNotice, EmptyState, PageHead } from "@/components/panel/bits";
import { DocumentView } from "@/components/panel/document-view";
import { GenerateBar } from "@/components/panel/generate-bar";
import { isGeneratorId, moduleBySlug } from "@/config/modules";
import { creditCost, planAllows, plans, purchasablePlans } from "@/config/plans";
import { relativeTime } from "@/lib/format";
import { ArrowRight } from "@/components/ui/icons";

export async function generateMetadata({ params }: PageProps<"/panel/[modul]">): Promise<Metadata> {
  const { modul } = await params;
  return { title: moduleBySlug(modul)?.name ?? "Modül" };
}

const sections: Record<string, string[]> = {
  pazar: ["Pazar ve trendler", "Rakip tablosu", "Hedef kitle ve personalar", "SWOT", "Konumlandırma", "Fiyat aralığı", "Bu hafta doğrulanacaklar"],
  plan: ["Yönetici özeti", "İş modeli ve değer önerisi", "Gelir ve gider yapısı", "Başabaş noktası", "Pazarlama ve satış", "İlk 90 gün", "Riskler ve varsayımlar"],
  marka: ["İsim ve slogan", "Karakter ve ses tonu", "Marka hikâyesi", "Renk paleti", "Tipografi", "Logo konseptleri", "Kontrol listesi"],
  web: ["Ana sayfa girişi", "Landing page bölümleri", "Ürün ve hizmet metinleri", "SEO başlık ve açıklamaları", "Blog fikirleri", "Sosyal medya profilleri"],
  pazarlama: ["Kanal stratejisi", "İçerik sütunları", "İki haftalık takvim", "Reklam fikirleri", "Kampanya", "E-postalar", "Uyum notları"],
  satis: ["İdeal müşteri", "Müşteri bulma", "Ulaşma mesajları", "Paketler ve fiyat", "Teklif şablonu", "İtirazlar", "Takip ve görüşme hazırlığı"],
};

export default async function ModulePage({ params }: PageProps<"/panel/[modul]">) {
  const { modul } = await params;
  const meta = moduleBySlug(modul);
  if (!meta || !isGeneratorId(meta.id)) notFound();
  const id = meta.id;

  const { user, business } = await getWorkspace();
  const allowed = planAllows(user.plan, id);
  const doc = business ? getDocumentByType(business.id, id) : null;
  const cost = creditCost[id] + (id === "pazar" && aiStatus().research ? creditCost.pazarResearch : 0);

  const disabledReason = !aiStatus().configured
    ? "Yapay zekâ bağlantısı yapılandırılmadı."
    : user.credits < cost
      ? `Bu işlem ${cost} kredi gerektiriyor; ${user.credits} kredin var.`
      : undefined;

  return (
    <div>
      <AiNotice />
      <PageHead eyebrow={`${meta.short} · Aşama ${meta.stage}`} title={meta.name} lead={<p>{meta.description}</p>} />

      {!business ? (
        <EmptyState title="Önce fikrini seç." body={`${meta.name}, seçtiğin iş fikri üzerine kurulur. Kısa bir keşifle başlayalım.`} href="/panel/kesif" cta="Fikir keşfine git" />
      ) : !allowed ? (
        <div className="rounded-[14px] bg-ink p-8 text-paper sm:p-10">
          <p className="eyebrow !text-paper/50">{plans[user.plan].name} paketinde yok</p>
          <p className="display mt-3 text-[2rem]">{meta.name}, {purchasablePlans.find((p) => planAllows(p.id, id))?.name ?? "üst"} paketiyle açılır.</p>
          <p className="mt-3 max-w-[46ch] text-paper/65">Marka, web, pazarlama ve satış stüdyoları işini kurup ilk müşterilerine ulaşman için tasarlandı.</p>
          <Link href="/panel/abonelik" className="btn btn-paper mt-7">
            Paketleri gör <ArrowRight className="arrow" size={16} />
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          <GenerateBar module={id} cost={cost} hasDocument={!!doc} disabledReason={disabledReason} />
          {doc ? (
            <DocumentView id={doc.id} title={doc.title} version={doc.version} updatedLabel={relativeTime(doc.updatedAt)} blocks={doc.blocks} />
          ) : (
            <div className="grid gap-6 rounded-[14px] border border-dashed border-line p-6 sm:p-10 md:grid-cols-[1fr_1.2fr]">
              <div>
                <p className="display text-[1.8rem]">Henüz oluşturulmadı.</p>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-mute">
                  {business.name} için hazırlanacak. Profilin, seçtiğin fikir ve önceki belgelerin otomatik olarak kullanılır; aynı bilgileri tekrar girmen gerekmez.
                </p>
              </div>
              <ol className="grid content-start gap-0 text-[0.9rem]">
                {sections[id].map((s, i) => (
                  <li key={s} className="flex gap-4 border-b border-line-soft py-2.5 last:border-b-0">
                    <span className="font-mono text-[0.72rem] text-faint">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-ink-2">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
