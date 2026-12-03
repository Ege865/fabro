import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkspace } from "@/server/auth";
import { getDocument } from "@/server/data";
import { DocumentView } from "@/components/panel/document-view";
import { ArrowLeft } from "@/components/ui/icons";
import { relativeTime } from "@/lib/format";

export const metadata: Metadata = { title: "Belge" };

export default async function DocumentPage({ params }: PageProps<"/panel/belgeler/[id]">) {
  const { id } = await params;
  const { business } = await getWorkspace();
  const doc = business ? getDocument(id, business.id) : null;
  if (!doc) notFound();
  return (
    <div>
      <Link href="/panel/belgeler" className="no-print mb-6 inline-flex items-center gap-2 text-[0.85rem] text-mute hover:text-ink">
        <ArrowLeft size={15} /> Belgeler
      </Link>
      <DocumentView id={doc.id} title={doc.title} version={doc.version} updatedLabel={relativeTime(doc.updatedAt)} blocks={doc.blocks} />
    </div>
  );
}
