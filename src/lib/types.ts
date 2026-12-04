import type { PlanId } from "@/config/plans";
import type { ModuleId } from "@/config/modules";
import type { Locale } from "@/i18n/config";

/** How sure we are about a statement. Shown next to every AI number. */
export type Basis = "dogrulanmis" | "tahmin" | "varsayim";
export const basisLabel: Record<Basis, string> = {
  dogrulanmis: "Doğrulanmış",
  tahmin: "Tahmin",
  varsayim: "Varsayım",
};

export interface User {
  id: string;
  email: string;
  name: string;
  plan: PlanId;
  credits: number;
  creditsResetAt: string | null;
  locale: Locale;
  activeBusinessId: string | null;
  createdAt: string;
}

export interface DiscoveryProfile {
  budget: string;
  interests: string[];
  interestsNote: string;
  skills: string[];
  skillsNote: string;
  experience: string;
  dailyHours: number;
  goal: string;
  risk: "dusuk" | "orta" | "yuksek";
  preferredModels: string[];
  city: string;
}

export type BusinessCategory = "digital" | "physical" | "hybrid";

export interface Business {
  id: string;
  userId: string;
  name: string;
  category: BusinessCategory;
  model: string;
  summary: string;
  idea: unknown;
  createdAt: string;
  updatedAt: string;
}

/** Render blocks: every AI document is stored as typed blocks + its raw structured output. */
export type Block =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string; label?: string }
  | { kind: "list"; title?: string; items: string[]; ordered?: boolean }
  | { kind: "facts"; title?: string; items: { label: string; value: string; basis?: Basis }[] }
  | { kind: "table"; title?: string; columns: string[]; rows: string[][] }
  | { kind: "swot"; strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[] }
  | { kind: "palette"; colors: { name: string; hex: string; usage: string }[] }
  | { kind: "cards"; title?: string; items: { title: string; subtitle?: string; body: string; meta?: string[] }[] }
  | { kind: "note"; tone: "assumption" | "warning" | "info"; text: string }
  | { kind: "sources"; items: { title: string; url: string }[] }
  | { kind: "markdown"; text: string };

export type DocumentType = ModuleId | "fikir" | "not";

export interface DocumentRecord {
  id: string;
  businessId: string;
  type: DocumentType;
  title: string;
  version: number;
  summary: string;
  blocks: Block[];
  content: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  businessId: string;
  title: string;
  description: string;
  status: "open" | "done";
  module: ModuleId | null;
  dueDate: string | null;
  source: "ai" | "user" | "system";
  createdAt: string;
  completedAt: string | null;
}

export interface Goal {
  id: string;
  businessId: string;
  title: string;
  metric: string;
  target: number | null;
  current: number | null;
  unit: string;
  deadline: string | null;
  status: "active" | "done";
  createdAt: string;
}

export interface Transaction {
  id: string;
  businessId: string;
  kind: "income" | "expense";
  amount: number;
  category: string;
  note: string;
  customer: string;
  date: string;
  createdAt: string;
}

export interface Memory {
  id: string;
  businessId: string;
  category: "karar" | "tercih" | "bilgi" | "kisit";
  fact: string;
  source: string;
  createdAt: string;
}

/** Something the AI partner actually did on the platform during a reply. */
export interface PartnerAction {
  type: "task" | "task_done" | "goal" | "memory" | "document" | "business" | "navigate";
  label: string;
  href?: string;
}

export interface ChatMessage {
  id: string;
  businessId: string;
  role: "user" | "assistant";
  content: string;
  actions: PartnerAction[];
  createdAt: string;
}

export interface IdeaSet {
  id: string;
  userId: string;
  ideas: unknown[];
  meta: unknown;
  createdAt: string;
}
