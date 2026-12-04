import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getWorkspace } from "@/server/auth";
import { aiStatus } from "@/server/ai";
import { getDocumentByType, listTasks } from "@/server/data";
import { AiNotice } from "@/components/panel/bits";
import { Card, EmptyNote, ModuleHero } from "@/components/panel/kit";
import { GenerateAction } from "@/components/panel/generate-action";
import { BrandView, MarketingView, MarketView, PlanView, SalesView, WebView } from "@/components/panel/module-views";
import { BrandCardVisual, ChartVisual, LaptopVisual, PawnVisual, PhotoVisual, SocialVisual } from "@/components/panel/visuals";
import { ArrowRight } from "@/components/ui/icons";
import { Pipeline } from "@/components/panel/pipeline";
import { SiteSettings } from "@/components/panel/site-settings";
import { getSite, listLeads, slugify } from "@/server/ops";
import { PlanToTasks, CalendarToTasks } from "@/components/panel/import-tasks";
import { isGeneratorId, moduleBySlug, type GeneratorId } from "@/config/modules";
import { creditCost, planAllows, plans, purchasablePlans } from "@/config/plans";
import type { BrandKit, BusinessPlan, MarketingPlan, MarketResearch, SalesKit, WebsiteKit } from "@/server/ai/schemas";

export async function generateMetadata({ params }: PageProps<"/panel/[modul]">): Promise<Metadata> {
  const { modul } = await params;
  return { title: moduleBySlug(modul)?.name ?? "Modül" };
}

const hero: Record<GeneratorId, { title: string; titleDone?: string; sub: string; cta: string; tabs: string[]; visual: (brand: string) => ReactNode }> = {
  pazar: {
    title: "Seçtiğin fikir için pazarı analiz edelim.",
    titleDone: "Seçtiğin fikir için detaylı pazar analizi hazır.",
    sub: "Pazarın mevcut durumunu ve fırsatlarını inceleyerek bilinçli kararlar al.",
    cta: "Analizi Başlat",
    tabs: ["Genel Bakış", "Rakip Analizi", "Hedef Kitle", "SWOT"],
    visual: () => <ChartVisual />,
  },
  plan: {
    title: "İş planını oluşturalım.",
    sub: "İş fikrine özel, adım adım uygulanabilir bir iş planı hazırla.",
    cta: "Plan Oluştur",
    tabs: ["Özet", "Strateji", "Finansal Plan", "Yol Haritası"],
    visual: () => <PhotoVisual variant="curve" />,
  },
  marka: {
    title: "Markanı birlikte tasarlayalım.",
    sub: "İşine en uygun marka kimliğini oluştur, her adımda fark yarat.",
    cta: "Marka Oluştur",
    tabs: ["Logo Önerileri", "Renk Paleti", "Sloganlar", "Marka Rehberi"],
    visual: (brand) => <BrandCardVisual name={brand} />,
  },
  web: {
    title: "Dijital varlığını oluştur.",
    sub: "İşine özel web sitesi içerikleri ve dijital materyaller hazırla.",
    cta: "İçerik Oluştur",
    tabs: ["Web Sitesi İçeriği", "Blog Yazıları", "SEO Önerileri"],
    visual: () => <LaptopVisual />,
  },
  pazarlama: {
    title: "Pazarlama stratejini oluşturalım.",
    sub: "Hedef kitlene en uygun pazarlama planını ve içeriklerini hazırla.",
    cta: "Plan Oluştur",
    tabs: ["İçerik Takvimi", "Reklam Önerileri", "Kampanyalar"],
    visual: () => <SocialVisual />,
  },
  satis: {
    title: "İlk müşterilerini bulmana yardımcı olalım.",
    sub: "Etkili satış stratejileri ve hazır iletişim metinleriyle daha fazla müşteri kazan.",
    cta: "Asistanı Aç",
    tabs: ["Müşteri Profilleri", "Satış Mesajları", "Teklifler"],
    visual: () => <PawnVisual />,
  },
};

