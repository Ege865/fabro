import "server-only";
import { all, get, run, tx, now, id } from "./db";
import { plans, type PlanId } from "@/config/plans";
import type { ModuleId } from "@/config/modules";
import type {
  Block,
  Business,
  BusinessCategory,
  ChatMessage,
  DiscoveryProfile,
  DocumentRecord,
  DocumentType,
  Goal,
  IdeaSet,
  Memory,
  PartnerAction,
  Task,
  Transaction,
  User,
} from "@/lib/types";
import { isLocale } from "@/i18n/config";

/* ───────────── row mappers ───────────── */

type Row = Record<string, unknown>;
const s = (v: unknown) => (v == null ? "" : String(v));
const sn = (v: unknown) => (v == null ? null : String(v));
const n = (v: unknown) => Number(v ?? 0);
const nn = (v: unknown) => (v == null ? null : Number(v));
const j = <T>(v: unknown, fallback: T): T => {
  if (typeof v !== "string") return fallback;
  try {
    return JSON.parse(v) as T;
  } catch {
    return fallback;
  }
};

function toUser(r: Row): User {
  const locale = s(r.locale);
  return {
    id: s(r.id),
    email: s(r.email),
    name: s(r.name),
    plan: s(r.plan) as PlanId,
    credits: n(r.credits),
    creditsResetAt: sn(r.credits_reset_at),
    locale: isLocale(locale) ? locale : "tr",
    activeBusinessId: sn(r.active_business_id),
    createdAt: s(r.created_at),
  };
}
const toBusiness = (r: Row): Business => ({
  id: s(r.id),
  userId: s(r.user_id),
  name: s(r.name),
  category: s(r.category) as BusinessCategory,
  model: s(r.model),
  summary: s(r.summary),
  idea: j(r.idea, null),
  createdAt: s(r.created_at),
  updatedAt: s(r.updated_at),
});
const toDocument = (r: Row): DocumentRecord => ({
  id: s(r.id),
  businessId: s(r.business_id),
  type: s(r.type) as DocumentType,
  title: s(r.title),
  version: n(r.version),
  summary: s(r.summary),
  blocks: j<Block[]>(r.blocks, []),
  content: j(r.content, null),
  createdAt: s(r.created_at),
  updatedAt: s(r.updated_at),
});
const toTask = (r: Row): Task => ({
  id: s(r.id),
  businessId: s(r.business_id),
  title: s(r.title),
  description: s(r.description),
  status: s(r.status) as Task["status"],
  module: (sn(r.module) as ModuleId | null) ?? null,
  dueDate: sn(r.due_date),
  source: s(r.source) as Task["source"],
  createdAt: s(r.created_at),
  completedAt: sn(r.completed_at),
});
const toGoal = (r: Row): Goal => ({
  id: s(r.id),
  businessId: s(r.business_id),
  title: s(r.title),
  metric: s(r.metric),
  target: nn(r.target),
  current: nn(r.current),
  unit: s(r.unit),
  deadline: sn(r.deadline),
  status: s(r.status) as Goal["status"],
  createdAt: s(r.created_at),
});
const toTransaction = (r: Row): Transaction => ({
  id: s(r.id),
  businessId: s(r.business_id),
  kind: s(r.kind) as Transaction["kind"],
  amount: n(r.amount),
  category: s(r.category),
  note: s(r.note),
  customer: s(r.customer),
  date: s(r.date),
  createdAt: s(r.created_at),
});
const toMemory = (r: Row): Memory => ({
  id: s(r.id),
  businessId: s(r.business_id),
  category: s(r.category) as Memory["category"],
  fact: s(r.fact),
  source: s(r.source),
  createdAt: s(r.created_at),
});
const toMessage = (r: Row): ChatMessage => ({
  id: s(r.id),
  businessId: s(r.business_id),
  role: s(r.role) as ChatMessage["role"],
  content: s(r.content),
  actions: j<PartnerAction[]>(r.actions, []),
  createdAt: s(r.created_at),
});

