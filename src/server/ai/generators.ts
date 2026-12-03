import "server-only";
import type { z } from "zod";
import type { GeneratorId } from "@/config/modules";
import { creditCost } from "@/config/plans";
import type { Block, Business } from "@/lib/types";
import type { Effort, Source } from "./provider";
import {
  BrandKit,
  BusinessPlan,
  MarketingPlan,
  MarketResearch,
  SalesKit,
  WebsiteKit,
  type Idea,
} from "./schemas";

const lvl = { dusuk: "Düşük", orta: "Orta", yuksek: "Yüksek" } as const;

interface Generator<T> {
  schema: z.ZodType<T>;
  effort: Effort;
  credits: number;
  title: (b: Business) => string;
  summarize: (data: T) => string;
  toBlocks: (data: T, sources: Source[]) => Block[];
  /** Ask the provider to search the web first (where supported). */
  research?: (b: Business) => string;
}

const sourcesBlock = (sources: Source[]): Block[] =>
  sources.length ? [{ kind: "sources", items: sources }] : [];

const pazar: Generator<MarketResearch> = {
  schema: MarketResearch,
  effort: "medium",
  credits: creditCost.pazar,
  title: (b) => `${b.name} · Pazar Araştırması`,
  summarize: (d) => d.positioning.statement,
  research: (b) =>
    `Türkiye pazarında şu iş için güncel pazar bilgisi topla: "${b.name}" — ${b.model}. ${b.summary}
Odak: pazarın büyüklüğü ve büyümesi, öne çıkan rakipler ve fiyatları, hedef kitlenin satın alma alışkanlıkları, son 12 ayın trendleri, düzenleyici gereklilikler.
Bulduklarını kısa maddeler halinde, her maddenin kaynağını belirterek yaz. Bulamadığın şeyi uydurma.`,
  toBlocks: (d, sources) => [
    { kind: "paragraph", label: "Genel bakış", text: d.overview },
    {
      kind: "facts",
      items: [
        { label: "Pazar büyüklüğü", value: d.marketSize.statement, basis: d.marketSize.basis },
        { label: "Fiyat aralığı", value: d.pricing.range, basis: d.pricing.basis },
      ],
    },
    { kind: "heading", text: "Trendler" },
    { kind: "facts", items: d.trends.map((t, i) => ({ label: `${i + 1}`, value: t.trend, basis: t.basis })) },
    { kind: "heading", text: "Rakipler" },
    {
      kind: "table",
      columns: ["Rakip", "Tür", "Konum", "Fiyat", "Güçlü", "Zayıf"],
      rows: d.competitors.map((c) => [
        c.name,
        c.kind === "dogrudan" ? "Doğrudan" : "Dolaylı",
        c.positioning,
        c.priceRange,
        c.strengths,
        c.weaknesses,
      ]),
    },
    { kind: "heading", text: "Hedef kitle" },
    { kind: "paragraph", text: d.audience.primary },
    { kind: "list", title: "Segmentler", items: d.audience.segments },
    {
      kind: "cards",
      title: "Müşteri personaları",
      items: d.personas.map((p) => ({
        title: p.name,
        subtitle: `${p.age} · ${p.occupation}`,
        body: `“${p.quote}”`,
        meta: [`Hedefler: ${p.goals}`, `Sorunlar: ${p.pains}`, `Kanallar: ${p.channels}`],
      })),
    },
    { kind: "heading", text: "SWOT" },
    { kind: "swot", ...d.swot },
    { kind: "heading", text: "Konumlandırma" },
    { kind: "paragraph", text: d.positioning.statement },
    { kind: "list", title: "Farklılaştırıcılar", items: d.positioning.differentiators },
    { kind: "heading", text: "Fiyatlandırma" },
    { kind: "paragraph", text: d.pricing.rationale },
    { kind: "list", title: "Uygulanabilir modeller", items: d.pricing.models },
    { kind: "heading", text: "Fırsatlar ve riskler" },
    { kind: "list", title: "Fırsatlar", items: d.opportunities },
    { kind: "list", title: "Riskler", items: d.risks },
    { kind: "heading", text: "Bu hafta doğrula" },
    { kind: "list", ordered: true, items: d.validationSteps },
    ...sourcesBlock(sources),
  ],
};

