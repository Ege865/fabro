import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspace } from "@/server/auth";
import { listTasks } from "@/server/data";
import { Card, EmptyNote, ModuleHero } from "@/components/panel/kit";
import { TaskList } from "@/components/panel/task-list";
import { BarsVisual } from "@/components/panel/visuals";
import { ArrowRight, Spark } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Görevler" };

export default async function TasksPage() {
  const { business } = await getWorkspace();
  const tasks = business ? listTasks(business.id) : [];
  const open = tasks.filter((t) => t.status === "open").length;
  return (
    <div className="space-y-5">
      <ModuleHero
        title="Görevlerin, tek listede."
        sub={business ? `${open} açık görev. AI asistanının ve modüllerin önerdikleri de burada toplanır.` : "Bir iş fikri seçtiğinde ilk görevlerin burada oluşur."}
        action={
          <Link href="/panel/ortak?q=Bu%20hafta%20i%C3%A7in%20bana%203%20%C3%B6ncelikli%20g%C3%B6rev%20olu%C5%9Ftur." className="btn btn-plum h-11 px-5 text-[0.875rem]">
            <Spark size={15} /> AI ile Görev Planla <ArrowRight className="arrow" size={15} />
          </Link>
        }
        visual={<BarsVisual />}
      />
      {business ? (
        <Card className="p-5 sm:p-6">
          <TaskList tasks={tasks} />
        </Card>
      ) : (
        <EmptyNote>Henüz görev yok.</EmptyNote>
      )}
    </div>
  );
}