/* ───────────── users & credits ───────────── */

export function createUser(input: { email: string; name: string; passwordHash: string; plan: PlanId }): User {
  const uid = id();
  const t = now();
  // Paid plans need a completed checkout; until then every account starts on Deneme.
  const startPlan: PlanId = "deneme";
  run(
    `INSERT INTO users (id, email, name, password_hash, plan, credits, credits_reset_at, locale, consent_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, 'tr', ?, ?)`,
    uid,
    input.email,
    input.name,
    input.passwordHash,
    startPlan,
    plans[startPlan].credits,
    t,
    t,
  );
  logEvent(uid, null, "signup", { intendedPlan: input.plan });
  return getUserById(uid)!;
}

export function getUserAuthByEmail(email: string): { user: User; passwordHash: string } | undefined {
  const r = get<Row>("SELECT * FROM users WHERE email = ?", email);
  return r ? { user: toUser(r), passwordHash: s(r.password_hash) } : undefined;
}

export function getUserById(userId: string): User | undefined {
  const r = get<Row>("SELECT * FROM users WHERE id = ?", userId);
  return r ? refreshCredits(toUser(r)) : undefined;
}

/** Monthly credit top-up for paid plans. Unused credits do not roll over. */
function refreshCredits(user: User): User {
  const plan = plans[user.plan];
  if (!plan.purchasable || !user.creditsResetAt) return user;
  if (new Date(user.creditsResetAt).getTime() > Date.now()) return user;
  const next = new Date();
  next.setMonth(next.getMonth() + 1);
  run("UPDATE users SET credits = ?, credits_reset_at = ? WHERE id = ?", plan.credits, next.toISOString(), user.id);
  return { ...user, credits: plan.credits, creditsResetAt: next.toISOString() };
}

export function setUserPlan(userId: string, plan: PlanId) {
  const next = new Date();
  next.setMonth(next.getMonth() + 1);
  run(
    "UPDATE users SET plan = ?, credits = ?, credits_reset_at = ? WHERE id = ?",
    plan,
    plans[plan].credits,
    plans[plan].purchasable ? next.toISOString() : null,
    userId,
  );
  logEvent(userId, null, "plan_changed", { plan });
}

/** Atomically spends credits. Returns false when the balance is too low. */
export function spendCredits(userId: string, amount: number, reason: string, businessId: string | null): boolean {
  const res = run("UPDATE users SET credits = credits - ? WHERE id = ? AND credits >= ?", amount, userId, amount);
  if (Number(res.changes) === 0) return false;
  logEvent(userId, businessId, "credits_spent", { amount, reason });
  return true;
}

export function refundCredits(userId: string, amount: number, reason: string) {
  run("UPDATE users SET credits = credits + ? WHERE id = ?", amount, userId);
  logEvent(userId, null, "credits_refunded", { amount, reason });
}

export function setActiveBusiness(userId: string, businessId: string) {
  run("UPDATE users SET active_business_id = ? WHERE id = ?", businessId, userId);
}

export function updateUserName(userId: string, name: string) {
  run("UPDATE users SET name = ? WHERE id = ?", name, userId);
}

/* ───────────── sessions ───────────── */

export function insertSession(sessionId: string, userId: string, expiresAt: string) {
  run("INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)", sessionId, userId, expiresAt, now());
}
export function findSession(sessionId: string): { userId: string; expiresAt: string } | undefined {
  const r = get<Row>("SELECT user_id, expires_at FROM sessions WHERE id = ?", sessionId);
  return r ? { userId: s(r.user_id), expiresAt: s(r.expires_at) } : undefined;
}
export function deleteSession(sessionId: string) {
  run("DELETE FROM sessions WHERE id = ?", sessionId);
}

/* ───────────── discovery ───────────── */

export function getProfile(userId: string): DiscoveryProfile | null {
  const r = get<Row>("SELECT data FROM profiles WHERE user_id = ?", userId);
  return r ? j<DiscoveryProfile | null>(r.data, null) : null;
}
export function saveProfile(userId: string, profile: DiscoveryProfile) {
  run(
    `INSERT INTO profiles (user_id, data, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`,
    userId,
    JSON.stringify(profile),
    now(),
  );
}