export default async function ModulePage({ params }: PageProps<"/panel/[modul]">) {
  const { modul } = await params;
  const meta = moduleBySlug(modul);
  if (!meta || !isGeneratorId(meta.id)) notFound();
  const id = meta.id;
  const h = hero[id];

  const { user, business } = await getWorkspace();
  const allowed = planAllows(user.plan, id);
  const doc = business ? getDocumentByType(business.id, id) : null;
  const brandDoc = business ? getDocumentByType(business.id, "marka") : null;
  const brandName = (brandDoc?.content as BrandKit | undefined)?.recommendedName ?? business?.name ?? "Nova";
  const status = aiStatus();
  const cost = creditCost[id] + (id === "pazar" && status.research ? creditCost.pazarResearch : 0);
  const disabledReason = !status.configured
    ? "Yapay zekâ bağlantısı yapılandırılmadı."
    : user.credits < cost
      ? `Bu işlem ${cost} kredi gerektiriyor; ${user.credits} kredin var.`
      : undefined;

  let action: ReactNode = null;
  if (!business) {
    action = (
      <Link href="/panel/kesif" className="btn btn-plum h-11 px-5 text-[0.875rem]">
        Önce fikrini seç <ArrowRight className="arrow" size={15} />
      </Link>
    );
  } else if (!allowed) {
    const unlock = purchasablePlans.find((p) => planAllows(p.id, id))?.name ?? "üst";
    action = (
      <Link href="/panel/abonelik" className="btn btn-plum h-11 px-5 text-[0.875rem]">
        {unlock} paketiyle aç <ArrowRight className="arrow" size={15} />
      </Link>
    );
  } else {
    action = <GenerateAction module={id} label={h.cta} cost={cost} hasDocument={!!doc} disabledReason={disabledReason} />;
  }

  let body: ReactNode;
  if (!business) {
    body = <EmptyNote>{meta.name}, seçtiğin iş fikri üzerine kurulur. Fikir keşfiyle başlayalım.</EmptyNote>;
  } else if (!allowed) {
    body = <EmptyNote>{meta.name}, {plans[user.plan].name} paketinde yok.</EmptyNote>;
  } else if (!doc) {
    body = (
      <Card className="p-5 sm:p-6">
        <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-line-soft">
          {h.tabs.map((t, i) => (
            <span key={t} className={`relative shrink-0 px-4 py-3.5 text-[0.88rem] ${i === 0 ? "font-medium text-ink" : "text-faint"}`}>
              {t}
              {i === 0 && <span className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-ink" />}
            </span>
          ))}
        </div>
        <div className="pt-6">
          <EmptyNote>
            {business.name} için {meta.produces.toLocaleLowerCase("tr-TR")} henüz oluşturulmadı. Yukarıdaki “{h.cta}” düğmesiyle başlat; profilin, seçtiğin fikir ve önceki belgelerin otomatik kullanılır.
          </EmptyNote>
        </div>
      </Card>
    );
  } else {
    const c = doc.content;
    body =
      id === "pazar" ? <MarketView d={c as MarketResearch} docId={doc.id} />
      : id === "plan" ? <PlanView d={c as BusinessPlan} docId={doc.id} tasks={listTasks(business.id)} />
      : id === "marka" ? <BrandView d={c as BrandKit} docId={doc.id} />
      : id === "web" ? <WebView d={c as WebsiteKit} docId={doc.id} brand={brandName} />
      : id === "pazarlama" ? <MarketingView d={c as MarketingPlan} docId={doc.id} />
      : <SalesView d={c as SalesKit} docId={doc.id} />;
  }

  // Operational tools that work with or without an AI document.
  let ops: ReactNode = null;
  if (business && id === "satis") {
    ops = (
      <Card className="p-5 sm:p-6">
        <Pipeline leads={listLeads(business.id)} />
      </Card>
    );
  }
  if (business && id === "web") {
    const site = getSite(business.id);
    ops = (
      <Card className="p-5 sm:p-6">
        <SiteSettings slug={site?.slug ?? slugify(brandName)} published={site?.published ?? false} email={site?.contactEmail ?? ""} ready={!!doc} />
      </Card>
    );
  }
  let importer: ReactNode = null;
  if (business && doc && id === "plan") {
    const plan = doc.content as BusinessPlan;
    importer = <PlanToTasks phases={plan.launchPhases} />;
  }
  if (business && doc && id === "pazarlama") {
    const mk = doc.content as MarketingPlan;
    importer = <CalendarToTasks items={mk.calendar} />;
  }

  return (
    <div className="space-y-5">
      <AiNotice />
      <ModuleHero title={doc && h.titleDone ? h.titleDone : h.title} sub={h.sub} action={action} visual={h.visual(brandName)} />
      {ops}
      {importer}
      {body}
    </div>
  );
}
