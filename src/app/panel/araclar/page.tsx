import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspace } from "@/server/auth";
import { getProgress } from "@/server/progress";
import { Card, ModuleHero, Pill } from "@/components/panel/kit";
import { RibbonVisual } from "@/components/panel/visuals";
import { ArrowRight, BarChart, Bulb, FileText, Megaphone, Monitor, Palette, Spark, TrendUp, Users } from "@/components/ui/icons";
import { modules, moduleHref, type ModuleId } from "@/config/modules";
import { planAllows } from "@/config/plans";

export const metadata: Metadata = { title: "AI Araçları" };

const icons: Record<ModuleId, typeof Bulb> = {
  kesif: Bulb,
  pazar: BarChart,
  plan: FileText,
  marka: Palette,
  web: Monitor,
  pazarlama: Megaphone,
  satis: Users,
  yonetim: TrendUp,
};

export default async function ToolsPage() {
  const { user, business } = await getWorkspace();
  const progress = getProgress(user, business);
  return (
    <div className="space-y-5">
      <ModuleHero
        title="Her adım için bir AI aracı."
        sub="Fikrinden ilk müşterine kadar sekiz araç, aynı işletme hafızasıyla çalışır."
        action={
          <Link href="/panel/ortak" className="btn btn-plum h-11 px-5 text-[0.875rem]">
            <Spark size={15} /> AI Asistanı ile Konuş
          </Link>
        }
        visual={<RibbonVisual />}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {modules.map((m, i) => {
          const Icon = icons[m.id];
          const done = m.id === "kesif" ? !!business : progress.docs.has(m.id);
          const locked = !planAllows(user.plan, m.id);
          return (
            <Link key={m.id} href={moduleHref(m.id)} className="group">
              <Card className="flex h-full flex-col p-5 transition-transform duration-300 group-hover:-translate-y-0.5">
                <div className="flex items-start justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-lav-mist text-lav-deep transition-colors group-hover:bg-lav-deep group-hover:text-white">
                    <Icon size={20} />
                  </span>
                  {locked ? <Pill tone="mute">Paketinde yok</Pill> : done ? <Pill tone="ok">Hazır</Pill> : <Pill tone="mute">Başlanmadı</Pill>}
                </div>
                <p className="mt-5 font-mono text-[0.68rem] text-faint">{i + 1}.</p>
                <p className="font-display text-[1.25rem] leading-tight">{m.name}</p>
                <p className="mt-2 flex-1 text-[0.82rem] leading-relaxed text-mute">{m.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-[0.8rem] font-medium text-lav-deep">
                  Aç <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