export function saveIdeaSet(userId: string, ideas: unknown[], meta: unknown): string {
  const sid = id();
  run(
    "INSERT INTO idea_sets (id, user_id, ideas, meta, created_at) VALUES (?, ?, ?, ?, ?)",
    sid,
    userId,
    JSON.stringify(ideas),
    JSON.stringify(meta),
    now(),
  );
  return sid;
}
const toIdeaSet = (r: Row): IdeaSet => ({
  id: s(r.id),
  userId: s(r.user_id),
  ideas: j<unknown[]>(r.ideas, []),
  meta: j(r.meta, null),
  createdAt: s(r.created_at),
});
export function getLatestIdeaSet(userId: string): IdeaSet | null {
  const r = get<Row>("SELECT * FROM idea_sets WHERE user_id = ? ORDER BY created_at DESC LIMIT 1", userId);
  return r ? toIdeaSet(r) : null;
}
export function getIdeaSet(setId: string, userId: string): IdeaSet | null {
  const r = get<Row>("SELECT * FROM idea_sets WHERE id = ? AND user_id = ?", setId, userId);
  return r ? toIdeaSet(r) : null;
}

/* ───────────── businesses ───────────── */

export function createBusiness(input: {
  userId: string;
  name: string;
  category: BusinessCategory;
  model: string;
  summary: string;
  idea: unknown;
}): Business {
  const bid = id();
  const t = now();
  run(
    `INSERT INTO businesses (id, user_id, name, category, model, summary, idea, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    bid,
    input.userId,
    input.name,
    input.category,
    input.model,
    input.summary,
    JSON.stringify(input.idea),
    t,
    t,
  );
  setActiveBusiness(input.userId, bid);
  return getBusiness(bid, input.userId)!;
}

export function getBusiness(businessId: string, userId: string): Business | null {
  const r = get<Row>("SELECT * FROM businesses WHERE id = ? AND user_id = ?", businessId, userId);
  return r ? toBusiness(r) : null;
}

export function listBusinesses(userId: string): Business[] {
  return all<Row>("SELECT * FROM businesses WHERE user_id = ? ORDER BY created_at", userId).map(toBusiness);
}

export function getActiveBusiness(user: User): Business | null {
  if (user.activeBusinessId) {
    const b = getBusiness(user.activeBusinessId, user.id);
    if (b) return b;
  }
  const first = listBusinesses(user.id)[0];
  return first ?? null;
}

export function updateBusiness(businessId: string, userId: string, patch: { name?: string; summary?: string }) {
  const b = getBusiness(businessId, userId);
  if (!b) return;
  run(
    "UPDATE businesses SET name = ?, summary = ?, updated_at = ? WHERE id = ?",
    patch.name ?? b.name,
    patch.summary ?? b.summary,
    now(),
    businessId,
  );
}

/* ───────────── documents ───────────── */

/**
 * Module documents are one-per-type; regenerating keeps history in
 * document_versions. Partner notes ("not") always create a new document.
 */
export function saveDocument(input: {
  businessId: string;
  type: DocumentType;
  title: string;
  summary: string;
  blocks: Block[];
  content: unknown;
}): DocumentRecord {
  return tx(() => {
    const t = now();
    const existing =
      input.type === "not"
        ? undefined
        : get<Row>("SELECT * FROM documents WHERE business_id = ? AND type = ?", input.businessId, input.type);
    if (existing) {
      const prev = toDocument(existing);
      run(
        "INSERT INTO document_versions (id, document_id, version, blocks, content, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        id(),
        prev.id,
        prev.version,
        JSON.stringify(prev.blocks),
        JSON.stringify(prev.content),
        t,
      );
      run(
        "UPDATE documents SET title = ?, summary = ?, blocks = ?, content = ?, version = version + 1, updated_at = ? WHERE id = ?",
        input.title,
        input.summary,
        JSON.stringify(input.blocks),
        JSON.stringify(input.content),
        t,
        prev.id,
      );
      return toDocument(get<Row>("SELECT * FROM documents WHERE id = ?", prev.id)!);
    }
    const did = id();
    run(
      `INSERT INTO documents (id, business_id, type, title, version, summary, blocks, content, created_at, updated_at)
       VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?)`,
      did,
      input.businessId,
      input.type,
      input.title,
      input.summary,
      JSON.stringify(input.blocks),
      JSON.stringify(input.content),
      t,
      t,
    );
    return toDocument(get<Row>("SELECT * FROM documents WHERE id = ?", did)!);
  });
}

/** A manual edit by the user: bumps the version and keeps the old one. */
export function editDocument(docId: string, businessId: string, patch: { title: string; blocks: Block[] }) {
  const doc = getDocument(docId, businessId);
  if (!doc) return null;
  tx(() => {
    run(
      "INSERT INTO document_versions (id, document_id, version, blocks, content, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      id(),
      doc.id,
      doc.version,
      JSON.stringify(doc.blocks),
      JSON.stringify(doc.content),
      now(),
    );
    run(
      "UPDATE documents SET title = ?, blocks = ?, version = version + 1, updated_at = ? WHERE id = ?",
      patch.title,
      JSON.stringify(patch.blocks),
      now(),
      doc.id,
    );
  });
  return getDocument(docId, businessId);
}

export function getDocument(docId: string, businessId: string): DocumentRecord | null {
  const r = get<Row>("SELECT * FROM documents WHERE id = ? AND business_id = ?", docId, businessId);
  return r ? toDocument(r) : null;
}
export function getDocumentByType(businessId: string, type: DocumentType): DocumentRecord | null {
  const r = get<Row>(
    "SELECT * FROM documents WHERE business_id = ? AND type = ? ORDER BY updated_at DESC LIMIT 1",
    businessId,
    type,
  );
  return r ? toDocument(r) : null;
}
export function listDocuments(businessId: string): DocumentRecord[] {
  return all<Row>("SELECT * FROM documents WHERE business_id = ? ORDER BY updated_at DESC", businessId).map(toDocument);
}
export function documentTypesPresent(businessId: string): Set<DocumentType> {
  return new Set(
    all<Row>("SELECT DISTINCT type FROM documents WHERE business_id = ?", businessId).map((r) => s(r.type) as DocumentType),
  );
}

/* ───────────── tasks ───────────── */

export function listTasks(businessId: string): Task[] {
  return all<Row>(
    `SELECT * FROM tasks WHERE business_id = ?
     ORDER BY status = 'done', CASE WHEN due_date IS NULL THEN 1 ELSE 0 END, due_date, created_at`,
    businessId,
  ).map(toTask);
}
export function createTask(input: {
  businessId: string;
  title: string;
  description?: string;
  module?: ModuleId | null;
  dueDate?: string | null;
  source: Task["source"];
}): Task {
  const tid = id();
  run(
    `INSERT INTO tasks (id, business_id, title, description, status, module, due_date, source, created_at)
     VALUES (?, ?, ?, ?, 'open', ?, ?, ?, ?)`,
    tid,
    input.businessId,
    input.title.slice(0, 200),
    (input.description ?? "").slice(0, 2000),
    input.module ?? null,
    input.dueDate ?? null,
    input.source,
    now(),
  );
  return toTask(get<Row>("SELECT * FROM tasks WHERE id = ?", tid)!);
}
export function setTaskStatus(taskId: string, businessId: string, status: Task["status"]): Task | null {
  run(
    "UPDATE tasks SET status = ?, completed_at = ? WHERE id = ? AND business_id = ?",
    status,
    status === "done" ? now() : null,
    taskId,
    businessId,
  );
  const r = get<Row>("SELECT * FROM tasks WHERE id = ? AND business_id = ?", taskId, businessId);
  return r ? toTask(r) : null;
}
export function deleteTask(taskId: string, businessId: string) {
  run("DELETE FROM tasks WHERE id = ? AND business_id = ?", taskId, businessId);
}

/* ───────────── goals ───────────── */

export function listGoals(businessId: string): Goal[] {
  return all<Row>("SELECT * FROM goals WHERE business_id = ? ORDER BY status, created_at", businessId).map(toGoal);
}
export function createGoal(input: {
  businessId: string;
  title: string;
  metric?: string;
  target?: number | null;
  current?: number | null;
  unit?: string;
  deadline?: string | null;
}): Goal {
  const gid = id();
  run(
    `INSERT INTO goals (id, business_id, title, metric, target, current, unit, deadline, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
    gid,
    input.businessId,
    input.title.slice(0, 200),
    input.metric ?? "",
    input.target ?? null,
    input.current ?? 0,
    input.unit ?? "",
    input.deadline ?? null,
    now(),
  );
  return toGoal(get<Row>("SELECT * FROM goals WHERE id = ?", gid)!);
}
export function updateGoal(goalId: string, businessId: string, patch: { current?: number; status?: Goal["status"] }) {
  const r = get<Row>("SELECT * FROM goals WHERE id = ? AND business_id = ?", goalId, businessId);
  if (!r) return;
  const g = toGoal(r);
  run(
    "UPDATE goals SET current = ?, status = ? WHERE id = ?",
    patch.current ?? g.current,
    patch.status ?? g.status,
    goalId,
  );
}
export function deleteGoal(goalId: string, businessId: string) {
  run("DELETE FROM goals WHERE id = ? AND business_id = ?", goalId, businessId);
}

