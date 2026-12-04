import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspace } from "@/server/auth";
import { getProgress } from "@/server/progress";
import { getDocumentByType, listBusinesses, listMemories } from "@/server/data";
import { Card, CardHead, EmptyNote, ModuleHero, Pill } from "@/components/panel/kit";
import { PhotoVisual } from "@/components/panel/visuals";
import { renameBusiness, switchBusiness } from "../actions";
import { ArrowRight, Check } from "@/components/ui/icons";
import { relativeTime } from "@/lib/format";
import type { Idea } from "@/server/ai/schemas";

export const metadata: Metadata = { title: "İşletmem" };

export default async function BusinessPage() {
  const { user, business } = await getWorkspace();
  if (!business) {
    return (
      <div className="space-y-5">
        <ModuleHero title="İşletmen burada şekillenecek." sub="Bir iş fikri seçtiğinde işletmenin tüm bilgileri bu sayfada toplanır." action={<Link href="/panel/kesif" className="btn btn-plum h-11 px-5 text-[0.875rem]">Fikir Keşfine Git <ArrowRight className="arrow" size={15} /></Link>} visual={<PhotoVisual variant="steps" />} />
        <EmptyNote>Henüz bir işletme yok.</EmptyNote>
      </div>
    );
  }
  const progress = getProgress(user, business);
  const idea = business.idea as Idea | null;
  const ideaDoc = getDocumentByType(business.id, "fikir");
  const memories = listMemories(business.id, 12);
  const others = listBusinesses(user.id).filter((b) => b.id !== business.id);

  return (
    <div className="space-y-5">
      <ModuleHero title={business.name} sub={business.summary} action={<Pill>{business.model} · Aşama {progress.stage}/6</Pill>} visual={<PhotoVisual variant="steps" />} />
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-6">
          <CardHead title="Yolculuk" sub="Her aşama, gerçek kayıtların tamamlandığında ilerler." />
          <ol className="mt-5 space-y-3">
            {progress.stages.map((s) => (
              <li key={s.n} className="flex items-start gap-3">
                <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[0.72rem] font-semibold ${s.done ? "bg-lav-deep text-white" : s.current ? "border-2 border-lav-deep text-lav-deep" : "border border-stone-deep text-faint"}`}>
                  {s.done ? <Check size={12} /> : s.n}
                </span>
                <span>
                  <span className={`block text-[0.9rem] ${s.current ? "font-semibold" : ""}`}>{s.title}</span>
                  <span className="text-[0.78rem] text-mute">{s.detail}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link href={progress.next.href} className="btn btn-plum btn-sm mt-6">
            Sıradaki: {progress.next.title} <ArrowRight size={14} />
          </Link>
        </Card>
        <div className="space-y-5">
          <Card className="p-6">
            <CardHead title="İşletme bilgileri" />
            <form action={renameBusiness} className="mt-4 flex gap-2">
              <label htmlFor="bname" className="sr-only">İşletme adı</label>
              <input id="bname" name="name" defaultValue={business.name} maxLength={80} className="field !h-11" />
              <button type="submit" className="btn btn-ink btn-sm !h-11">Kaydet</button>
            </form>
            {idea && (
              <dl className="mt-5 space-y-2.5 text-[0.84rem]">
                <div><dt className="text-mute">Hedef müşteri</dt><dd>{idea.targetCustomers}</dd></div>
                <div><dt className="text-mute">Gelir modeli</dt><dd>{idea.revenueModel}</dd></div>
              </dl>
            )}
            {ideaDoc && (
              <Link href={`/panel/belgeler/${ideaDoc.id}`} className="mt-4 inline-flex items-center gap-1 text-[0.8rem] font-medium text-lav-deep hover:underline">
                Fikir kartını aç <ArrowRight size={13} />
              </Link>
            )}
          </Card>
          <Card className="p-6">
            <CardHead title="İş hafızası" sub="AI asistanının bildiği kararlar ve bilgiler." />
            {memories.length ? (
              <ul className="mt-4 space-y-3">
                {memories.map((m) => (
                  <li key={m.id} className="border-l-2 border-lav/40 pl-3 text-[0.82rem] text-ink-2">
                    {m.fact}
                    <span className="block text-[0.68rem] text-faint">{m.category} · {relativeTime(m.createdAt)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[0.84rem] text-mute">Henüz kayıtlı karar yok.</p>
            )}
          </Card>
          {others.length > 0 && (
            <Card className="p-6">
              <CardHead title="Diğer işletmelerin" />
              <ul className="mt-3 space-y-2">
                {others.map((b) => (
                  <li key={b.id}>
                    <form action={switchBusiness.bind(null, b.id)}>
                      <button type="submit" className="flex w-full items-center justify-between rounded-xl bg-white/60 px-4 py-3 text-left text-[0.86rem] hover:bg-white">
                        {b.name} <ArrowRight size={14} />
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
