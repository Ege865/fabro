"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getWorkspace } from "@/server/auth";
import {
  addMemory,
  addTransaction,
  createGoal,
  createTask,
  deleteGoal,
  deleteTask,
  deleteTransaction,
  getBusiness,
  logEvent,
  setActiveBusiness,
  setTaskStatus,
  setUserPlan,
  updateBusiness,
  updateGoal,
  updateUserName,
} from "@/server/data";
import { isPlanId } from "@/config/plans";

async function needBusiness() {
  const { user, business } = await getWorkspace();
  if (!business) throw new Error("no business");
  return { user, business };
}

export async function toggleTask(taskId: string, done: boolean) {
  const { user, business } = await needBusiness();
  setTaskStatus(taskId, business.id, done ? "done" : "open");
  logEvent(user.id, business.id, done ? "task_completed" : "task_reopened", { taskId });
  revalidatePath("/panel", "layout");
}

export async function addTask(form: FormData) {
  const { business } = await needBusiness();
  const title = z.string().trim().min(1).max(200).safeParse(form.get("title"));
  if (!title.success) return;
  const due = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).safeParse(form.get("due"));
  createTask({ businessId: business.id, title: title.data, dueDate: due.success ? due.data : null, source: "user" });
  revalidatePath("/panel", "layout");
}

export async function removeTask(taskId: string) {
  const { business } = await needBusiness();
  deleteTask(taskId, business.id);
  revalidatePath("/panel", "layout");
}

const GoalInput = z.object({
  title: z.string().trim().min(1).max(200),
  target: z.coerce.number().positive().optional().or(z.literal("").transform(() => undefined)),
  unit: z.string().trim().max(30).default(""),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("").transform(() => undefined)),
});

export async function addGoal(form: FormData) {
  const { business } = await needBusiness();
  const parsed = GoalInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  createGoal({ businessId: business.id, title: parsed.data.title, target: parsed.data.target ?? null, unit: parsed.data.unit, deadline: parsed.data.deadline ?? null });
  revalidatePath("/panel", "layout");
}

export async function setGoalProgress(goalId: string, current: number) {
  const { business } = await needBusiness();
  if (!Number.isFinite(current) || current < 0) return;
  updateGoal(goalId, business.id, { current });
  revalidatePath("/panel", "layout");
}

export async function setGoalDone(goalId: string, done: boolean) {
  const { business } = await needBusiness();
  updateGoal(goalId, business.id, { status: done ? "done" : "active" });
  revalidatePath("/panel", "layout");
}

export async function removeGoal(goalId: string) {
  const { business } = await needBusiness();
  deleteGoal(goalId, business.id);
  revalidatePath("/panel", "layout");
}

const TxInput = z.object({
  kind: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive().max(1e10),
  category: z.string().trim().min(1).max(60),
  note: z.string().trim().max(200).default(""),
  customer: z.string().trim().max(120).default(""),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export interface TxState {
  error?: string;
  ok?: number;
}

export async function addTx(_prev: TxState, form: FormData): Promise<TxState> {
  const { user, business } = await needBusiness();
  const raw = Object.fromEntries(form) as Record<string, string>;
  raw.amount = (raw.amount ?? "").replace(/\./g, "").replace(",", ".");
  const parsed = TxInput.safeParse(raw);
  if (!parsed.success) return { error: "Tutar, kategori ve tarih gerekli." };
  addTransaction({ businessId: business.id, ...parsed.data });
  logEvent(user.id, business.id, "transaction_added", { kind: parsed.data.kind });
  revalidatePath("/panel", "layout");
  return { ok: Date.now() };
}

export async function removeTx(txId: string) {
  const { business } = await needBusiness();
  deleteTransaction(txId, business.id);
  revalidatePath("/panel", "layout");
}

export async function renameBusiness(form: FormData) {
  const { user, business } = await needBusiness();
  const name = z.string().trim().min(1).max(80).safeParse(form.get("name"));
  if (!name.success) return;
  updateBusiness(business.id, user.id, { name: name.data });
  revalidatePath("/panel", "layout");
}

export async function switchBusiness(businessId: string) {
  const { user } = await getWorkspace();
  if (getBusiness(businessId, user.id)) setActiveBusiness(user.id, businessId);
  revalidatePath("/panel", "layout");
}

/**
 * Development-only plan switch. In production plans change only through the
 * payment provider's webhook (see README → Ödeme altyapısı).
 */
export async function devActivatePlan(form: FormData) {
  if (process.env.NODE_ENV === "production") return;
  const { user } = await getWorkspace();
  const plan = form.get("plan");
  if (isPlanId(plan)) setUserPlan(user.id, plan);
  redirect("/panel/abonelik");
}

/** Records the chosen logo concept in the business memory so every module uses it. */
export async function chooseLogo(title: string) {
  const { user, business } = await needBusiness();
  const t = z.string().trim().min(1).max(200).safeParse(title);
  if (!t.success) return;
  addMemory({ businessId: business.id, category: "karar", fact: `Logo konsepti olarak "${t.data}" seçildi.`, source: "marka" });
  logEvent(user.id, business.id, "logo_chosen", { title: t.data });
  revalidatePath("/panel", "layout");
}

export async function updateProfileName(form: FormData) {
  const { user } = await getWorkspace();
  const name = z.string().trim().min(2).max(80).safeParse(form.get("name"));
  if (!name.success) return;
  updateUserName(user.id, name.data);
  revalidatePath("/panel", "layout");
}
