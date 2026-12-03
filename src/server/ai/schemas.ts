import { z } from "zod";

/**
 * Structured output contracts. Every module returns typed data (stored as-is
 * so other modules can build on it) which is then mapped to render blocks.
 * All fields are required on purpose: structured outputs stay predictable and
 * the UI never has to guess what is missing.
 */

export const Basis = z
  .enum(["dogrulanmis", "tahmin", "varsayim"])
  .describe("dogrulanmis: verilen kaynak veya kullanıcı verisiyle destekli; tahmin: genel piyasa bilgisine dayalı makul öngörü; varsayim: kullanıcının doğrulaması gereken kabul");

const Level = z.enum(["dusuk", "orta", "yuksek"]);

/* ───────────── 5.1 Discovery ───────────── */

export const Idea = z.object({
  title: z.string().describe("Kısa, akılda kalan çalışma adı (marka adı değil)"),
  oneLiner: z.string().describe("Tek cümlelik özet"),
  model: z.string().describe("İş modeli türü, örn. 'Dijital ajans', 'E-ticaret', 'Dijital ürün'"),
  category: z.enum(["digital", "physical", "hybrid"]),
  description: z.string().describe("İşin nasıl çalıştığını anlatan 3-5 cümle"),
  whyYou: z.string().describe("Bu fikrin kullanıcının profiline neden uyduğu; profildeki somut bilgilere atıf yap"),
  targetCustomers: z.string(),
  startupCost: z.object({
    min: z.number().describe("₺, tam sayı"),
    max: z.number().describe("₺, tam sayı"),
    basis: Basis,
    note: z.string().describe("Rakamın neye dayandığı"),
  }),
  revenueModel: z.string(),
  expenseItems: z.array(z.object({ item: z.string(), monthly: z.string().describe("Aylık tutar aralığı, ₺"), basis: Basis })),
  requiredSkills: z.array(z.string()),
  competition: Level,
  difficulty: Level,
  risk: Level,
  timeToFirstRevenue: z.string().describe("Örn. '4-8 hafta' — her zaman tahmin"),
  risks: z.array(z.string()),
  firstSteps: z.array(z.string()).describe("İlk iki hafta için 4-6 somut adım, fiil ile başlayan"),
  assumptions: z.array(z.string()).describe("Bu fikrin dayandığı ve doğrulanması gereken kabuller"),
});
export type Idea = z.infer<typeof Idea>;

export const IdeasResult = z.object({
  profileSummary: z.string().describe("Kullanıcının profilinin 2 cümlelik özeti, ikinci tekil şahıs"),
  ideas: z.array(Idea).describe("Birbirinden farklı 3 fikir"),
  caveats: z.string().describe("Rakamların doğası ve doğrulama hakkında kısa, dürüst not"),
});
export type IdeasResult = z.infer<typeof IdeasResult>;

/* ───────────── 5.2 Market research ───────────── */

export const MarketResearch = z.object({
  overview: z.string(),
  marketSize: z.object({ statement: z.string(), basis: Basis }),
  trends: z.array(z.object({ trend: z.string(), basis: Basis })),
  competitors: z.array(
    z.object({
      name: z.string().describe("Gerçek bir marka ise adı; emin değilsen 'Tipik rakip: ...' biçiminde tür adı"),
      kind: z.enum(["dogrudan", "dolayli"]),
      positioning: z.string(),
      priceRange: z.string(),
      strengths: z.string(),
      weaknesses: z.string(),
      basis: Basis,
    }),
  ),
  audience: z.object({ primary: z.string(), segments: z.array(z.string()) }),
  personas: z.array(
    z.object({
      name: z.string(),
      age: z.string(),
      occupation: z.string(),
      goals: z.string(),
      pains: z.string(),
      channels: z.string(),
      quote: z.string().describe("Personanın ağzından tek cümle"),
    }),
  ),
  swot: z.object({
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
    opportunities: z.array(z.string()),
    threats: z.array(z.string()),
  }),
  positioning: z.object({ statement: z.string(), differentiators: z.array(z.string()) }),
  pricing: z.object({ range: z.string(), rationale: z.string(), models: z.array(z.string()), basis: Basis }),
  opportunities: z.array(z.string()),
  risks: z.array(z.string()),
  validationSteps: z.array(z.string()).describe("Varsayımları ucuz ve hızlı doğrulamak için adımlar"),
});
export type MarketResearch = z.infer<typeof MarketResearch>;

/* ───────────── 5.3 Business plan ───────────── */

const Money = z.object({ item: z.string(), amount: z.string().describe("₺ veya ₺ aralığı"), basis: Basis });

export const BusinessPlan = z.object({
  executiveSummary: z.string(),
  businessModel: z.string(),
  valueProposition: z.string(),
  targetMarket: z.string(),
  customerProfile: z.string(),
  revenueStreams: z.array(z.object({ name: z.string(), pricing: z.string(), note: z.string() })),
  startupCosts: z.array(Money),
  monthlyCosts: z.array(Money),
  breakEven: z.object({ statement: z.string(), basis: Basis }),
  marketingStrategy: z.string(),
  salesStrategy: z.string(),
  legalSetup: z.array(z.string()).describe("Şirket türü, vergi, izinler — genel bilgi, mali müşavire danış notu ile"),
  launchPhases: z.array(z.object({ phase: z.string(), timeframe: z.string(), goals: z.array(z.string()) })),
  growthGoals: z.array(z.object({ horizon: z.string(), goal: z.string(), metric: z.string() })),
  risks: z.array(z.object({ risk: z.string(), likelihood: Level, mitigation: z.string() })),
  assumptions: z.array(z.string()),
});
export type BusinessPlan = z.infer<typeof BusinessPlan>;