const plan: Generator<BusinessPlan> = {
  schema: BusinessPlan,
  effort: "medium",
  credits: creditCost.plan,
  title: (b) => `${b.name} · İş Planı`,
  summarize: (d) => d.valueProposition,
  toBlocks: (d) => [
    { kind: "heading", text: "Yönetici özeti" },
    { kind: "paragraph", text: d.executiveSummary },
    { kind: "heading", text: "İş modeli ve değer önerisi" },
    { kind: "paragraph", label: "İş modeli", text: d.businessModel },
    { kind: "paragraph", label: "Değer önerisi", text: d.valueProposition },
    { kind: "heading", text: "Hedef pazar ve müşteri" },
    { kind: "paragraph", label: "Hedef pazar", text: d.targetMarket },
    { kind: "paragraph", label: "Müşteri profili", text: d.customerProfile },
    { kind: "heading", text: "Gelir modeli" },
    { kind: "table", columns: ["Gelir akışı", "Fiyat", "Not"], rows: d.revenueStreams.map((r) => [r.name, r.pricing, r.note]) },
    { kind: "heading", text: "Gider yapısı" },
    { kind: "facts", title: "Başlangıç maliyetleri", items: d.startupCosts.map((c) => ({ label: c.item, value: c.amount, basis: c.basis })) },
    { kind: "facts", title: "Aylık giderler", items: d.monthlyCosts.map((c) => ({ label: c.item, value: c.amount, basis: c.basis })) },
    { kind: "facts", items: [{ label: "Başabaş noktası", value: d.breakEven.statement, basis: d.breakEven.basis }] },
    { kind: "heading", text: "Pazarlama ve satış" },
    { kind: "paragraph", label: "Pazarlama stratejisi", text: d.marketingStrategy },
    { kind: "paragraph", label: "Satış stratejisi", text: d.salesStrategy },
    { kind: "heading", text: "Kuruluş ve yasal adımlar" },
    { kind: "list", items: d.legalSetup },
    { kind: "note", tone: "info", text: "Yasal ve vergisel başlıklar genel bilgilendirmedir; şirket türü ve vergi kararlarından önce bir mali müşavirle görüş." },
    { kind: "heading", text: "Başlangıç aşamaları" },
    {
      kind: "cards",
      items: d.launchPhases.map((p) => ({ title: p.phase, subtitle: p.timeframe, body: "", meta: p.goals })),
    },
    { kind: "heading", text: "Büyüme hedefleri" },
    { kind: "table", columns: ["Ufuk", "Hedef", "Ölçüt"], rows: d.growthGoals.map((g) => [g.horizon, g.goal, g.metric]) },
    { kind: "heading", text: "Risk analizi" },
    { kind: "table", columns: ["Risk", "Olasılık", "Önlem"], rows: d.risks.map((r) => [r.risk, lvl[r.likelihood], r.mitigation]) },
    { kind: "heading", text: "Varsayımlar" },
    { kind: "list", items: d.assumptions },
    { kind: "note", tone: "assumption", text: "Bu plandaki rakamlar, aksi belirtilmedikçe tahmin veya varsayımdır. İlk gerçek verilerin geldikçe planı güncelle." },
  ],
};

const marka: Generator<BrandKit> = {
  schema: BrandKit,
  effort: "medium",
  credits: creditCost.marka,
  title: (b) => `${b.name} · Marka Rehberi`,
  summarize: (d) => `${d.recommendedName} — ${d.taglines[0] ?? ""}`,
  toBlocks: (d) => [
    { kind: "heading", text: "İsim" },
    { kind: "paragraph", label: "Önerilen isim", text: d.recommendedName },
    { kind: "table", columns: ["Öneri", "Gerekçe"], rows: d.nameIdeas.map((n) => [n.name, n.rationale]) },
    { kind: "list", title: "Slogan seçenekleri", items: d.taglines },
    { kind: "heading", text: "Marka karakteri" },
    { kind: "list", title: "Özellikler", items: d.personality.traits },
    { kind: "paragraph", label: "Ses tonu", text: d.personality.voice },
    { kind: "list", title: "Böyle konuşuruz", items: d.personality.doSay },
    { kind: "list", title: "Böyle konuşmayız", items: d.personality.dontSay },
    { kind: "heading", text: "Marka hikâyesi" },
    { kind: "paragraph", text: d.story },
    { kind: "heading", text: "Renk paleti" },
    { kind: "palette", colors: d.palette },
    { kind: "heading", text: "Tipografi" },
    {
      kind: "facts",
      items: [
        { label: "Başlık", value: d.typography.heading },
        { label: "Metin", value: d.typography.body },
      ],
    },
    { kind: "paragraph", text: d.typography.rationale },
    { kind: "heading", text: "Logo konseptleri" },
    { kind: "cards", items: d.logoConcepts.map((l) => ({ title: l.title, body: l.description })) },
    { kind: "heading", text: "Kullanım ilkeleri" },
    { kind: "list", items: d.guidelines },
    { kind: "heading", text: "Kullanmadan önce kontrol et" },
    { kind: "list", ordered: true, items: d.checks },
  ],
};