/* ───────────── transactions ───────────── */

export function listTransactions(businessId: string): Transaction[] {
  return all<Row>("SELECT * FROM transactions WHERE business_id = ? ORDER BY date DESC, created_at DESC", businessId).map(
    toTransaction,
  );
}
export function addTransaction(input: Omit<Transaction, "id" | "createdAt">): Transaction {
  const xid = id();
  run(
    "INSERT INTO transactions (id, business_id, kind, amount, category, note, customer, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    xid,
    input.businessId,
    input.kind,
    input.amount,
    input.category,
    input.note,
    input.customer.trim(),
    input.date,
    now(),
  );
  return toTransaction(get<Row>("SELECT * FROM transactions WHERE id = ?", xid)!);
}
export function deleteTransaction(txId: string, businessId: string) {
  run("DELETE FROM transactions WHERE id = ? AND business_id = ?", txId, businessId);
}

export interface FinanceSummary {
  count: number;
  income: number;
  expense: number;
  net: number;
  margin: number | null;
  byMonth: { month: string; income: number; expense: number }[];
  topExpenses: { category: string; amount: number }[];
  customers: number;
  customersRecent: number;
}
export function financeSummary(businessId: string): FinanceSummary {
  const totals = get<Row>(
    `SELECT COUNT(*) AS c,
            COALESCE(SUM(CASE WHEN kind = 'income' THEN amount END), 0) AS inc,
            COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount END), 0) AS exp
     FROM transactions WHERE business_id = ?`,
    businessId,
  )!;
  const income = n(totals.inc);
  const expense = n(totals.exp);
  const byMonth = all<Row>(
    `SELECT substr(date, 1, 7) AS m,
            COALESCE(SUM(CASE WHEN kind = 'income' THEN amount END), 0) AS inc,
            COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount END), 0) AS exp
     FROM transactions WHERE business_id = ? GROUP BY m ORDER BY m DESC LIMIT 6`,
    businessId,
  )
    .map((r) => ({ month: s(r.m), income: n(r.inc), expense: n(r.exp) }))
    .reverse();
  const topExpenses = all<Row>(
    `SELECT category, SUM(amount) AS a FROM transactions WHERE business_id = ? AND kind = 'expense'
     GROUP BY category ORDER BY a DESC LIMIT 5`,
    businessId,
  ).map((r) => ({ category: s(r.category), amount: n(r.a) }));
  const cust = get<Row>(
    `SELECT COUNT(DISTINCT lower(customer)) AS all_c,
            COUNT(DISTINCT CASE WHEN date >= date('now', '-30 day') THEN lower(customer) END) AS recent
     FROM transactions WHERE business_id = ? AND kind = 'income' AND customer <> ''`,
    businessId,
  )!;
  return {
    customers: n(cust.all_c),
    customersRecent: n(cust.recent),
    count: n(totals.c),
    income,
    expense,
    net: income - expense,
    margin: income > 0 ? (income - expense) / income : null,
    byMonth,
    topExpenses,
  };
}

