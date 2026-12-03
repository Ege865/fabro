import { z } from "zod";
import { userOrNull } from "@/server/auth";
import { ai } from "@/server/ai";
import { AIError, aiErrors } from "@/server/ai/provider";
import { buildContext } from "@/server/ai/context";
import { corePrompt, partnerInstructions } from "@/server/ai/prompts";
import { partnerTools } from "@/server/ai/partner-tools";
import { creditCost } from "@/config/plans";
import { addMessage, getActiveBusiness, listMessages, logEvent, refundCredits, spendCredits } from "@/server/data";
import { aiFailure, fail, outOfCredits, unauthorized } from "@/server/http";
import type { PartnerAction } from "@/lib/types";

export const maxDuration = 300;

const Body = z.object({ message: z.string().trim().min(1).max(4000) });

/**
 * Streams the partner's reply as NDJSON lines:
 *   {"t":"text","d":"..."}   text delta
 *   {"t":"action","a":{...}} a platform action the partner just performed
 *   {"t":"error","m":"..."}  failure after streaming began
 *   {"t":"done","id":"..."}  stored message id
 */
export async function POST(req: Request) {
  const user = await userOrNull();
  if (!user) return unauthorized();
  const business = getActiveBusiness(user);
  if (!business) return fail(409, "Önce bir iş fikri seçmelisin.", "no_business");
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(400, "Mesaj boş olamaz.");

  const provider = ai();
  if (!provider.configured()) return aiFailure(aiErrors.notConfigured());
  if (!spendCredits(user.id, creditCost.partnerMessage, "partner", business.id)) return outOfCredits();

  // History is replayed as plain text; long-term knowledge comes from the context block.
  const history = listMessages(business.id, 24).map((m) => ({
    role: m.role,
    content: m.actions.length
      ? `${m.content}\n\n[Bu yanıtta platformda yapılanlar: ${m.actions.map((a) => a.label).join("; ")}]`
      : m.content,
  }));
  addMessage({ businessId: business.id, role: "user", content: parsed.data.message });
  history.push({ role: "user", content: parsed.data.message });
  // The API needs the conversation to start with the user.
  while (history.length && history[0].role !== "user") history.shift();

  const encoder = new TextEncoder();
  const actions: PartnerAction[] = [];

  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: unknown) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      try {
        const res = await provider.chat({
          system: `${corePrompt(user.locale)}\n\n${partnerInstructions}`,
          context: buildContext(user, business),
          history,
          tools: partnerTools(user, business),
          effort: "medium",
          signal: req.signal,
          onText: (d) => send({ t: "text", d }),
          onAction: (a) => {
            actions.push(a);
            send({ t: "action", a });
          },
        });
        const id = addMessage({ businessId: business.id, role: "assistant", content: res.text.trim(), actions });
        logEvent(user.id, business.id, "partner_reply", { actions: actions.length, refused: res.refused });
        send({ t: "done", id });
      } catch (err) {
        refundCredits(user.id, creditCost.partnerMessage, "partner_failed");
        send({ t: "error", m: err instanceof AIError ? err.message : "Yanıt üretilemedi. Tekrar dener misin?" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
