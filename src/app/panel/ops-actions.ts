"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { endSession, getWorkspace, hashPassword, verifyPassword } from "@/server/auth";
import { addMemory, addTransaction, createTask, getUserAuthByEmail, logEvent } from "@/server/data";
import {
  addLead,
  deleteLead,
  deleteUser,
  getLead,
  isLeadStage,
  saveSite,
  setChecklist,
  setPassword,
  slugify,
  updateLead,
} from "@/server/ops";

async function needBusiness() {
  const { user, business } = await getWorkspace();
  if (!business) throw new Error("no business");
  return { user, business };
}
const refresh = () => revalidatePath("/panel", "layout");
const money = (v: unknown) => {
  const n = Number(String(v ?? "").replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/* ───────────── Sales pipeline ───────────── */

export async function addLeadAction(form: FormData) {
  const { user, business } = await needBusiness();
  const name = z.string().trim().min(1).max(120).safeParse(form.get("name"));
  if (!name.success) return;
  addLead({
    businessId: business.id,
    name: name.data,
    company: String(form.get("company") ?? "").trim(),
    contact: String(form.get("contact") ?? "").trim(),
    value: money(form.get("value")),
    note: String(form.get("note") ?? "").trim(),
  });
  logEvent(user.id, business.id, "lead_added");
  refresh();
}

export async function moveLead(leadId: string, stage: string) {
  const { business } = await needBusiness();
  if (!isLeadStage(stage)) return;
  updateLead(leadId, business.id, { stage });
  refresh();
}

export async function saveLeadNote(leadId: string, note: string) {
  const { business } = await needBusiness();
  updateLead(leadId, business.id, { note: note.slice(0, 2000) });
  refresh();
}

/** Closing a deal books the revenue, so finance and customer counts stay true. */
export async function winLead(leadId: string, amountRaw: string) {
  const { user, business } = await needBusiness();
  const lead = getLead(leadId, business.id);
  const amount = money(amountRaw) ?? lead?.value ?? null;
  if (!lead || !amount) return { error: "Satış tutarını gir." };
  updateLead(leadId, business.id, { stage: "kazanildi", value: amount });
  addTransaction({
    businessId: business.id,
    kind: "income",
    amount,
    category: "Satış",
    note: lead.company ? `${lead.company} · satış hattından` : "Satış hattından",
    customer: lead.name,
    date: new Date().toISOString().slice(0, 10),
  });
  addMemory({ businessId: business.id, category: "bilgi", fact: `${lead.name} müşteri oldu (₺${amount.toLocaleString("tr-TR")}).`, source: "satis" });
  logEvent(user.id, business.id, "lead_won", { amount });
  refresh();
  return { ok: true };
}

export async function removeLead(leadId: string) {
  const { business } = await needBusiness();
  deleteLead(leadId, business.id);
  refresh();
}

/* ───────────── Company setup checklist ───────────── */

export async function toggleChecklist(item: string, done: boolean) {
  const { business } = await needBusiness();
  setChecklist(business.id, item.slice(0, 80), done);
  refresh();
}

export async function checklistToTask(title: string, detail: string) {
  const { business } = await needBusiness();
  createTask({ businessId: business.id, title: title.slice(0, 200), description: detail.slice(0, 2000), source: "system" });
  refresh();
}

/* ───────────── Plans → tasks ───────────── */

export async function importTasks(items: { title: string; description?: string; inDays?: number }[]) {
  const { user, business } = await needBusiness();
  const list = z
    .array(z.object({ title: z.string().trim().min(1).max(200), description: z.string().max(2000).optional(), inDays: z.number().int().min(0).max(365).optional() }))
    .max(30)
    .safeParse(items);
  if (!list.success) return;
  for (const it of list.data) {
    const due = it.inDays != null ? new Date(Date.now() + it.inDays * 864e5).toISOString().slice(0, 10) : null;
    createTask({ businessId: business.id, title: it.title, description: it.description ?? "", dueDate: due, source: "system" });
  }
  logEvent(user.id, business.id, "tasks_imported", { count: list.data.length });
  refresh();
  return { count: list.data.length };
}

/* ───────────── Public site ───────────── */

export interface FormState {
  error?: string;
  ok?: number;
}

export async function saveSiteAction(_prev: FormState, form: FormData): Promise<FormState> {
  const { user, business } = await needBusiness();
  const slug = slugify(String(form.get("slug") ?? business.name));
  const email = z.string().trim().email().or(z.literal("")).safeParse(form.get("email") ?? "");
  if (!email.success) return { error: "Geçerli bir e-posta gir ya da boş bırak." };
  const res = saveSite(business.id, { slug, published: form.get("published") === "on", contactEmail: email.data });
  if (!res.ok) return { error: res.error };
  logEvent(user.id, business.id, "site_saved", { slug });
  refresh();
  return { ok: Date.now() };
}

/* ───────────── Account ───────────── */

export async function changePassword(_prev: { error?: string; ok?: boolean }, form: FormData) {
  const { user } = await getWorkspace();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (next.length < 8) return { error: "Yeni şifre en az 8 karakter olmalı." };
  const found = getUserAuthByEmail(user.email);
  if (!found || !(await verifyPassword(current, found.passwordHash))) return { error: "Mevcut şifre hatalı." };
  setPassword(user.id, await hashPassword(next));
  redirect("/giris?sifre=degisti");
}

export async function deleteAccount(_prev: { error?: string }, form: FormData) {
  const { user } = await getWorkspace();
  if (String(form.get("confirm") ?? "").trim().toLocaleLowerCase("tr-TR") !== "sil") return { error: "Onaylamak için kutuya “sil” yaz." };
  await endSession();
  deleteUser(user.id);
  redirect("/?hesap=silindi");
}
