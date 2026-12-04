import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspace } from "@/server/auth";
import { financeSummary, listGoals, listTasks, listTransactions, monthlySeries } from "@/server/data";
import { Card, CardHead, EmptyNote, ModuleHero, StatCard } from "@/components/panel/kit";
import { Tabs } from "@/components/panel/tabs";
import { Goals, PricingCalculator, TransactionForm, TransactionList } from "@/components/panel/management";
import { TaskList } from "@/components/panel/task-list";
import { BarsVisual } from "@/components/panel/visuals";
import { ArrowRight, Check, Briefcase, PieChart, Users } from "@/components/ui/icons";
import { formatTL } from "@/lib/format";

export const metadata: Metadata = { title: "İş Yönetimi" };

const tabIndex: Record<string, number> = { genel: 0, gorevler: 1, finans: 2, hedefler: 3 };
const pct = (now: number, prev: number) => (prev > 0 ? ((now - prev) / prev) * 100 : null);

function dueText(iso: string | null) {
  if (!iso) return "";
  const days = Math.round((new Date(iso + "T12:00:00").getTime() - Date.now()) / 864e5);
  if (days < 0) return "Gecikti";
  if (days === 0) return "Bugün";
  if (days === 1) return "Yarın";
  return new Date(iso + "T12:00:00").toLocaleDateString("tr-TR", { weekday: "short" });
}

export default async function ManagementPage({ searchParams }: PageProps<"/panel/yonetim">) {
  const { business } = await getWorkspace();
  const sp = await searchParams;
  const hero = (
    <ModuleHero
      title="İşini kolayca yönet."
      sub="Tüm iş süreçlerini tek bir yerden takip et, hedeflerine odaklan."
      action={
        <Link href={business ? "/panel/yonetim?sekme=finans" : "/panel/kesif"} className="btn btn-plum h-11 px-5 text-[0.875rem]">
          {business ? "Kayıt Ekle" : "Önce fikrini seç"} <ArrowRight className="arrow" size={15} />
        </Link>
      }
      visual={<BarsVisual />}
    />
  );
  if (!business) {
    return (
      <div className="space-y-5">
        {hero}
        <EmptyNote>Gelir-gider, hedef ve görev takibi seçtiğin işletmeye bağlı çalışır.</EmptyNote>
      </div>
    );
  }

  const fin = financeSummary(business.id);
  const series = monthlySeries(business.id, 6);
  const inc = series.map((s) => s.income);
  const thisM = series.at(-1)!;
  const lastM = series.at(-2)!;
  const marginNow = thisM.income > 0 ? ((thisM.income - thisM.expense) / thisM.income) * 100 : null;
  const tasks = listTasks(business.id);
  const open = tasks.filter((t) => t.status === "open").slice(0, 4);
  const txs = listTransactions(business.id).slice(0, 30);
  const goals = listGoals(business.id);
  const initial = tabIndex[typeof sp.sekme === "string" ? sp.sekme : ""] ?? 0;

  return (
    <div className="space-y-5">
      {hero}
      <Card className="p-5 sm:p-6">
        <Tabs
          initial={initial}
          tabs={[
            {
              label: "Genel Bakış",
              content: (
                <div className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-3">
                    <StatCard icon={<Briefcase size={18} />} label="Aylık Gelir" value={thisM.income ? formatTL(thisM.income) : "—"} delta={pct(thisM.income, lastM.income)} series={inc} />
                    <StatCard
                      icon={<Users size={18} />}
                      label="Aktif Müşteri"
                      value={fin.customersRecent ? String(fin.customersRecent) : "—"}
                      foot={<span className="text-[0.75rem] text-faint">{fin.customersRecent ? "Son 30 gün" : "Gelir kaydına müşteri ekle"}</span>}
                      series={inc}
                    />
                    <StatCard
                      icon={<PieChart size={18} />}
                      label="Kârlılık"
                      value={marginNow == null ? "—" : `%${marginNow.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`}
                      foot={<span className="text-[0.75rem] text-faint">{marginNow == null ? "Bu ay gelir yok" : "Bu ayın net marjı"}</span>}
                      series={series.map((s) => Math.max(0, s.income - s.expense))}
                    />
                  </div>
                  <div className="rounded-[16px] border border-white/90 bg-white/65 p-5">
                    <CardHead title="Son Görevler" href="/panel/gorevler" linkLabel="Tümünü Gör" />
                    {open.length ? (
                      <ul className="mt-3 divide-y divide-line-soft">
                        {open.map((t) => (
                          <li key={t.id} className="flex items-center gap-3 py-3 text-[0.86rem]">
                            <span className="size-[18px] shrink-0 rounded-full border border-lav-deep/60" />
                            <span className="flex-1">{t.title}</span>
                            <span className="text-[0.75rem] text-mute">{dueText(t.dueDate)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-3 flex items-center gap-2 text-[0.85rem] text-mute"><Check size={15} /> Açık görev yok.</p>
                    )}
                  </div>
                  <p className="text-[0.75rem] text-faint">{fin.count ? `${fin.count} kayda göre · yalnızca senin verin` : "Henüz gelir-gider kaydı yok. Veri yoksa grafik de yok."}</p>
                </div>
              ),
            },
            { label: "Görevler", content: <TaskList tasks={tasks} /> },
            {
              label: "Finans",
              content: (
                <div className="space-y-5">
                  <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
                    <div className="rounded-[16px] border border-white/90 bg-white/65 p-5">
                      <p className="mb-4 text-[0.9rem] font-semibold">Yeni kayıt</p>
                      <TransactionForm />
                    </div>
                    <div className="rounded-[16px] border border-white/90 bg-white/65 p-5">
                      <p className="mb-2 text-[0.9rem] font-semibold">Kayıtlar</p>
                      <TransactionList items={txs} />
                    </div>
                  </div>
                  <div className="rounded-[16px] border border-white/90 bg-white/65 p-5">
                    <p className="mb-4 text-[0.9rem] font-semibold">Fiyatlandırma hesaplayıcı</p>
                    <PricingCalculator />
                  </div>
                </div>
              ),
            },
            { label: "Hedefler", content: <Goals goals={goals} /> },
          ]}
        />
      </Card>
    </div>
  );
}
