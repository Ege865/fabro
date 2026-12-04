import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspace } from "@/server/auth";
import { listDocuments } from "@/server/data";
import { EmptyState, PageHead } from "@/components/panel/bits";
import { ArrowUpRight } from "@/components/ui/icons";
import { moduleById } from "@/config/modules";
import { formatDate } from "@/lib/format";
import type { DocumentType } from "@/lib/types";

export const metadata: Metadata = { title: "Belgeler" };

const typeLabel = (t: DocumentType) => (t === "fikir" ? "Fikir kartı" : t === "not" ? "İş ortağından" : moduleById[t]?.name ?? t);

export default async function DocumentsPage() {
  const { business } = await getWorkspace();
  const docs = business ? listDocuments(business.id) : [];
  return (
    <div>
      <PageHead eyebrow="Belgeler" title="Hazırladıklarımız" lead={<p>Modüllerin ve iş ortağının ürettiği her belge burada. Düzenleyebilir, Markdown veya PDF olarak dışa aktarabilirsin.</p>} />
      {docs.length === 0 ? (
        <EmptyState title="Henüz belge yok." body="Bir iş fikri seçtiğinde ilk belgen, fikir kartın, burada olacak." href="/panel/kesif" cta="Fikir keşfine git" />
      ) : (
        <ul className="rounded-[18px] border border-white/80 bg-white/55 px-5 py-2 shadow-[0_20px_44px_-30px_rgba(60,30,40,0.22)] backdrop-blur">
          {docs.map((d) => (
            <li key={d.id}>
              <Link href={`/panel/belgeler/${d.id}`} className="group grid gap-2 border-b border-line-soft py-4 transition-colors last:border-b-0 hover:bg-white/50 sm:grid-cols-[1fr_12rem_8rem_1.5rem] sm:items-center sm:gap-6 sm:-mx-3 sm:rounded-xl sm:px-3">
                <span className="min-w-0">
                  <span className="block truncate text-[1.02rem] font-medium text-ink">{d.title}</span>
                  {d.summary && <span className="mt-1 block truncate text-[0.85rem] text-mute">{d.summary}</span>}
                </span>
                <span className="text-[0.8rem] text-ink-2">{typeLabel(d.type)}</span>
                <span className="font-mono text-[0.72rem] text-faint">
                  v{d.version} · {formatDate(d.updatedAt)}
                </span>
                <ArrowUpRight size={16} className="hidden text-faint transition-colors group-hover:text-ink sm:block" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
