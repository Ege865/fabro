import type { Metadata } from "next";
import { Sidebar } from "@/components/panel/sidebar";
import { Topbar } from "@/components/panel/topbar";
import { getWorkspace } from "@/server/auth";
import { getProgress } from "@/server/progress";
import { listDocuments, listTasks } from "@/server/data";
import { plans } from "@/config/plans";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel — FABRO" }, robots: { index: false } };

export default async function PanelLayout({ children }: LayoutProps<"/panel">) {
  const { user, business } = await getWorkspace();
  const progress = getProgress(user, business);
  const docs = business ? listDocuments(business.id) : [];
  const today = new Date().toISOString().slice(0, 10);
  const overdue = business ? listTasks(business.id).filter((t) => t.status === "open" && t.dueDate && t.dueDate < today).length : 0;

  return (
    <div className="min-h-svh bg-[#f4eeea]">
      <Sidebar
        user={{ name: user.name, email: user.email, planName: plans[user.plan].name, credits: user.credits, showUpgrade: user.plan !== "buyume" }}
        business={business ? { name: business.name, stage: progress.stage } : null}
      />
      <div className="lg:pl-[260px]">
        <main className="mx-auto max-w-[1360px] px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pt-6">
          <Topbar documents={docs.map((d) => ({ label: d.title, href: `/panel/belgeler/${d.id}`, group: "Belgeler" }))} overdue={overdue} />
          {children}
        </main>
      </div>
    </div>
  );
}
