import "server-only";
import type { z } from "zod";
import type { PartnerAction } from "@/lib/types";

/**
 * Provider-neutral AI contract. FABRO's modules, the partner and the routes
 * only ever talk to this interface. Swapping or adding a model vendor means
 * writing one adapter that implements `AIProvider` and registering it below.
 */

export type Effort = "low" | "medium" | "high";

export interface Source {
  title: string;
  url: string;
}

export interface StructuredRequest<T> {
  /** Stable instructions — cached by providers that support prompt caching. */
  system: string;
  /** Volatile per-user context (business memory). Sent after the cached part. */
  context?: string;
  prompt: string;
  schema: z.ZodType<T>;
  effort?: Effort;
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface StructuredResult<T> {
  data: T;
  model: string;
  usage: { inputTokens: number; outputTokens: number };
}

export interface ResearchRequest {
  system: string;
  prompt: string;
  maxSearches: number;
  signal?: AbortSignal;
}

export interface ResearchResult {
  notes: string;
  sources: Source[];
}

export interface ChatTool<S extends z.ZodObject = z.ZodObject> {
  name: string;
  description: string;
  schema: S;
  run: (input: z.infer<S>) => Promise<{ result: unknown; action?: PartnerAction }>;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  system: string;
  context: string;
  history: ChatTurn[];
  tools: ChatTool[];
  effort?: Effort;
  signal?: AbortSignal;
  onText: (delta: string) => void;
  onAction: (action: PartnerAction) => void;
}

export interface ChatResult {
  text: string;
  refused: boolean;
}

export interface AIProvider {
  id: string;
  label: string;
  configured(): boolean;
  /** Live web research with sources. Optional per provider. */
  supportsResearch: boolean;
  structured<T>(req: StructuredRequest<T>): Promise<StructuredResult<T>>;
  research(req: ResearchRequest): Promise<ResearchResult>;
  chat(req: ChatRequest): Promise<ChatResult>;
}

/* Errors every adapter maps its vendor errors onto. Messages are user-facing. */
export class AIError extends Error {
  constructor(
    message: string,
    public code: "not_configured" | "refusal" | "bad_output" | "rate_limited" | "auth" | "upstream",
    public retryable = false,
  ) {
    super(message);
  }
}

export const aiErrors = {
  notConfigured: () =>
    new AIError(
      "Yapay zekâ bağlantısı henüz yapılandırılmadı. Yönetici .env.local dosyasına bir API anahtarı eklemeli.",
      "not_configured",
    ),
  refusal: () =>
    new AIError(
      "Bu isteğe güvenlik kuralları nedeniyle yanıt veremedim. Talebi farklı bir şekilde ifade etmeyi deneyebilirsin.",
      "refusal",
    ),
  badOutput: (detail?: string) =>
    new AIError(`Yanıt beklenen biçimde gelmedi${detail ? ` (${detail})` : ""}. Tekrar dener misin?`, "bad_output", true),
  rateLimited: () => new AIError("Şu an çok yoğunuz. Birkaç saniye sonra tekrar dene.", "rate_limited", true),
  auth: () => new AIError("Yapay zekâ anahtarı geçersiz veya süresi dolmuş.", "auth"),
  upstream: (detail?: string) =>
    new AIError(`Yapay zekâ servisine ulaşılamadı${detail ? `: ${detail}` : ""}.`, "upstream", true),
};
