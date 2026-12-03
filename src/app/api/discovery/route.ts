import { z } from "zod";
import { userOrNull } from "@/server/auth";
import { ai } from "@/server/ai";
import { aiErrors } from "@/server/ai/provider";
import { corePrompt, ideasInstructions } from "@/server/ai/prompts";
import { profileBlock } from "@/server/ai/context";
import { IdeasResult } from "@/server/ai/schemas";
import { creditCost } from "@/config/plans";
import { logEvent, refundCredits, saveIdeaSet, saveProfile, spendCredits } from "@/server/data";
import { aiFailure, fail, json, outOfCredits, unauthorized } from "@/server/http";

export const maxDuration = 300;

const Profile = z.object({
  budget: z.string().min(1).max(80),
  interests: z.array(z.string().max(60)).max(12),
  interestsNote: z.string().max(400),
  skills: z.array(z.string().max(60)).max(12),
  skillsNote: z.string().max(400),
  experience: z.string().min(1).max(120),
  dailyHours: z.number().min(0.5).max(16),
  goal: z.string().min(1).max(160),
  risk: z.enum(["dusuk", "orta", "yuksek"]),
  preferredModels: z.array(z.string().max(60)).max(10),
  city: z.string().max(60),
});

export async function POST(req: Request) {
  const user = await userOrNull();
  if (!user) return unauthorized();

  const body = await req.json().catch(() => null);
  const parsed = Profile.safeParse(body?.profile);
  if (!parsed.success) return fail(400, "Lütfen tüm soruları yanıtla.", "invalid");
  const profile = parsed.data;
  saveProfile(user.id, profile);
  logEvent(user.id, null, "profile_saved");

  const provider = ai();
  if (!provider.configured()) return aiFailure(aiErrors.notConfigured());
  if (!spendCredits(user.id, creditCost.kesif, "kesif", null)) return outOfCredits();

  try {
    const result = await provider.structured({
      system: `${corePrompt(user.locale)}\n\n${ideasInstructions}`,
      context: `${profileBlock(profile)}\n<kullanici>Ad: ${user.name}</kullanici>`,
      prompt: "Profilime uygun 3 iş fikri hazırla.",
      schema: IdeasResult,
      effort: "medium",
      signal: req.signal,
    });
    const ideaSetId = saveIdeaSet(user.id, result.data.ideas, {
      profileSummary: result.data.profileSummary,
      caveats: result.data.caveats,
      model: result.model,
    });
    logEvent(user.id, null, "ideas_generated", { ideaSetId, usage: result.usage });
    return json({ ideaSetId });
  } catch (err) {
    refundCredits(user.id, creditCost.kesif, "kesif_failed");
    return aiFailure(err);
  }
}
