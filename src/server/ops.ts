import "server-only";
import { all, get, id, now, run } from "./db";

/* Operational records: sales pipeline, company setup checklist, public site, password resets. */

type Row = Record<string, unknown>;
const s = (v: unknown) => (v == null ? "" : String(v));

export const leadStages = [
  { key: "kesif", label: "Keşfet" },
  { key: "iletisim", label: "İletişim" },
  { key: "teklif", label: "Teklif" },
  { key: "kazanildi", label: "Satış" },
  { key: "kaybedildi", label: "Kaybedildi" },
] as const;
export type LeadStage = (typeof leadStages)[number]["key"];
export const isLeadStage = (v: unknown): v is LeadStage => leadStages.some((x) => x.key === v);

export interface Lead {
  id: string;
  businessId: string;
  name: string;
  company: string;
  contact: string;
  source: string;
  stage: LeadStage;
  value: number | null;
  note: string;
  createdAt: string;
  updatedAt: string;
}

const toLead = (r: Row): Lead => ({
  id: s(r.id),
  businessId: s(r.business_id),
  name: s(r.name),
  company: s(r.company),
  contact: s(r.contact),
  source: s(r.source),
  stage: s(r.stage) as LeadStage,
  value: r.value == null ? null : Number(r.value),
  note: s(r.note),
  createdAt: s(r.created_at),
  updatedAt: s(r.updated_at),
});

