import type { ModuleId } from "./modules";

export type PlanId = "deneme" | "kesif" | "kurucu" | "buyume";

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyPrice: number; // ₺, KDV dahil
  credits: number; // AI credits per billing period
  businesses: number;
  modules: ModuleId[] | "all";
  highlights: string[];
  featured?: boolean;
  purchasable: boolean;
}

const ALL: ModuleId[] | "all" = "all";

export const plans: Record<PlanId, Plan> = {
  deneme: {
    id: "deneme",
    name: "Deneme",
    tagline: "Platformu tanı, ilk fikrini bul.",
    monthlyPrice: 0,
    credits: 40,
    businesses: 1,
    modules: ALL,
    highlights: ["40 AI kredisi (tek sefer)", "Tüm modülleri dene", "Kredi kartı gerekmez"],
    purchasable: false,
  },
  kesif: {
    id: "kesif",
    name: "Keşif",
    tagline: "Doğru fikri bul, planını yaz.",
    monthlyPrice: 499,
    credits: 150,
    businesses: 1,
    modules: ["kesif", "pazar", "plan", "yonetim"],
    highlights: [
      "Kişisel iş fikri keşfi",
      "Pazar araştırması ve rakip analizi",
      "Düzenlenebilir iş planı",
      "AI iş ortağı",
      "Aylık 150 AI kredisi",
    ],
    purchasable: true,
  },
  kurucu: {
    id: "kurucu",
    name: "Kurucu",
    tagline: "İşini kur, markanı oluştur, satmaya başla.",
    monthlyPrice: 1499,
    credits: 600,
    businesses: 1,
    modules: ALL,
    highlights: [
      "Keşif'teki her şey",
      "Marka stüdyosu ve marka rehberi",
      "Web sitesi ve SEO metinleri",
      "Pazarlama ve satış stüdyoları",
      "Güncel web araştırmalı pazar raporu",
      "Aylık 600 AI kredisi",
    ],
    featured: true,
    purchasable: true,
  },
  buyume: {
    id: "buyume",
    name: "Büyüme",
    tagline: "Birden fazla iş, daha derin analiz.",
    monthlyPrice: 2999,
    credits: 2000,
    businesses: 3,
    modules: ALL,
    highlights: [
      "Kurucu'daki her şey",
      "3 ayrı işletme alanı",
      "Aylık 2.000 AI kredisi",
      "Öncelikli destek",
      "Ekip üyesi daveti (yakında)",
    ],
    purchasable: true,
  },
};

export const purchasablePlans = Object.values(plans).filter((p) => p.purchasable);

/** Two months free on annual billing. */
export const annualMonthly = (p: Plan) => Math.round((p.monthlyPrice * 10) / 12);

export function planAllows(planId: PlanId, module: ModuleId): boolean {
  const plan = plans[planId];
  return plan.modules === "all" || plan.modules.includes(module);
}

export function isPlanId(v: unknown): v is PlanId {
  return typeof v === "string" && v in plans;
}

/** Credit cost per AI action. Kept here so pricing and metering never drift. */
export const creditCost = {
  partnerMessage: 1,
  kesif: 5,
  pazar: 8,
  pazarResearch: 4, // extra when live web research runs
  plan: 10,
  marka: 6,
  web: 6,
  pazarlama: 6,
  satis: 6,
} as const;
