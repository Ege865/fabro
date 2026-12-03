import type { Metadata } from "next";
import { getWorkspace } from "@/server/auth";
import { financeSummary, listGoals, listTasks, listTransactions } from "@/server/data";
import { EmptyState, PageHead, Panel } from "@/components/panel/bits";
import { Goals, PricingCalculator, TransactionForm, TransactionList } from "@/components/panel/management";
import { TaskList } from "@/components/panel/task-list";
import { formatMonth, formatPercent, formatTL } from "@/lib/format";

export const metadata: Metadata = { title: "İş yönetimi" };

export default async function ManagementPage() {
  const { business } = await getWorkspace();
  if (!business) {
    return (
      <div>
        <PageHead eyebrow="Yönetim · Aşama 6" title="İş yönetimi" />
        <EmptyState title="Önce fikrini seç." body="Gelir-gider, hedef ve görev takibi seçtiğin işletmeye bağlı çalışır." href="/panel/kesif" cta="Fikir keşfine git" />
      </div>
    );
  }
  const fin = financeSummary(business.id);
  const txs = listTransactions(business.id).slice(0, 30);
  const goals = listGoals(business.id);
  const tasks = listTasks(business.id);
  const maxBar = Math.max(1, ...fin.byMonth.flatMap((m) => [m.income, m.expense]));

  return (
    <div>
      <PageHead
        eyebrow="Yönetim · Aşama 6"
        title="İş yönetimi"
        lead={<p>Buradaki her rakam senin girdiğin kayıtlardan hesaplanır. Veri yoksa grafik de yok.</p>}
      />

      {/* numbers */}
      <section aria-label="Özet" className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line-soft bg-line-soft lg:grid-cols-4">
        {[
          { k: "Toplam gelir", v: fin.count ? formatTL(fin.income) : "—" },
          { k: "Toplam gider", v: fin.count ? formatTL(fin.expense) : "—" },
          { k: "Net", v: fin.count ? formatTL(fin.net) : "—", tone: fin.net < 0 ? "text-err" : "" },
          { k: "Kâr marjı", v: fin.margin == null ? "—" : formatPercent(fin.margin) },
        ].map((x) => (
          <div key={x.k} className="bg-paper p-5 sm:p-6">
            <p className="text-[0.78rem] text-mute">{x.k}</p>
            <p className={`mt-2 font-display text-[clamp(1.5rem,2.6vw,2.1rem)] leading-none tabular-nums ${x.tone ?? ""}`}>{x.v}</p>
          </div>
        ))}
      </section>
      <p className="mt-2 text-[0.75rem] text-faint">{fin.count ? `${fin.count} kayda göre` : "Henüz kayıt yok"}</p>

      <div className="mt-8 grid gap-5 lg:grid-cols-[22rem_1fr]">
        <Panel title="Yeni kayıt">
          <TransactionForm />
        </Panel>
        <div className="space-y-5">
          {fin.byMonth.length > 0 && (
            <Panel title="Aylara göre">
              <div className="flex h-44 items-end gap-3 pt-4" role="img" aria-label="Aylık gelir ve gider grafiği">
                {fin.byMonth.map((m) => (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex h-36 w-full items-end justify-center gap-1">
                      <div className="w-1/3 max-w-5 rounded-t-[3px] bg-ink transition-[height] duration-700" style={{ height: `${(m.income / maxBar) * 100}%` }} title={`Gelir ${formatTL(m.income)}`} />
                      <div className="w-1/3 max-w-5 rounded-t-[3px] bg-stone-deep transition-[height] duration-700" style={{ height: `${(m.expense / maxBar) * 100}%` }} title={`Gider ${formatTL(m.expense)}`} />
                    </div>
                    <span className="font-mono text-[0.68rem] text-faint">{formatMonth(m.month + "-15")}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-5 text-[0.75rem] text-mute">
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-ink" />Gelir</span>
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-stone-deep" />Gider</span>
              </div>
            </Panel>
          )}
          <Panel title="Kayıtlar">
            <TransactionList items={txs} />
          </Panel>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel title="Hedefler" id="hedefler">
          <Goals goals={goals} />
        </Panel>
        <Panel title="Görevler">
          <TaskList tasks={tasks} />
        </Panel>
      </div>

      <Panel title="Fiyatlandırma hesaplayıcı" className="mt-5">
        <PricingCalculator />
      </Panel>
    </div>
  );
}
