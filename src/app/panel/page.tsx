import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspace } from "@/server/auth";
import { getProgress } from "@/server/progress";
import { financeSummary, getLatestIdeaSet, getProfile, listDocuments, listGoals, listTasks } from "@/server/data";
import { AiNotice, JourneyBar, Panel } from "@/components/panel/bits";
import { TaskList } from "@/components/panel/task-list";
import { ArrowRight, ArrowUpRight, Spark } from "@/components/ui/icons";
import { firstName, formatPercent, formatTL, greeting, relativeTime } from "@/lib/format";
import { journey, modules } from "@/config/modules";
import { plans } from "@/config/plans";

export const metadata: Metadata = { title: "Genel bakış" };

export default async function DashboardPage() {
  const { user, business } = await getWorkspace();
  const progress = getProgress(user, business);
  const today = new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });

  /* ───── New user: nothing but the first step ───── */
  if (!business) {
    const hasProfile = !!getProfile(user.id);
    const ideaSet = hasProfile ? getLatestIdeaSet(user.id) : null;
    return (
      <div className="animate-rise">
        <AiNotice />
        <p className="eyebrow">{today}</p>
        <h1 className="display mt-3 text-[clamp(2.6rem,6vw,4.6rem)]">Hoş geldin, {firstName(user.name)}.</h1>
        <p className="mt-5 max-w-[40rem] text-[1.05rem] leading-relaxed text-ink-2">
          {ideaSet
            ? "Fikirlerin hazır. Karşılaştır, birini seç; işinin çalışma alanı açılsın."
            : hasProfile
              ? "Profilin kayıtlı. Şimdi sana uygun iş fikirlerini hazırlayalım."
              : "Birlikte altı adımda ilerleyeceğiz. İlki seni tanımak: bütçen, zamanın ve neyi iyi yaptığın. Gerisini bu cevaplar şekillendirecek."}
        </p>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col justify-between rounded-[14px] bg-ink p-7 text-paper sm:p-9">
            <div>
              <p className="eyebrow !text-paper/50">Sıradaki adım · {progress.stage}/6</p>
              <h2 className="display mt-3 text-[clamp(2rem,3.4vw,2.8rem)]">{progress.next.title}</h2>
              <p className="mt-3 max-w-[38ch] text-[0.95rem] leading-relaxed text-paper/65">{progress.next.why}</p>
            </div>
            <Link href={progress.next.href} className="btn btn-paper mt-8 self-start">
              {progress.next.cta} <ArrowRight className="arrow" size={16} />
            </Link>
          </div>
          <Panel title="Yolculuğun">
            <ol className="mt-1">
              {journey.map((j) => {
                const s = progress.stages[j.n - 1];
                return (
                  <li key={j.n} className="flex items-baseline gap-4 border-b border-line-soft py-3 last:border-b-0">
                    <span className={`font-mono text-[0.72rem] ${s.current ? "text-lav" : "text-faint"}`}>0{j.n}</span>
                    <div>
                      <p className={`text-[0.92rem] ${s.done ? "text-faint line-through" : s.current ? "font-medium text-ink" : "text-ink-2"}`}>{j.title}</p>
                      {s.current && <p className="mt-0.5 text-[0.78rem] text-mute">{j.detail}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Panel>
        </div>
        <p className="mt-6 text-[0.82rem] text-mute">
          {plans[user.plan].name} hesabında {user.credits} AI kredin var. Fikir keşfi 5 kredi kullanır.
        </p>
      </div>
    );
  }

  /* ───── Active business ───── */
  const tasks = listTasks(business.id);
  const docs = listDocuments(business.id).slice(0, 5);
  const goals = listGoals(business.id).filter((g) => g.status === "active").slice(0, 3);
  const fin = financeSummary(business.id);
  const openCount = tasks.filter((t) => t.status === "open").length;

  return (
    <div className="animate-rise">
      <AiNotice />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">
            {today} · Aşama {progress.stage} / 6
          </p>
          <h1 className="display mt-3 text-[clamp(2.4rem,5vw,3.8rem)]">
            {greeting()}, {firstName(user.name)}.
          </h1>
          <p className="mt-3 text-[0.98rem] text-ink-2">
            <span className="font-medium text-ink">{business.name}</span> <span className="text-mute">· {business.model}</span>
          </p>
        </div>
        <p className="text-[0.85rem] text-mute lg:text-right">
          {openCount ? `${openCount} açık görev` : "Açık görev yok"} · {progress.completed}/6 aşama tamam
        </p>
      </div>

      <div className="mt-8">
        <JourneyBar stages={progress.stages} />
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          {/* next step */}
          <section className="relative overflow-hidden rounded-[14px] bg-ink p-7 text-paper sm:p-8" aria-labelledby="sirada">
            <p className="eyebrow !text-paper/50">Sıradaki adım</p>
            <h2 id="sirada" className="display mt-3 text-[clamp(1.8rem,3vw,2.5rem)]">{progress.next.title}</h2>
            <p className="mt-3 max-w-[46ch] text-[0.95rem] leading-relaxed text-paper/65">{progress.next.why}</p>
            <Link href={progress.next.href} className="btn btn-paper mt-7">
              {progress.next.cta} <ArrowRight className="arrow" size={16} />
            </Link>
          </section>

          <Panel title="Görevler" id="gorevler" action={<span className="font-mono text-[0.7rem] text-faint">{openCount} açık</span>}>
            <TaskList tasks={tasks} limit={8} />
          </Panel>
        </div>

        <div className="space-y-5">
          {/* partner quick ask */}
          <section className="rounded-[14px] border border-lav-soft bg-lav-mist p-5 sm:p-6" aria-labelledby="ortak-sor">
            <h2 id="ortak-sor" className="flex items-center gap-2 text-[0.9rem] font-medium">
              <Spark size={16} className="text-lav" /> İş ortağına sor
            </h2>
            <form action="/panel/ortak" method="get" className="mt-3">
              <label htmlFor="q" className="sr-only">Sorun</label>
              <textarea
                id="q"
                name="q"
                rows={3}
                required
                maxLength={2000}
                placeholder={`Örn. “${business.name} için ilk müşterimi nasıl bulurum?”`}
                className="field !bg-paper text-[0.9rem]"
              />
              <button type="submit" className="btn btn-ink btn-sm mt-3 w-full">
                Sor <ArrowRight className="arrow" size={15} />
              </button>
            </form>
          </section>

          <Panel title="Son belgeler" action={<Link href="/panel/belgeler" className="text-[0.78rem] text-mute hover:text-ink">Tümü</Link>}>
            {docs.length ? (
              <ul className="divide-y divide-line-soft">
                {docs.map((d) => (
                  <li key={d.id}>
                    <Link href={`/panel/belgeler/${d.id}`} className="group flex items-center justify-between gap-3 py-3">
                      <span className="min-w-0">
                        <span className="block truncate text-[0.9rem] text-ink group-hover:underline group-hover:underline-offset-2">{d.title}</span>
                        <span className="text-[0.72rem] text-faint">
                          v{d.version} · {relativeTime(d.updatedAt)}
                        </span>
                      </span>
                      <ArrowUpRight size={15} className="shrink-0 text-faint group-hover:text-ink" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-3 text-[0.875rem] text-mute">Henüz belge yok.</p>
            )}
          </Panel>

          {fin.count > 0 ? (
            <Panel title="Rakamların" action={<Link href="/panel/yonetim" className="text-[0.78rem] text-mute hover:text-ink">Yönetim</Link>}>
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-[0.75rem] text-mute">Net</dt>
                  <dd className={`font-display text-[1.7rem] tabular-nums ${fin.net < 0 ? "text-err" : "text-ink"}`}>{formatTL(fin.net)}</dd>
                </div>
                <div>
                  <dt className="text-[0.75rem] text-mute">Kâr marjı</dt>
                  <dd className="font-display text-[1.7rem] tabular-nums">{fin.margin == null ? "—" : formatPercent(fin.margin)}</dd>
                </div>
              </dl>
              <p className="mt-2 text-[0.72rem] text-faint">{fin.count} kayda göre · yalnızca senin verin</p>
            </Panel>
          ) : null}

          {goals.length > 0 && (
            <Panel title="Hedefler">
              <ul className="space-y-4">
                {goals.map((g) => {
                  const pct = g.target ? Math.min(1, (g.current ?? 0) / g.target) : 0;
                  return (
                    <li key={g.id}>
                      <div className="flex items-baseline justify-between gap-3 text-[0.875rem]">
                        <span className="text-ink">{g.title}</span>
                        {g.target != null && (
                          <span className="font-mono text-[0.72rem] text-mute">
                            {g.current ?? 0}/{g.target} {g.unit}
                          </span>
                        )}
                      </div>
                      {g.target != null && (
                        <div className="mt-2 h-1 rounded-full bg-line-soft">
                          <div className="h-full rounded-full bg-lav" style={{ width: `${pct * 100}%` }} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Panel>
          )}
        </div>
      </div>

      {/* modules quick access */}
      <section className="mt-12" aria-labelledby="moduller">
        <h2 id="moduller" className="eyebrow mb-4">Modüller</h2>
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line-soft bg-line-soft sm:grid-cols-4">
          {modules
            .filter((m) => m.id !== "kesif")
            .map((m) => {
              const done = progress.docs.has(m.id);
              return (
                <li key={m.id}>
                  <Link href={`/panel/${m.slug}`} className="group flex h-full flex-col justify-between gap-6 bg-paper p-4 transition-colors hover:bg-ivory sm:p-5">
                    <span className="flex items-center justify-between">
                      <span className={`size-1.5 rounded-full ${done ? "bg-ok" : "bg-line"}`} aria-hidden />
                      <ArrowUpRight size={15} className="text-faint transition-colors group-hover:text-ink" />
                    </span>
                    <span>
                      <span className="block text-[0.9rem] font-medium">{m.short}</span>
                      <span className="text-[0.72rem] text-mute">{done ? "Hazır" : m.generator ? "Henüz oluşturulmadı" : "Kendi verinle"}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          <li className="flex flex-col justify-between gap-6 bg-ivory p-4 sm:p-5">
            <span className="font-mono text-[0.7rem] text-faint">{progress.stage}/6</span>
            <span>
              <span className="block text-[0.72rem] text-mute">Şu anki aşaman</span>
              <span className="block text-[0.9rem] font-medium">{progress.stages[progress.stage - 1]?.title}</span>
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
