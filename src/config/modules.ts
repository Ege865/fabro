/**
 * The FABRO module map. Slugs are the public URLs under /panel; ids are the
 * stable keys stored in the database. Keep ids short and never rename them.
 */
export type ModuleId = "kesif" | "pazar" | "plan" | "marka" | "web" | "pazarlama" | "satis" | "yonetim";
export type GeneratorId = Exclude<ModuleId, "kesif" | "yonetim">;

export interface ModuleMeta {
  id: ModuleId;
  slug: string;
  name: string;
  short: string;
  description: string;
  produces: string;
  stage: number; // journey stage this module belongs to
  generator: boolean; // produces an AI document in the business workspace
}

export const modules: ModuleMeta[] = [
  {
    id: "kesif",
    slug: "kesif",
    name: "İş Fikri Keşfi",
    short: "Keşif",
    description: "Bütçene, zamanına ve yeteneklerine göre sana özel iş fikirleri.",
    produces: "Karşılaştırmalı fikir kartları",
    stage: 2,
    generator: false,
  },
  {
    id: "pazar",
    slug: "pazar-arastirmasi",
    name: "Pazar Araştırması",
    short: "Pazar",
    description: "Pazar, rakipler, hedef kitle, personalar, SWOT ve fiyat aralıkları.",
    produces: "Pazar raporu",
    stage: 3,
    generator: true,
  },
  {
    id: "plan",
    slug: "is-plani",
    name: "İş Planı",
    short: "İş planı",
    description: "Yönetici özetinden risk analizine, düzenlenebilir ve dışa aktarılabilir plan.",
    produces: "İş planı",
    stage: 3,
    generator: true,
  },
  {
    id: "marka",
    slug: "marka",
    name: "Marka Stüdyosu",
    short: "Marka",
    description: "İsim, slogan, karakter, hikâye, renkler, tipografi ve logo konseptleri.",
    produces: "Marka rehberi",
    stage: 4,
    generator: true,
  },
  {
    id: "web",
    slug: "web",
    name: "Web Stüdyosu",
    short: "Web",
    description: "Site yapısı, landing page metinleri, SEO başlıkları ve sosyal medya profilleri.",
    produces: "Site metinleri ve SEO seti",
    stage: 4,
    generator: true,
  },
  {
    id: "pazarlama",
    slug: "pazarlama",
    name: "Pazarlama Stüdyosu",
    short: "Pazarlama",
    description: "Kanal stratejisi, içerik takvimi, reklam fikirleri, kampanya ve e-postalar.",
    produces: "Pazarlama planı",
    stage: 5,
    generator: true,
  },
  {
    id: "satis",
    slug: "satis",
    name: "Satış Asistanı",
    short: "Satış",
    description: "İdeal müşteri, ulaşma stratejisi, mesajlar, teklif, itirazlar ve takip.",
    produces: "Satış kiti",
    stage: 5,
    generator: true,
  },
  {
    id: "yonetim",
    slug: "yonetim",
    name: "İş Yönetimi",
    short: "Yönetim",
    description: "Gelir-gider, kârlılık, fiyat hesabı, hedefler ve görevler — yalnızca senin verinle.",
    produces: "Yönetim paneli",
    stage: 6,
    generator: false,
  },
];

export const moduleById = Object.fromEntries(modules.map((m) => [m.id, m])) as Record<ModuleId, ModuleMeta>;
export const moduleBySlug = (slug: string) => modules.find((m) => m.slug === slug);
export const moduleHref = (id: ModuleId) => `/panel/${moduleById[id].slug}`;

export const generatorIds: GeneratorId[] = ["pazar", "plan", "marka", "web", "pazarlama", "satis"];
export function isGeneratorId(v: string): v is GeneratorId {
  return (generatorIds as string[]).includes(v);
}

export interface JourneyStage {
  n: number;
  key: string;
  title: string;
  detail: string;
}

export const journey: JourneyStage[] = [
  { n: 1, key: "profil", title: "Kendini tanıt", detail: "Bütçe, zaman, yetenek ve hedefler." },
  { n: 2, key: "kesif", title: "Sana uygun iş modelini keşfet", detail: "Kişisel fikirler, gerçekçi rakamlarla." },
  { n: 3, key: "kurulum", title: "İşini oluştur", detail: "Pazar araştırması ve iş planı." },
  { n: 4, key: "marka", title: "Markanı ve dijital varlığını kur", detail: "Marka rehberi ve web sitesi metinleri." },
  { n: 5, key: "musteri", title: "Müşterilerini bul", detail: "Pazarlama planı ve satış kiti." },
  { n: 6, key: "buyume", title: "İşini büyüt", detail: "Gelir-gider, hedefler ve ilerleme." },
];
