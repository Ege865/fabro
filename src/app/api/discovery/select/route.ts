import { z } from "zod";
import { userOrNull } from "@/server/auth";
import { Idea } from "@/server/ai/schemas";
import { ideaToBlocks } from "@/server/ai/generators";
import { plans } from "@/config/plans";
import {
  addMemory,
  createBusiness,
  createTask,
  getIdeaSet,
  listBusinesses,
  logEvent,
  saveDocument,
} from "@/server/data";
import { fail, json, unauthorized } from "@/server/http";

const Body = z.object({ ideaSetId: z.string(), index: z.number().int().min(0).max(9) });

/** Turns a chosen idea into a business workspace: record, idea card, first tasks, memory. */
export async function POST(req: Request) {
  const user = await userOrNull();
  if (!user) return unauthorized();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(400, "Geçersiz seçim.");

  const set = getIdeaSet(parsed.data.ideaSetId, user.id);
  const idea = Idea.safeParse(set?.ideas[parsed.data.index]);
  if (!set || !idea.success) return fail(404, "Fikir bulunamadı.");

  if (listBusinesses(user.id).length >= plans[user.plan].businesses) {
    return fail(403, `${plans[user.plan].name} paketinde en fazla ${plans[user.plan].businesses} işletme alanı açabilirsin.`, "limit");
  }

  const i = idea.data;
  const business = createBusiness({
    userId: user.id,
    name: i.title,
    category: i.category,
    model: i.model,
    summary: i.oneLiner,
    idea: i,
  });
  saveDocument({
    businessId: business.id,
    type: "fikir",
    title: `${i.title} · Fikir Kartı`,
    summary: i.oneLiner,
    blocks: ideaToBlocks(i),
    content: i,
  });
  i.firstSteps.slice(0, 6).forEach((step, idx) => {
    const due = new Date();
    due.setDate(due.getDate() + 2 + idx * 2);
    createTask({ businessId: business.id, title: step, source: "system", dueDate: due.toISOString().slice(0, 10) });
  });
  addMemory({ businessId: business.id, category: "karar", fact: `"${i.title}" iş fikri seçildi: ${i.oneLiner}`, source: "kesif" });
  logEvent(user.id, business.id, "business_created", { ideaSetId: set.id, index: parsed.data.index });

  return json({ businessId: business.id });
}