const web: Generator<WebsiteKit> = {
  schema: WebsiteKit,
  effort: "medium",
  credits: creditCost.web,
  title: (b) => `${b.name} · Web Sitesi Metinleri`,
  summarize: (d) => d.hero.headline,
  toBlocks: (d) => [
    { kind: "heading", text: "Ana sayfa girişi" },
    {
      kind: "facts",
      items: [
        { label: "Başlık", value: d.hero.headline },
        { label: "Alt başlık", value: d.hero.subheadline },
        { label: "Buton", value: d.hero.cta },
      ],
    },
    { kind: "heading", text: "Landing page bölümleri" },
    { kind: "cards", items: d.landingSections.map((s) => ({ title: s.title, body: s.body })) },
    { kind: "heading", text: "Ürün ve hizmetler" },
    { kind: "cards", items: d.offerings.map((o) => ({ title: o.name, subtitle: o.priceHint, body: o.description })) },
    { kind: "heading", text: "Hakkımızda" },
    { kind: "paragraph", text: d.about },
    { kind: "heading", text: "Site haritası" },
    { kind: "table", columns: ["Sayfa", "Amaç", "Bölümler"], rows: d.sitemap.map((p) => [p.page, p.purpose, p.sections.join(", ")]) },
    { kind: "heading", text: "SEO" },
    {
      kind: "table",
      columns: ["Sayfa", "Başlık", "Meta açıklama", "Anahtar kelimeler"],
      rows: d.seo.map((s) => [s.page, s.title, s.metaDescription, s.keywords.join(", ")]),
    },
    { kind: "heading", text: "Blog fikirleri" },
    { kind: "table", columns: ["Başlık", "Açı", "Anahtar kelime"], rows: d.blogIdeas.map((b) => [b.title, b.angle, b.keyword]) },
    { kind: "heading", text: "Sosyal medya profilleri" },
    { kind: "cards", items: d.socialBios.map((s) => ({ title: s.platform, body: s.bio })) },
    { kind: "heading", text: "Gerekli yasal sayfalar" },
    { kind: "list", items: d.legalPages },
  ],
};

const pazarlama: Generator<MarketingPlan> = {
  schema: MarketingPlan,
  effort: "medium",
  credits: creditCost.pazarlama,
  title: (b) => `${b.name} · Pazarlama Planı`,
  summarize: (d) => d.summary,
  toBlocks: (d) => [
    { kind: "paragraph", label: "Strateji", text: d.summary },
    { kind: "heading", text: "Kanallar" },
    { kind: "table", columns: ["Kanal", "Neden", "Efor", "Bütçe"], rows: d.channels.map((c) => [c.channel, c.why, lvl[c.effort], c.budget]) },
    { kind: "heading", text: "İçerik sütunları" },
    { kind: "cards", items: d.pillars.map((p) => ({ title: p.pillar, body: p.description })) },
    { kind: "heading", text: "İki haftalık içerik takvimi" },
    { kind: "table", columns: ["Gün", "Kanal", "Format", "Konu", "Metin"], rows: d.calendar.map((c) => [c.day, c.channel, c.format, c.topic, c.caption]) },
    { kind: "heading", text: "Reklam fikirleri" },
    { kind: "cards", items: d.adIdeas.map((a) => ({ title: a.concept, subtitle: a.platform, body: a.copy, meta: [`Kitle: ${a.audience}`] })) },
    { kind: "heading", text: `Kampanya: ${d.campaign.name}` },
    {
      kind: "facts",
      items: [
        { label: "Amaç", value: d.campaign.goal },
        { label: "Süre", value: d.campaign.duration },
      ],
    },
    { kind: "list", ordered: true, title: "Adımlar", items: d.campaign.steps },
    { kind: "list", title: "Ölçütler", items: d.campaign.kpis },
    { kind: "heading", text: "E-postalar" },
    { kind: "cards", items: d.emails.map((e) => ({ title: e.subject, subtitle: e.purpose, body: e.body })) },
    { kind: "heading", text: "Müşteri kazanma taktikleri" },
    { kind: "list", items: d.acquisition },
    { kind: "heading", text: "Uyum notları" },
    { kind: "list", items: d.compliance },
  ],
};

