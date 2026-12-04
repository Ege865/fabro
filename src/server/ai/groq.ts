import "server-only";
import { z } from "zod";
import {
  aiErrors,
  AIError,
  type AIProvider,
  type ChatRequest,
  type ChatResult,
  type ResearchResult,
  type StructuredRequest,
  type StructuredResult,
} from "./provider";

/**
 * Groq adapter (OpenAI-compatible Chat Completions over fetch).
 * - model: openai/gpt-oss-120b (override with FABRO_GROQ_MODEL)
 * - structured outputs via strict json_schema
 * - tool calling with streamed deltas for the partner
 * No live web search on this account, so research is not offered.
 */
const BASE = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = process.env.FABRO_GROQ_MODEL ?? "openai/gpt-oss-120b";
const MAX_TOOL_TURNS = 6;

type Msg =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };
interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

// Reasoning tokens count against the per-minute budget, so keep it low by default.
const effort = (e?: "low" | "medium" | "high") => process.env.FABRO_GROQ_EFFORT ?? (e === "high" ? "medium" : "low");

function jsonSchema(schema: z.ZodType) {
  const js = z.toJSONSchema(schema) as Record<string, unknown>;
  delete js.$schema;
  return js;
}

/** Seconds to wait, from Groq's retry-after or token-reset headers ("48.6s", "1m2s"). */
function waitSeconds(res: Response): number {
  const ra = Number(res.headers.get("retry-after"));
  if (Number.isFinite(ra) && ra > 0) return ra;
  const reset = res.headers.get("x-ratelimit-reset-tokens") ?? "";
  const m = /(?:(\d+)m)?([\d.]+)s/.exec(reset);
  return m ? Number(m[1] ?? 0) * 60 + Number(m[2]) : 20;
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

/** POST with automatic waiting on rate limits (free tiers allow few tokens per minute). */
async function call(initial: Record<string, unknown>, signal?: AbortSignal): Promise<Response> {
  let body = initial;
  const key = process.env.GROQ_API_KEY;
  if (!key) throw aiErrors.notConfigured();
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(BASE, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: MODEL, ...body }),
        signal,
      });
    } catch (err) {
      if ((err as Error).name === "AbortError") throw err;
      throw aiErrors.upstream("bağlantı kurulamadı");
    }
    if (res.ok) return res;
    const text = await res.text().catch(() => "");
    if (res.status === 401 || res.status === 403) throw aiErrors.auth();
    // 413 "Request too large": Groq budgets input + max tokens against the TPM limit.
    // Shrink the answer budget by the overflow and retry once or twice.
    const over = /Limit (\d+), Requested (\d+)/.exec(text);
    if (res.status === 413 && over && typeof body.max_completion_tokens === "number" && attempt < 3) {
      const next = (body.max_completion_tokens as number) - (Number(over[2]) - Number(over[1])) - 300;
      if (next >= 2500) {
        console.warn(`groq request too large, max tokens -> ${next}`);
        body = { ...body, max_completion_tokens: next };
        continue;
      }
    }
    if (res.status === 429 && attempt < 6) {
      const wait = Math.min(70, Math.max(8, waitSeconds(res) + 2));
      console.warn(`groq rate limited, waiting ${wait}s`);
      await sleep(wait * 1000, signal);
      continue;
    }
    if (res.status === 429) throw aiErrors.rateLimited();
    console.error("groq error", res.status, text.slice(0, 500));
    throw aiErrors.upstream(`HTTP ${res.status}`);
  }
}