export function listLeads(businessId: string): Lead[] {
  return all<Row>("SELECT * FROM leads WHERE business_id = ? ORDER BY updated_at DESC", businessId).map(toLead);
}
export function getLead(leadId: string, businessId: string): Lead | null {
  const r = get<Row>("SELECT * FROM leads WHERE id = ? AND business_id = ?", leadId, businessId);
  return r ? toLead(r) : null;
}
export function addLead(input: { businessId: string; name: string; company?: string; contact?: string; source?: string; value?: number | null; note?: string; stage?: LeadStage }): Lead {
  const lid = id();
  const t = now();
  run(
    `INSERT INTO leads (id, business_id, name, company, contact, source, stage, value, note, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    lid,
    input.businessId,
    input.name.slice(0, 120),
    (input.company ?? "").slice(0, 120),
    (input.contact ?? "").slice(0, 160),
    input.source ?? "manuel",
    input.stage ?? "kesif",
    input.value ?? null,
    (input.note ?? "").slice(0, 2000),
    t,
    t,
  );
  return getLead(lid, input.businessId)!;
}
export function updateLead(leadId: string, businessId: string, patch: Partial<Pick<Lead, "stage" | "value" | "note" | "name" | "company" | "contact">>) {
  const l = getLead(leadId, businessId);
  if (!l) return null;
  const n = { ...l, ...patch };
  run(
    "UPDATE leads SET name = ?, company = ?, contact = ?, stage = ?, value = ?, note = ?, updated_at = ? WHERE id = ?",
    n.name,
    n.company,
    n.contact,
    n.stage,
    n.value,
    n.note.slice(0, 2000),
    now(),
    leadId,
  );
  return getLead(leadId, businessId);
}
export function deleteLead(leadId: string, businessId: string) {
  run("DELETE FROM leads WHERE id = ? AND business_id = ?", leadId, businessId);
}

/* Company setup checklist */
export function checklistDone(businessId: string): Set<string> {
  return new Set(all<Row>("SELECT item FROM checklist WHERE business_id = ?", businessId).map((r) => s(r.item)));
}
export function setChecklist(businessId: string, item: string, done: boolean) {
  if (done) run("INSERT OR IGNORE INTO checklist (business_id, item, done_at) VALUES (?, ?, ?)", businessId, item, now());
  else run("DELETE FROM checklist WHERE business_id = ? AND item = ?", businessId, item);
}

/* Public one-page site */
export interface SiteConfig {
  businessId: string;
  slug: string;
  published: boolean;
  contactEmail: string;
}
const toSite = (r: Row): SiteConfig => ({ businessId: s(r.business_id), slug: s(r.slug), published: Number(r.published) === 1, contactEmail: s(r.contact_email) });

export function getSite(businessId: string): SiteConfig | null {
  const r = get<Row>("SELECT * FROM sites WHERE business_id = ?", businessId);
  return r ? toSite(r) : null;
}
export function getSiteBySlug(slug: string): SiteConfig | null {
  const r = get<Row>("SELECT * FROM sites WHERE slug = ?", slug);
  return r ? toSite(r) : null;
}
export function slugify(v: string) {
  return (
    v
      .toLocaleLowerCase("tr-TR")
      .replace(/ı/g, "i")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "isletme"
  );
}
export function saveSite(businessId: string, input: { slug: string; published: boolean; contactEmail: string }): { ok: true } | { ok: false; error: string } {
  const taken = get<Row>("SELECT business_id FROM sites WHERE slug = ? AND business_id <> ?", input.slug, businessId);
  if (taken) return { ok: false, error: "Bu adres başka bir işletme tarafından kullanılıyor." };
  run(
    `INSERT INTO sites (business_id, slug, published, contact_email, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(business_id) DO UPDATE SET slug = excluded.slug, published = excluded.published, contact_email = excluded.contact_email, updated_at = excluded.updated_at`,
    businessId,
    input.slug,
    input.published ? 1 : 0,
    input.contactEmail,
    now(),
  );
  return { ok: true };
}

/* Password resets: only the SHA-256 of the token is stored. */
export function createReset(tokenHash: string, userId: string) {
  run("DELETE FROM password_resets WHERE user_id = ?", userId);
  run("INSERT INTO password_resets (id, user_id, expires_at) VALUES (?, ?, ?)", tokenHash, userId, new Date(Date.now() + 3600_000).toISOString());
}
export function consumeReset(tokenHash: string): string | null {
  const r = get<Row>("SELECT user_id, expires_at, used_at FROM password_resets WHERE id = ?", tokenHash);
  if (!r || r.used_at || new Date(s(r.expires_at)).getTime() < Date.now()) return null;
  run("UPDATE password_resets SET used_at = ? WHERE id = ?", now(), tokenHash);
  return s(r.user_id);
}
export function setPassword(userId: string, hash: string) {
  run("UPDATE users SET password_hash = ? WHERE id = ?", hash, userId);
  run("DELETE FROM sessions WHERE user_id = ?", userId);
}

/* KVKK: export and delete */
export function exportUserData(userId: string) {
  const user = get<Row>("SELECT id, email, name, plan, credits, created_at FROM users WHERE id = ?", userId);
  const businesses = all<Row>("SELECT * FROM businesses WHERE user_id = ?", userId);
  const per = (sql: string) => businesses.flatMap((b) => all<Row>(sql, s(b.id)));
  return {
    exportedAt: now(),
    user,
    profile: get<Row>("SELECT data FROM profiles WHERE user_id = ?", userId),
    businesses,
    documents: per("SELECT id, business_id, type, title, version, content, updated_at FROM documents WHERE business_id = ?"),
    tasks: per("SELECT * FROM tasks WHERE business_id = ?"),
    goals: per("SELECT * FROM goals WHERE business_id = ?"),
    transactions: per("SELECT * FROM transactions WHERE business_id = ?"),
    leads: per("SELECT * FROM leads WHERE business_id = ?"),
    memories: per("SELECT * FROM memories WHERE business_id = ?"),
    messages: per("SELECT role, content, created_at FROM messages WHERE business_id = ?"),
  };
}
export function deleteUser(userId: string) {
  run("DELETE FROM users WHERE id = ?", userId); // cascades to sessions, profile, businesses and everything under them
  run("DELETE FROM events WHERE user_id = ?", userId);
}
