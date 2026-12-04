import "server-only";
import { moduleById } from "@/config/modules";
import { plans } from "@/config/plans";
import {
  financeSummary,
  getDocumentByType,
  getProfile,
  listDocuments,
  listGoals,
  listMemories,
  listTasks,
} from "../data";
import { getProgress } from "../progress";
import { checklistDone, listLeads } from "../ops";
import type { Business, DiscoveryProfile, User } from "@/lib/types";
import type { BrandKit, BusinessPlan, Idea, MarketResearch, SalesKit } from "./schemas";

/**
 * The business memory every AI call receives. Built fresh from the database
 * on each request, so the partner and all modules always share one picture
 * of the business, and the user never has to repeat themselves.
 */

const esc = (v: string) => v.replace(/</g, "‹").replace(/>/g, "›");
const line = (k: string, v: unknown) => (v == null || v === "" ? "" : `${k}: ${esc(String(v))}\n`);

export function profileBlock(p: DiscoveryProfile | null) {
  if (!p) return "<girisimci_profili>Henüz doldurulmadı.</girisimci_profili>";
  return `<girisimci_profili>
${line("Başlangıç bütçesi", p.budget)}${line("İlgi alanları", [...p.interests, p.interestsNote].filter(Boolean).join(", "))}${line("Yetenekler", [...p.skills, p.skillsNote].filter(Boolean).join(", "))}${line("İş deneyimi", p.experience)}${line("Günlük ayırabileceği zaman", `${p.dailyHours} saat`)}${line("Hedef", p.goal)}${line("Risk tercihi", p.risk)}${line("Tercih ettiği iş modelleri", p.preferredModels.join(", "))}${line("Şehir", p.city)}</girisimci_profili>`;
}

