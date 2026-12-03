import { z } from "zod";
import { userOrNull } from "@/server/auth";
import { editDocument, getActiveBusiness, getDocument, logEvent } from "@/server/data";
import { blocksToMarkdown } from "@/lib/blocks";
import { fail, json, unauthorized } from "@/server/http";

const Str = z.string().max(20000);
const BlockSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("heading"), text: Str }),
  z.object({ kind: z.literal("paragraph"), text: Str, label: Str.optional() }),
  z.object({ kind: z.literal("list"), title: Str.optional(), items: z.array(Str), ordered: z.boolean().optional() }),
  z.object({
    kind: z.literal("facts"),
    title: Str.optional(),
    items: z.array(z.object({ label: Str, value: Str, basis: z.enum(["dogrulanmis", "tahmin", "varsayim"]).optional() })),
  }),
  z.object({ kind: z.literal("table"), title: Str.optional(), columns: z.array(Str), rows: z.array(z.array(Str)) }),
  z.object({ kind: z.literal("swot"), strengths: z.array(Str), weaknesses: z.array(Str), opportunities: z.array(Str), threats: z.array(Str) }),
  z.object({ kind: z.literal("palette"), colors: z.array(z.object({ name: Str, hex: Str, usage: Str })) }),
  z.object({
    kind: z.literal("cards"),
    title: Str.optional(),
    items: z.array(z.object({ title: Str, subtitle: Str.optional(), body: Str, meta: z.array(Str).optional() })),
  }),
  z.object({ kind: z.literal("note"), tone: z.enum(["assumption", "warning", "info"]), text: Str }),
  z.object({ kind: z.literal("sources"), items: z.array(z.object({ title: Str, url: Str })) }),
  z.object({ kind: z.literal("markdown"), text: Str }),
]);
const Patch = z.object({ title: z.string().min(1).max(200), blocks: z.array(BlockSchema).max(400) });

async function load(ctx: RouteContext<"/api/documents/[id]">) {
  const user = await userOrNull();
  if (!user) return { error: unauthorized() } as const;
  const business = getActiveBusiness(user);
  const { id } = await ctx.params;
  const doc = business ? getDocument(id, business.id) : null;
  if (!business || !doc) return { error: fail(404, "Belge bulunamadı.") } as const;
  return { user, business, doc } as const;
}

/** Export: ?format=md downloads Markdown. PDF export uses the print view on the document page. */
export async function GET(req: Request, ctx: RouteContext<"/api/documents/[id]">) {
  const r = await load(ctx);
  if ("error" in r) return r.error;
  const md = blocksToMarkdown(r.doc.title, r.doc.blocks);
  const filename = `${r.doc.title.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").toLocaleLowerCase("tr-TR") || "belge"}.md`;
  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
    },
  });
}

export async function PATCH(req: Request, ctx: RouteContext<"/api/documents/[id]">) {
  const r = await load(ctx);
  if ("error" in r) return r.error;
  const parsed = Patch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(400, "Belge kaydedilemedi: içerik geçersiz.");
  const doc = editDocument(r.doc.id, r.business.id, parsed.data);
  logEvent(r.user.id, r.business.id, "document_edited", { documentId: r.doc.id });
  return json({ version: doc?.version });
}