const satis: Generator<SalesKit> = {
  schema: SalesKit,
  effort: "medium",
  credits: creditCost.satis,
  title: (b) => `${b.name} · Satış Kiti`,
  summarize: (d) => d.pricingRationale,
  toBlocks: (d) => [
    { kind: "heading", text: "İdeal müşteriler" },
    { kind: "table", columns: ["Profil", "Nerede bulunur", "Satın alma sinyali"], rows: d.idealCustomers.map((c) => [c.profile, c.where, c.signal]) },
    { kind: "heading", text: "Müşteri bulma" },
    { kind: "cards", items: d.prospecting.map((p) => ({ title: p.tactic, body: "", meta: p.steps })) },
    { kind: "heading", text: "Ulaşma mesajları" },
    { kind: "cards", items: d.outreach.map((o) => ({ title: o.channel, subtitle: o.context, body: o.message })) },
    { kind: "heading", text: "Paketler ve fiyatlar" },
    { kind: "cards", items: d.packages.map((p) => ({ title: p.name, subtitle: p.price, body: "", meta: p.includes })) },
    { kind: "paragraph", label: "Fiyat gerekçesi", text: d.pricingRationale },
    { kind: "heading", text: "Teklif şablonu" },
    { kind: "markdown", text: d.proposal },
    { kind: "heading", text: "İtirazlar ve yanıtlar" },
    { kind: "table", columns: ["İtiraz", "Yanıt"], rows: d.objections.map((o) => [o.objection, o.response]) },
    { kind: "heading", text: "Takip mesajları" },
    { kind: "table", columns: ["Zaman", "Mesaj"], rows: d.followUps.map((f) => [f.timing, f.message]) },
    { kind: "heading", text: "Görüşme hazırlığı" },
    { kind: "list", ordered: true, title: "Gündem", items: d.callPrep.agenda },
    { kind: "list", title: "Sorulacak sorular", items: d.callPrep.questions },
    { kind: "heading", text: "Dürüst satış ilkeleri" },
    { kind: "list", items: d.ethics },
  ],
};

export const generators: { [K in GeneratorId]: Generator<never> } = {
  pazar,
  plan,
  marka,
  web,
  pazarlama,
  satis,
} as unknown as { [K in GeneratorId]: Generator<never> };

export function getGenerator(id: GeneratorId) {
  return generators[id] as unknown as Generator<unknown>;
}

/** The idea card saved as the first document of a new business. */
export function ideaToBlocks(idea: Idea): Block[] {
  return [
    { kind: "paragraph", label: "Özet", text: idea.description },
    { kind: "paragraph", label: "Neden sen", text: idea.whyYou },
    {
      kind: "facts",
      items: [
        { label: "Hedef müşteri", value: idea.targetCustomers },
        { label: "Gelir modeli", value: idea.revenueModel },
        { label: "Başlangıç maliyeti", value: `₺${idea.startupCost.min.toLocaleString("tr-TR")} – ₺${idea.startupCost.max.toLocaleString("tr-TR")}`, basis: idea.startupCost.basis },
        { label: "İlk gelire kadar", value: idea.timeToFirstRevenue, basis: "tahmin" },
        { label: "Rekabet", value: lvl[idea.competition] },
        { label: "Zorluk", value: lvl[idea.difficulty] },
      ],
    },
    { kind: "facts", title: "Tahmini aylık giderler", items: idea.expenseItems.map((e) => ({ label: e.item, value: e.monthly, basis: e.basis })) },
    { kind: "list", title: "Gerekli beceriler", items: idea.requiredSkills },
    { kind: "list", title: "Riskler", items: idea.risks },
    { kind: "list", ordered: true, title: "İlk yapılacaklar", items: idea.firstSteps },
    { kind: "list", title: "Doğrulanması gereken varsayımlar", items: idea.assumptions },
  ];
}