export function buildContext(user: User, business: Business | null): string {
  const parts: string[] = [];
  parts.push(`<bugun>${new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</bugun>`);
  parts.push(`<kullanici>\n${line("Ad", user.name)}${line("Paket", plans[user.plan].name)}</kullanici>`);
  parts.push(profileBlock(getProfile(user.id)));

  if (!business) {
    parts.push("<isletme>Kullanıcı henüz bir iş fikri seçmedi.</isletme>");
    return parts.join("\n\n");
  }

  const progress = getProgress(user, business);
  const current = progress.stages.find((s) => s.n === progress.stage);
  parts.push(`<isletme>
${line("Ad", business.name)}${line("Model", business.model)}${line("Kategori", business.category)}${line("Tanım", business.summary)}${line("Aşama", `${progress.stage}/6 — ${current?.title ?? "Büyüme"}`)}${line("Sıradaki önerilen adım", progress.next.title)}</isletme>`);

  const idea = business.idea as Idea | null;
  if (idea) {
    parts.push(`<secilen_fikir>
${line("Özet", idea.oneLiner)}${line("Hedef müşteri", idea.targetCustomers)}${line("Gelir modeli", idea.revenueModel)}${line("Başlangıç maliyeti", `₺${idea.startupCost.min}–${idea.startupCost.max} (${idea.startupCost.basis})`)}${line("Riskler", idea.risks.join("; "))}</secilen_fikir>`);
  }

  const market = getDocumentByType(business.id, "pazar")?.content as MarketResearch | undefined;
  if (market) {
    parts.push(`<hedef_kitle_ve_pazar>
${line("Birincil hedef kitle", market.audience.primary)}${line("Segmentler", market.audience.segments.join("; "))}${line("Konumlandırma", market.positioning.statement)}${line("Fiyat aralığı", `${market.pricing.range} (${market.pricing.basis})`)}</hedef_kitle_ve_pazar>`);
  }

  const plan = getDocumentByType(business.id, "plan")?.content as BusinessPlan | undefined;
  if (plan) {
    parts.push(`<is_plani_ozeti>
${line("Değer önerisi", plan.valueProposition)}${line("Gelir akışları", plan.revenueStreams.map((r) => `${r.name}: ${r.pricing}`).join("; "))}${line("Başabaş", plan.breakEven.statement)}${line("Büyüme hedefleri", plan.growthGoals.map((g) => `${g.horizon}: ${g.goal}`).join("; "))}</is_plani_ozeti>`);
  }

  const brand = getDocumentByType(business.id, "marka")?.content as BrandKit | undefined;
  if (brand) {
    parts.push(`<marka>
${line("Önerilen isim", brand.recommendedName)}${line("Slogan", brand.taglines[0])}${line("Ses tonu", brand.personality.voice)}${line("Karakter", brand.personality.traits.join(", "))}${line("Renkler", brand.palette.map((c) => `${c.name} ${c.hex}`).join(", "))}</marka>`);
  }

  const sales = getDocumentByType(business.id, "satis")?.content as SalesKit | undefined;
  if (sales) {
    parts.push(`<satis_paketleri>\n${sales.packages.map((p) => `- ${esc(p.name)}: ${esc(p.price)}`).join("\n")}\n</satis_paketleri>`);
  }

  const memories = listMemories(business.id, 30);
  parts.push(
    memories.length
      ? `<kararlar_ve_hafiza>\n${memories.map((m) => `- [${m.category}] ${esc(m.fact)} (${m.createdAt.slice(0, 10)})`).join("\n")}\n</kararlar_ve_hafiza>`
      : "<kararlar_ve_hafiza>Henüz kayıtlı karar yok.</kararlar_ve_hafiza>",
  );

  const docs = listDocuments(business.id);
  if (docs.length) {
    parts.push(
      `<belgeler>\n${docs
        .slice(0, 20)
        .map((d) => `- ${esc(d.title)} (${d.type === "not" || d.type === "fikir" ? d.type : moduleById[d.type]?.name ?? d.type}, v${d.version}, ${d.updatedAt.slice(0, 10)})${d.summary ? `: ${esc(d.summary)}` : ""}`)
        .join("\n")}\n</belgeler>`,
    );
  }

  const tasks = listTasks(business.id);
  const open = tasks.filter((t) => t.status === "open");
  const done = tasks.filter((t) => t.status === "done").slice(-8);
  parts.push(
    `<gorevler>\nAçık:\n${open.length ? open.map((t) => `- [id:${t.id}] ${esc(t.title)}${t.dueDate ? ` (son: ${t.dueDate})` : ""}`).join("\n") : "- yok"}\nSon tamamlananlar:\n${done.length ? done.map((t) => `- ${esc(t.title)}`).join("\n") : "- yok"}\n</gorevler>`,
  );

  const goals = listGoals(business.id);
  if (goals.length) {
    parts.push(
      `<hedefler>\n${goals.map((g) => `- ${esc(g.title)}: ${g.current ?? 0}/${g.target ?? "?"} ${esc(g.unit)}${g.deadline ? ` (son: ${g.deadline})` : ""} [${g.status}]`).join("\n")}\n</hedefler>`,
    );
  }

  const leads = listLeads(business.id);
  if (leads.length) {
    const by = (k: string) => leads.filter((l) => l.stage === k).length;
    parts.push(
      `<satis_hatti>\nKeşfet: ${by("kesif")}, İletişim: ${by("iletisim")}, Teklif: ${by("teklif")}, Kazanılan: ${by("kazanildi")}, Kaybedilen: ${by("kaybedildi")}\n${leads
        .filter((l) => l.stage !== "kaybedildi")
        .slice(0, 8)
        .map((l) => `- ${esc(l.name)}${l.company ? ` (${esc(l.company)})` : ""}: ${l.stage}${l.value ? `, ₺${l.value}` : ""}`)
        .join("\n")}\n</satis_hatti>`,
    );
  }
  const setupDone = checklistDone(business.id);
  parts.push(`<sirket_kurulusu>Tamamlanan resmî adımlar: ${setupDone.size ? [...setupDone].join(", ") : "henüz yok"}</sirket_kurulusu>`);

  const fin = financeSummary(business.id);
  parts.push(
    fin.count
      ? `<finans_kullanici_verisi>\nToplam gelir: ₺${fin.income}\nToplam gider: ₺${fin.expense}\nNet: ₺${fin.net}\nKayıt sayısı: ${fin.count}\n</finans_kullanici_verisi>`
      : "<finans_kullanici_verisi>Henüz gelir/gider kaydı yok. Finansal performans hakkında varsayımda bulunma.</finans_kullanici_verisi>",
  );

  return parts.join("\n\n");
}