/* ───────────── memory & chat ───────────── */

export function listMemories(businessId: string, limit = 40): Memory[] {
  return all<Row>("SELECT * FROM memories WHERE business_id = ? ORDER BY created_at DESC LIMIT ?", businessId, limit).map(
    toMemory,
  );
}
export function addMemory(input: Omit<Memory, "id" | "createdAt">): Memory {
  // The same fact twice adds nothing to the context; return the existing record.
  const dup = get<Row>("SELECT * FROM memories WHERE business_id = ? AND lower(trim(fact)) = lower(trim(?))", input.businessId, input.fact.slice(0, 600));
  if (dup) return toMemory(dup);
  const mid = id();
  run(
    "INSERT INTO memories (id, business_id, category, fact, source, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    mid,
    input.businessId,
    input.category,
    input.fact.slice(0, 600),
    input.source,
    now(),
  );
  return toMemory(get<Row>("SELECT * FROM memories WHERE id = ?", mid)!);
}

export function listMessages(businessId: string, limit = 60): ChatMessage[] {
  return all<Row>(
    "SELECT * FROM (SELECT * FROM messages WHERE business_id = ? ORDER BY created_at DESC LIMIT ?) ORDER BY created_at",
    businessId,
    limit,
  ).map(toMessage);
}
export function addMessage(input: { businessId: string; role: ChatMessage["role"]; content: string; actions?: PartnerAction[] }) {
  const mid = id();
  run(
    "INSERT INTO messages (id, business_id, role, content, actions, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    mid,
    input.businessId,
    input.role,
    input.content,
    JSON.stringify(input.actions ?? []),
    now(),
  );
  return mid;
}

