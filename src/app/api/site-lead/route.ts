import { z } from "zod";
import { get } from "@/server/db";
import { logEvent } from "@/server/data";
import { addLead, getSiteBySlug } from "@/server/ops";
import { fail, json } from "@/server/http";
import { appUrl, sendMail } from "@/server/mail";

const Body = z.object({
  slug: z.string().max(60),
  name: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(5).max(160),
  message: z.string().trim().max(2000).default(""),
  consent: z.literal("on"),
  website: z.string().max(0).optional(), // honeypot must stay empty
});

/* Simple per-IP brake: 5 submissions per 10 minutes per instance. */
const hits = new Map<string, number[]>();

/** Contact form on a business's public page → a lead in its sales pipeline. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 600_000);
  if (recent.length >= 5) return fail(429, "Çok fazla deneme. Lütfen biraz sonra tekrar dene.");
  hits.set(ip, [...recent, Date.now()]);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(400, "Ad, iletişim bilgisi ve onay gerekli.");
  const site = getSiteBySlug(parsed.data.slug);
  if (!site?.published) return fail(404, "Sayfa bulunamadı.");

  const owner = get<{ user_id: string }>("SELECT user_id FROM businesses WHERE id = ?", site.businessId);
  addLead({
    businessId: site.businessId,
    name: parsed.data.name,
    contact: parsed.data.contact,
    note: parsed.data.message,
    source: "site",
  });
  if (owner) logEvent(owner.user_id, site.businessId, "site_lead");
  if (site.contactEmail) {
    await sendMail(
      site.contactEmail,
      `Yeni müşteri adayı: ${parsed.data.name}`,
      `${parsed.data.name} (${parsed.data.contact}) web sayfandaki formu doldurdu.\n\n${parsed.data.message}\n\nSatış hattında gör: ${appUrl()}/panel/satis`,
    ).catch((e) => console.error("lead mail failed", e));
  }
  return json({ ok: true });
}
