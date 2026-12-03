import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import {
  aiErrors,
  AIError,
  type AIProvider,
  type ChatRequest,
  type ChatResult,
  type ResearchRequest,
  type ResearchResult,
  type Source,
  type StructuredRequest,
  type StructuredResult,
} from "./provider";

/**
 * Anthropic adapter (official SDK). Defaults:
 * - model: claude-opus-5-5 (override with FABRO_AI_MODEL)
 * - adaptive thinking is always on for this model; depth is set with `effort`
 * - server-side refusal fallbacks on by default (FABRO_AI_FALLBACKS=0 to disable)
 * - streaming for every call so long outputs never hit HTTP timeouts
 */
const MODEL = process.env.FABRO_AI_MODEL ?? "claude-opus-5-5";
const FALLBACKS = process.env.FABRO_AI_FALLBACKS !== "0";
const MAX_TOOL_TURNS = 6;

let client: Anthropic | null = null;
const sdk = () => (client ??= new Anthropic({ maxRetries: 2 }));

const fallbackParams = () =>
  FALLBACKS ? { betas: ["server-side-fallback-2026-07-01"] as Anthropic.Beta.AnthropicBeta[], fallbacks: "default" as const } : {};

function system(stable: string, volatile?: string): Anthropic.Beta.BetaTextBlockParam[] {
  const parts: Anthropic.Beta.BetaTextBlockParam[] = [
    { type: "text", text: stable, cache_control: { type: "ephemeral" } },
  ];
  if (volatile) parts.push({ type: "text", text: volatile });
  return parts;
}

function mapError(err: unknown): AIError {
  if (err instanceof AIError) return err;
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) return aiErrors.auth();
  if (err instanceof Anthropic.RateLimitError) return aiErrors.rateLimited();
  if (err instanceof Anthropic.BadRequestError) return aiErrors.upstream(err.message);
  if (err instanceof Anthropic.APIError) return aiErrors.upstream(`HTTP ${err.status ?? "?"}`);
  if (err instanceof Error && /credential|api key|apiKey|authentication/i.test(err.message)) return aiErrors.notConfigured();
  return aiErrors.upstream(err instanceof Error ? err.message : undefined);
}

function toInputSchema(schema: z.ZodObject): Anthropic.Beta.BetaTool.InputSchema {
  const json = z.toJSONSchema(schema) as Record<string, unknown>;
  delete json.$schema;
  return json as Anthropic.Beta.BetaTool.InputSchema;
}

const textOf = (content: Anthropic.Beta.BetaContentBlock[]) =>
  content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