export const groqProvider: AIProvider = {
  id: "groq",
  label: "Groq",
  supportsResearch: false,

  configured() {
    return !!process.env.GROQ_API_KEY;
  },

  async structured<T>(req: StructuredRequest<T>): Promise<StructuredResult<T>> {
    const messages: Msg[] = [
      { role: "system", content: req.context ? `${req.system}\n\n${req.context}` : req.system },
      { role: "user", content: `${req.prompt}\n\nYanıtı yalnızca istenen JSON şemasına uygun olarak ver.` },
    ];
    const body = {
      messages,
      max_completion_tokens: Math.min(req.maxTokens ?? 7000, 7000),
      reasoning_effort: effort(req.effort),
      response_format: { type: "json_schema", json_schema: { name: "fabro_output", strict: true, schema: jsonSchema(req.schema) } },
    };
    // One retry: open models occasionally return JSON that misses a field.
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await call(body, req.signal);
      const data = (await res.json()) as {
        model: string;
        choices: { message: { content: string | null }; finish_reason: string }[];
        usage?: { prompt_tokens: number; completion_tokens: number };
      };
      const choice = data.choices?.[0];
      if (choice?.finish_reason === "length") throw aiErrors.badOutput("yanıt çok uzun, kesildi");
      try {
        const parsed = req.schema.safeParse(JSON.parse(choice?.message?.content ?? ""));
        if (parsed.success) {
          return {
            data: parsed.data,
            model: data.model,
            usage: { inputTokens: data.usage?.prompt_tokens ?? 0, outputTokens: data.usage?.completion_tokens ?? 0 },
          };
        }
        console.warn("groq schema mismatch", parsed.error.issues.slice(0, 3));
      } catch {
        console.warn("groq invalid json");
      }
    }
    throw aiErrors.badOutput("şema doğrulaması");
  },

  async research(): Promise<ResearchResult> {
    return { notes: "", sources: [] };
  },

  async chat(req: ChatRequest): Promise<ChatResult> {
    const toolsByName = new Map(req.tools.map((t) => [t.name, t]));
    const tools = req.tools.map((t) => ({
      type: "function",
      function: { name: t.name, description: t.description, parameters: jsonSchema(t.schema) },
    }));
    const messages: Msg[] = [
      { role: "system", content: `${req.system}\n\n${req.context}` },
      ...req.history.map((m) => ({ role: m.role, content: m.content }) as Msg),
    ];
    let text = "";
    const emit = (d: string) => {
      text += d;
      req.onText(d);
    };

    try {
      for (let turn = 0; turn < MAX_TOOL_TURNS; turn++) {
        if (turn > 0 && text && !text.endsWith("\n")) emit("\n\n");
        const res = await call(
          { messages, tools, tool_choice: "auto", stream: true, max_completion_tokens: 4000, reasoning_effort: effort(req.effort) },
          req.signal,
        );
        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        let content = "";
        let finish = "";
        const calls: ToolCall[] = [];
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, nl).trim();
            buf = buf.slice(nl + 1);
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (payload === "[DONE]") continue;
            const chunk = JSON.parse(payload) as {
              choices?: { delta?: { content?: string | null; tool_calls?: { index: number; id?: string; function?: { name?: string; arguments?: string } }[] }; finish_reason?: string | null }[];
            };
            const c = chunk.choices?.[0];
            if (!c) continue;
            if (c.delta?.content) {
              content += c.delta.content;
              emit(c.delta.content);
            }
            for (const tc of c.delta?.tool_calls ?? []) {
              const slot = (calls[tc.index] ??= { id: tc.id ?? `call_${tc.index}`, type: "function", function: { name: "", arguments: "" } });
              if (tc.id) slot.id = tc.id;
              if (tc.function?.name) slot.function.name += tc.function.name;
              if (tc.function?.arguments) slot.function.arguments += tc.function.arguments;
            }
            if (c.finish_reason) finish = c.finish_reason;
          }
        }

        const used = calls.filter(Boolean);
        if (!used.length || finish === "length") break;
        messages.push({ role: "assistant", content: content || null, tool_calls: used });

        for (const use of used) {
          const tool = toolsByName.get(use.function.name);
          let input: unknown = null;
          try {
            input = JSON.parse(use.function.arguments || "{}");
          } catch {
            /* handled below */
          }
          const parsed = tool?.schema.safeParse(input);
          if (!tool || !parsed?.success) {
            messages.push({ role: "tool", tool_call_id: use.id, content: JSON.stringify({ error: "INVALID_INPUT", detail: parsed?.error?.message ?? "unknown tool" }) });
            continue;
          }
          try {
            const out = await tool.run(parsed.data);
            if (out.action) req.onAction(out.action);
            messages.push({ role: "tool", tool_call_id: use.id, content: JSON.stringify(out.result) });
          } catch (err) {
            messages.push({ role: "tool", tool_call_id: use.id, content: JSON.stringify({ error: err instanceof Error ? err.message : "failed" }) });
          }
        }
      }
      return { text, refused: false };
    } catch (err) {
      if (err instanceof AIError) throw err;
      throw aiErrors.upstream(err instanceof Error ? err.message : undefined);
    }
  },
};