/* ───────────── 5.4 Brand studio ───────────── */

export const BrandKit = z.object({
  nameIdeas: z.array(z.object({ name: z.string(), rationale: z.string() })),
  recommendedName: z.string(),
  taglines: z.array(z.string()),
  personality: z.object({
    traits: z.array(z.string()),
    voice: z.string(),
    doSay: z.array(z.string()),
    dontSay: z.array(z.string()),
  }),
  story: z.string().describe("Marka hikâyesi, 120-180 kelime, uydurma başarı iddiası yok"),
  palette: z.array(
    z.object({ name: z.string(), hex: z.string().describe("#RRGGBB"), usage: z.string() }),
  ),
  typography: z.object({ heading: z.string(), body: z.string(), rationale: z.string() }),
  logoConcepts: z.array(z.object({ title: z.string(), description: z.string() })),
  guidelines: z.array(z.string()),
  checks: z.array(z.string()).describe("TÜRKPATENT marka sorgusu, alan adı ve sosyal medya kullanıcı adı kontrolü gibi yapılması gerekenler"),
});
export type BrandKit = z.infer<typeof BrandKit>;

/* ───────────── 5.5 Website studio ───────────── */

export const WebsiteKit = z.object({
  sitemap: z.array(z.object({ page: z.string(), purpose: z.string(), sections: z.array(z.string()) })),
  hero: z.object({ headline: z.string(), subheadline: z.string(), cta: z.string() }),
  landingSections: z.array(z.object({ title: z.string(), body: z.string() })),
  offerings: z.array(z.object({ name: z.string(), description: z.string(), priceHint: z.string() })),
  about: z.string(),
  seo: z.array(z.object({ page: z.string(), title: z.string(), metaDescription: z.string(), keywords: z.array(z.string()) })),
  blogIdeas: z.array(z.object({ title: z.string(), angle: z.string(), keyword: z.string() })),
  socialBios: z.array(z.object({ platform: z.string(), bio: z.string() })),
  legalPages: z.array(z.string()).describe("Gerekli yasal sayfalar: KVKK aydınlatma metni, çerez politikası, mesafeli satış sözleşmesi vb."),
});
export type WebsiteKit = z.infer<typeof WebsiteKit>;

/* ───────────── 5.6 Marketing studio ───────────── */

export const MarketingPlan = z.object({
  summary: z.string(),
  channels: z.array(z.object({ channel: z.string(), why: z.string(), effort: Level, budget: z.string() })),
  pillars: z.array(z.object({ pillar: z.string(), description: z.string() })),
  calendar: z
    .array(
      z.object({
        day: z.string().describe("Örn. '1. hafta · Pazartesi'"),
        channel: z.string(),
        format: z.string(),
        topic: z.string(),
        caption: z.string().describe("Yayına hazır metin"),
      }),
    )
    .describe("İki haftalık içerik takvimi, 8-12 giriş"),
  adIdeas: z.array(z.object({ platform: z.string(), concept: z.string(), copy: z.string(), audience: z.string() })),
  campaign: z.object({
    name: z.string(),
    goal: z.string(),
    duration: z.string(),
    steps: z.array(z.string()),
    kpis: z.array(z.string()),
  }),
  emails: z.array(z.object({ purpose: z.string(), subject: z.string(), body: z.string() })),
  acquisition: z.array(z.string()),
  compliance: z.array(z.string()).describe("İYS/ticari ileti onayı, reklam etiketi, KVKK gibi uyum notları"),
});
export type MarketingPlan = z.infer<typeof MarketingPlan>;

/* ───────────── 5.7 Sales assistant ───────────── */

export const SalesKit = z.object({
  idealCustomers: z.array(z.object({ profile: z.string(), where: z.string(), signal: z.string() })),
  prospecting: z.array(z.object({ tactic: z.string(), steps: z.array(z.string()) })),
  outreach: z.array(z.object({ channel: z.string(), context: z.string(), message: z.string() })),
  proposal: z.string().describe("Doldurulabilir teklif şablonu, [köşeli parantez] yer tutucularla"),
  packages: z.array(z.object({ name: z.string(), price: z.string(), includes: z.array(z.string()) })),
  pricingRationale: z.string(),
  objections: z.array(z.object({ objection: z.string(), response: z.string() })),
  followUps: z.array(z.object({ timing: z.string(), message: z.string() })),
  callPrep: z.object({ agenda: z.array(z.string()), questions: z.array(z.string()) }),
  ethics: z.array(z.string()).describe("Dürüst satış ilkeleri ve yasal uyum hatırlatmaları"),
});
export type SalesKit = z.infer<typeof SalesKit>;