/* ───────────── events (audit + usage log) ───────────── */

export function logEvent(userId: string, businessId: string | null, type: string, data: unknown = {}) {
  run(
    "INSERT INTO events (id, user_id, business_id, type, data, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    id(),
    userId,
    businessId,
    type,
    JSON.stringify(data),
    now(),
  );
}

export function recentActivity(userId: string, businessId: string, limit = 8) {
  return all<Row>(
    "SELECT type, data, created_at FROM events WHERE user_id = ? AND business_id = ? ORDER BY created_at DESC LIMIT ?",
    userId,
    businessId,
    limit,
  ).map((r) => ({ type: s(r.type), data: j<Record<string, unknown>>(r.data, {}), createdAt: s(r.created_at) }));
}

/** Income per calendar month for the last `months` months, zero-filled (real records only). */
export function monthlySeries(businessId: string, months = 6): { month: string; income: number; expense: number }[] {
  const rows = all<Row>(
    `SELECT substr(date, 1, 7) AS m,
            COALESCE(SUM(CASE WHEN kind = 'income' THEN amount END), 0) AS inc,
            COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount END), 0) AS exp
     FROM transactions WHERE business_id = ? GROUP BY m`,
    businessId,
  );
  const byKey = new Map(rows.map((r) => [s(r.m), { income: n(r.inc), expense: n(r.exp) }]));
  const out: { month: string; income: number; expense: number }[] = [];
  const d = new Date();
  d.setDate(1);
  for (let i = months - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    const key = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`;
    out.push({ month: key, ...(byKey.get(key) ?? { income: 0, expense: 0 }) });
  }
  return out;
}
