import { z } from "zod";
import { userOrNull } from "@/server/auth";
import { ai, aiStatus } from "@/server/ai";
import { aiErrors } from "@/server/ai/provider";
import { buildContext } from "@/server/ai/context";
import { corePrompt, generatorInstructions } from "@/server/ai/prompts";
import { getGenerator } from "@/server/ai/generators";
import { isGeneratorId, moduleById } from "@/config/modules";
import { creditCost, planAllows, plans, purchasablePlans } from "@/config/plans";
import {
  addMemory,
  getActiveBusiness,
  logEvent,
  refundCredits,
  saveDocument,
  spendCredits,
} from "@/server/data";
import { aiFailure, fail, json, outOfCredits, unauthorized } from "@/server/http";

export const maxDuration = 300;

/* One generation per user and module at a time (double clicks, two tabs). */
const inFlight = new Set<string>();

const Body = z.object({ brief: z.string().max(2000).default("") });

export async function POST(req: Request, ctx: RouteContext<"/api/generate/[module]">) {
  const { module } = await ctx.params;
  if (!isGeneratorId(module)) return fail(404, "Modül bulunamadı.");

  const user = await userOrNull();
  if (!user) return unauthorized();
  const business = getActiveBusiness(user);
  if (!business) return fail(409, "Önce bir iş fikri seçmelisin.", "no_business");
  if (!planAllows(user.plan, module))
    return fail(403, `${moduleById[module].name}, ${plans[user.plan].name} paketinde yok. ${purchasablePlans.find((p) => planAllows(p.id, module))?.name ?? "Üst"} paketiyle açılır.`, "plan");

  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(400, "Not en fazla 2000 karakter olabilir.");

  const provider = ai();
  if (!provider.configured()) return aiFailure(aiErrors.notConfigured());

  const gen = getGenerator(module);
  const wantsResearch = !!gen.research && aiStatus().research;
  const cost = gen.credits + (wantsResearch ? creditCost.pazarResearch : 0);
  const lock = `${user.id}:${module}`;
  if (inFlight.has(lock)) return fail(409, "Bu belge zaten hazırlanıyor. Bitmesini bekle.", "busy");
  if (!spendCredits(user.id, cost, module, business.id)) return outOfCredits();
  inFlight.add(lock);

  try {
    const system = `${corePrompt(user.locale)}\n\n${generatorInstructions[module]}`;
    const context = buildContext(user, business);

    let research = { notes: "", sources: [] as { title: string; url: string }[] };
    if (wantsResearch && gen.research) {
      try {
        research = await provider.research({
          system: corePrompt(user.locale),
          prompt: gen.research(business),
          maxSearches: 6,
          signal: req.signal,
        });
      } catch (err) {
        // Research is an enhancement: continue without it, and say so in the document.
        console.warn("research failed", err);
      }
    }

    const prompt = [
      `${moduleById[module].name} çıktısını hazırla.`,
      parsed.data.brief ? `Kullanıcının ek notu: ${parsed.data.brief}` : "",
      research.notes
        ? `<arastirma_notlari>\n${research.notes}\n</arastirma_notlari>\n<kaynaklar>\n${research.sources.map((s) => `- ${s.title}: ${s.url}`).join("\n")}\n</kaynaklar>`
        : "Bu çıktı için canlı web araştırması yapılmadı; 'dogrulanmis' etiketini kullanma.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const result = await provider.structured({ system, context, prompt, schema: gen.schema, effort: gen.effort, signal: req.signal });
    const blocks = gen.toBlocks(result.data, research.sources);
    if (!research.sources.length && gen.research) {
      blocks.unshift({
        kind: "note",
        tone: "assumption",
        text: "Bu rapor canlı web araştırması olmadan, genel piyasa bilgisiyle hazırlandı. Rakamlar tahmin veya varsayımdır; karar vermeden önce doğrula.",
      });
    }
    const doc = saveDocument({
      businessId: business.id,
      type: module,
      title: gen.title(business),
      summary: gen.summarize(result.data).slice(0, 280),
      blocks,
      content: result.data,
    });
    if (doc.version === 1) {
      addMemory({
        businessId: business.id,
        category: "bilgi",
        fact: `${moduleById[module].name} hazırlandı: ${doc.summary}`.slice(0, 500),
        source: module,
      });
    }
    logEvent(user.id, business.id, "document_generated", { module, documentId: doc.id, version: doc.version, usage: result.usage, research: research.sources.length });
    return json({ documentId: doc.id, version: doc.version });
  } catch (err) {
    refundCredits(user.id, cost, `${module}_failed`);
    return aiFailure(err);
  } finally {
    inFlight.delete(lock);
  }
}
