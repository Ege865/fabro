import "server-only";
import type { AIProvider } from "./provider";
import { anthropicProvider } from "./anthropic";
import { groqProvider } from "./groq";

/**
 * Provider registry. Set FABRO_AI_PROVIDER to pick one. To add a vendor,
 * implement AIProvider in a sibling file and add it here — no module, route
 * or prompt needs to change.
 */
const providers: Record<string, AIProvider> = {
  anthropic: anthropicProvider,
  groq: groqProvider,
};

export function ai(): AIProvider {
  const key = process.env.FABRO_AI_PROVIDER ?? "anthropic";
  return providers[key] ?? anthropicProvider;
}

export function aiStatus() {
  const p = ai();
  return { provider: p.label, configured: p.configured(), research: p.supportsResearch && process.env.FABRO_WEB_RESEARCH !== "0" };
}

export { AIError } from "./provider";
