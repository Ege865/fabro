import "server-only";
import { z } from "zod";
import { modules, moduleHref, type ModuleId } from "@/config/modules";
import { markdownToBlocks } from "@/lib/blocks";
import type { Business, User } from "@/lib/types";
import {
  addMemory,
  createGoal,
  createTask,
  listTasks,
  logEvent,
  saveDocument,
  setTaskStatus,
  updateBusiness,
} from "../data";
import type { ChatTool } from "./provider";
import { addLead } from "../ops";

const moduleIds = modules.map((m) => m.id) as [ModuleId, ...ModuleId[]];

function addDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Keeps per-tool input inference while collecting tools in one array. */
function tool<S extends z.ZodObject>(t: ChatTool<S>): ChatTool {
  return t as unknown as ChatTool;
}

/** Tools the AI partner can use. Every one writes real records, scoped to this business. */
export function partnerTools(user: User, business: Business): ChatTool[] {
  const log = (type: string, data: unknown) => logEvent(user.id, business.id, type, data);
  let tasksThisTurn = 0;

  const tools: ChatTool[] = [
    tool({
      name: "create_task",
      description: "Kullanıcının görev listesine somut, yapılabilir bir görev ekler.",
      schema: z.object({
        title: z.string().describe("Fiille başlayan kısa görev başlığı"),
        description: z.string().describe("Nasıl yapılacağına dair 1-3 cümle; gerek yoksa boş"),
        module: z.enum(moduleIds).nullable().describe("İlgili FABRO modülü, yoksa null"),
        due_in_days: z.number().int().nullable().describe("Kaç gün içinde yapılmalı, belirsizse null"),
      }),
      run: async (i) => {
        if (tasksThisTurn >= 5) return { result: { ok: false, reason: "Bu yanıtta en fazla 5 görev eklenebilir." } };
        tasksThisTurn++;
        const task = createTask({
          businessId: business.id,
          title: i.title,
          description: i.description,
          module: i.module,
          dueDate: i.due_in_days != null ? addDays(i.due_in_days) : null,
          source: "ai",
        });
        log("ai_task_created", { taskId: task.id, title: task.title });
        return { result: { ok: true, task_id: task.id }, action: { type: "task", label: task.title, href: "/panel#gorevler" } };
      },
    }),
    tool({
      name: "complete_task",
      description: "Bağlamdaki görev kimliğiyle bir görevi tamamlandı olarak işaretler.",
      schema: z.object({ task_id: z.string() }),
      run: async (i) => {
        const owned = listTasks(business.id).some((t) => t.id === i.task_id);
        if (!owned) return { result: { ok: false, reason: "Görev bulunamadı." } };
        const task = setTaskStatus(i.task_id, business.id, "done");
        log("ai_task_completed", { taskId: i.task_id });
        return { result: { ok: true }, action: task ? { type: "task_done", label: task.title } : undefined };
      },
    }),
    tool({
      name: "add_goal",
      description: "Ölçülebilir bir iş hedefi kaydeder.",
      schema: z.object({
        title: z.string(),
        metric: z.string().describe("Ne ölçülecek, örn. 'Aylık müşteri sayısı'"),
        target: z.number().nullable(),
        unit: z.string().describe("Örn. '₺', 'müşteri', 'sipariş'"),
        deadline_in_days: z.number().int().nullable(),
      }),
      run: async (i) => {
        const goal = createGoal({
          businessId: business.id,
          title: i.title,
          metric: i.metric,
          target: i.target,
          unit: i.unit,
          deadline: i.deadline_in_days != null ? addDays(i.deadline_in_days) : null,
        });
        log("ai_goal_created", { goalId: goal.id });
        return { result: { ok: true, goal_id: goal.id }, action: { type: "goal", label: goal.title, href: "/panel/yonetim#hedefler" } };
      },
    }),
    tool({
      name: "remember",
      description: "Kullanıcının verdiği bir kararı, kalıcı tercihini veya kısıtını iş hafızasına kaydeder.",
      schema: z.object({
        category: z.enum(["karar", "tercih", "bilgi", "kisit"]),
        fact: z.string().describe("Tek cümle, tarihsiz ve kendi başına anlaşılır"),
      }),
      run: async (i) => {
        addMemory({ businessId: business.id, category: i.category, fact: i.fact, source: "ortak" });
        log("ai_memory_added", { category: i.category });
        return { result: { ok: true }, action: { type: "memory", label: i.fact } };
      },
    }),
    tool({
      name: "save_document",
      description: "Hazırladığın bir metni, planı, listeyi veya şablonu kullanıcının belgelerine kaydeder.",
      schema: z.object({
        title: z.string(),
        summary: z.string().describe("Tek cümlelik özet"),
        markdown: z.string().describe("Belgenin tamamı, Markdown biçiminde"),
      }),
      run: async (i) => {
        const doc = saveDocument({
          businessId: business.id,
          type: "not",
          title: i.title,
          summary: i.summary,
          blocks: markdownToBlocks(i.markdown),
          content: { markdown: i.markdown },
        });
        log("ai_document_saved", { documentId: doc.id });
        return { result: { ok: true, document_id: doc.id }, action: { type: "document", label: doc.title, href: `/panel/belgeler/${doc.id}` } };
      },
    }),
    tool({
      name: "update_business",
      description: "İşletmenin adını veya tek cümlelik tanımını günceller.",
      schema: z.object({ name: z.string().nullable(), summary: z.string().nullable() }),
      run: async (i) => {
        updateBusiness(business.id, user.id, { name: i.name ?? undefined, summary: i.summary ?? undefined });
        log("ai_business_updated", i);
        return { result: { ok: true }, action: { type: "business", label: i.name ? `İşletme adı: ${i.name}` : "İşletme tanımı güncellendi" } };
      },
    }),
    tool({
      name: "add_lead",
      description: "Kullanıcının bahsettiği potansiyel bir müşteriyi satış hattına (Keşfet aşaması) ekler.",
      schema: z.object({
        name: z.string().describe("Kişi adı"),
        company: z.string().describe("Firma, yoksa boş"),
        contact: z.string().describe("E-posta/telefon, bilinmiyorsa boş"),
        value: z.number().nullable().describe("Tahmini satış tutarı ₺, bilinmiyorsa null"),
        note: z.string().describe("Kısa not"),
      }),
      run: async (i) => {
        const lead = addLead({ businessId: business.id, name: i.name, company: i.company, contact: i.contact, value: i.value, note: i.note, source: "ortak" });
        log("ai_lead_added", { leadId: lead.id });
        return { result: { ok: true, lead_id: lead.id }, action: { type: "task", label: `Müşteri adayı: ${lead.name}`, href: "/panel/satis" } };
      },
    }),
    tool({
      name: "suggest_module",
      description: "Kullanıcıyı kapsamlı çıktı üretecek FABRO modülüne yönlendiren bir bağlantı gösterir.",
      schema: z.object({ module: z.enum(moduleIds), reason: z.string() }),
      run: async (i) => {
        const m = modules.find((x) => x.id === i.module)!;
        return { result: { ok: true }, action: { type: "navigate", label: m.name, href: moduleHref(m.id) } };
      },
    }),
  ];
  return tools;
}