export const anthropicProvider: AIProvider = {
  id: "anthropic",
  label: "Anthropic Claude",
  supportsResearch: true,

  configured() {
    if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_PROFILE) return true;
    // `ant auth login` stores a profile the SDK picks up without env vars.
    return fs.existsSync(path.join(os.homedir(), ".config", "anthropic"));
  },

  async structured<T>(req: StructuredRequest<T>): Promise<StructuredResult<T>> {
    if (!this.configured()) throw aiErrors.notConfigured();
    try {
      const stream = sdk().beta.messages.stream(
        {
          model: MODEL,
          max_tokens: req.maxTokens ?? 32000,
          ...fallbackParams(),
          output_config: { effort: req.effort ?? "medium", format: betaZodOutputFormat(req.schema) },
          system: system(req.system, req.context),
          messages: [{ role: "user", content: req.prompt }],
        },
        { signal: req.signal },
      );
      const msg = await stream.finalMessage();
      if (msg.stop_reason === "refusal") throw aiErrors.refusal();
      if (msg.stop_reason === "max_tokens") throw aiErrors.badOutput("yanıt çok uzun, kesildi");
      let json: unknown;
      try {
        json = JSON.parse(textOf(msg.content));
      } catch {
        throw aiErrors.badOutput("JSON okunamadı");
      }
      const parsed = req.schema.safeParse(json);
      if (!parsed.success) throw aiErrors.badOutput("şema doğrulaması");
      return {
        data: parsed.data,
        model: msg.model,
        usage: { inputTokens: msg.usage.input_tokens, outputTokens: msg.usage.output_tokens },
      };
    } catch (err) {
      throw mapError(err);
    }
  },

  async research(req: ResearchRequest): Promise<ResearchResult> {
    if (!this.configured()) throw aiErrors.notConfigured();
    const sources = new Map<string, Source>();
    const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: req.prompt }];
    let notes = "";
    try {
      // pause_turn: a long server-side search turn hands control back; resend to continue.
      for (let i = 0; i < 4; i++) {
        const stream = sdk().beta.messages.stream(
          {
            model: MODEL,
            max_tokens: 16000,
            ...fallbackParams(),
            output_config: { effort: "medium" },
            system: system(req.system),
            tools: [{ type: "web_search_20260209", name: "web_search", max_uses: req.maxSearches }],
            messages,
          },
          { signal: req.signal },
        );
        const msg = await stream.finalMessage();
        for (const block of msg.content) {
          if (block.type === "web_search_tool_result" && Array.isArray(block.content)) {
            for (const r of block.content) {
              if (r.type === "web_search_result") sources.set(r.url, { title: r.title, url: r.url });
            }
          } else if (block.type === "text") {
            notes += block.text;
          }
        }
        if (msg.stop_reason === "refusal") throw aiErrors.refusal();
        if (msg.stop_reason === "pause_turn") {
          messages.push({ role: "assistant", content: msg.content });
          continue;
        }
        break;
      }
      return { notes: notes.trim(), sources: [...sources.values()].slice(0, 20) };
    } catch (err) {
      throw mapError(err);
    }
  },

  async chat(req: ChatRequest): Promise<ChatResult> {
    if (!this.configured()) throw aiErrors.notConfigured();
    const toolsByName = new Map(req.tools.map((t) => [t.name, t]));
    const tools: Anthropic.Beta.BetaTool[] = req.tools.map((t) => ({
      name: t.name,
      description: t.description,
      input_schema: toInputSchema(t.schema),
      eager_input_streaming: true,
    }));

    const messages: Anthropic.Beta.BetaMessageParam[] = req.history.map((m) => ({ role: m.role, content: m.content }));
    let text = "";
    const emit = (delta: string) => {
      text += delta;
      req.onText(delta);
    };

    try {
      let parseRetries = 0;
      for (let turn = 0; turn < MAX_TOOL_TURNS; turn++) {
        if (turn > 0 && text && !text.endsWith("\n")) emit("\n\n");
        const stream = sdk().beta.messages.stream(
          {
            model: MODEL,
            max_tokens: 16000,
            ...fallbackParams(),
            output_config: { effort: req.effort ?? "medium" },
            system: system(req.system, req.context),
            tools,
            messages,
          },
          { signal: req.signal },
        );
        stream.on("text", emit);

        let msg: Anthropic.Beta.BetaMessage;
        try {
          msg = await stream.finalMessage();
          parseRetries = 0;
        } catch (err) {
          // Unparseable streamed tool input or a dropped connection: re-issue the turn (bounded).
          if (err instanceof Anthropic.APIError || parseRetries++ >= 2) throw err;
          turn--;
          continue;
        }

        if (msg.stop_reason === "refusal") {
          emit(text ? "\n\n" : "");
          emit(aiErrors.refusal().message);
          return { text, refused: true };
        }
        if (msg.stop_reason === "pause_turn") {
          messages.push({ role: "assistant", content: msg.content });
          continue;
        }
        const toolUses = msg.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
        if (toolUses.length === 0) break;
        if (msg.stop_reason === "max_tokens") break; // never run a tool on truncated input

        messages.push({ role: "assistant", content: msg.content });
        const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
        for (const use of toolUses) {
          const tool = toolsByName.get(use.name);
          const parsed = tool?.schema.safeParse(use.input);
          if (!tool || !parsed?.success) {
            results.push({
              type: "tool_result",
              tool_use_id: use.id,
              is_error: true,
              content: JSON.stringify({ error: "INVALID_INPUT", detail: parsed?.error?.message ?? "unknown tool" }),
            });
            continue;
          }
          try {
            const out = await tool.run(parsed.data);
            if (out.action) req.onAction(out.action);
            results.push({ type: "tool_result", tool_use_id: use.id, content: JSON.stringify(out.result) });
          } catch (err) {
            results.push({
              type: "tool_result",
              tool_use_id: use.id,
              is_error: true,
              content: JSON.stringify({ error: err instanceof Error ? err.message : "failed" }),
            });
          }
        }
        messages.push({ role: "user", content: results });
      }
      return { text, refused: false };
    } catch (err) {
      throw mapError(err);
    }
  },
};
