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
    name: "Starter",
    tagline: "Başlangıç için ideal",
    monthlyPrice: 749,
    credits: 150,
    businesses: 1,
    modules: ["kesif", "plan", "marka"],
    highlights: ["İş Fikri Keşfi", "Temel İş Planı", "Marka Önerileri"],
    purchasable: true,
  },
  kurucu: {
    id: "kurucu",
    name: "Launch",
    tagline: "Daha fazlasını yapmak için",
    monthlyPrice: 1499,
    credits: 600,
    businesses: 1,
    modules: ["kesif", "pazar", "plan", "marka", "web", "pazarlama", "satis"],
    highlights: ["Tüm Starter Özellikleri", "Detaylı Pazar Araştırması", "Marka & Web Studio"],
    featured: true,
    purchasable: true,
  },
  buyume: {
    id: "buyume",
    name: "Pro",
    tagline: "Sınırlarını zorla",
    monthlyPrice: 2999,
    credits: 2000,
    businesses: 3,
    modules: ALL,
    highlights: ["Tüm Launch Özellikleri", "İş Yönetimi", "Gelişmiş Analitik"],
    purchasable: true,
  },
};

export const purchasablePlans = Object.values(plans).filter((p) => p.purchasable);

/** Annual billing: 20% off. */
export const ANNUAL_DISCOUNT = 0.2;
export const annualMonthly = (p: Plan) => Math.round(p.monthlyPrice * (1 - ANNUAL_DISCOUNT));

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
