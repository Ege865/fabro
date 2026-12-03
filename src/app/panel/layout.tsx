import type { Metadata } from "next";
import { Sidebar } from "@/components/panel/sidebar";
import { getWorkspace } from "@/server/auth";
import { getProgress } from "@/server/progress";
import { planAllows, plans } from "@/config/plans";
import { modules } from "@/config/modules";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel — FABRO" }, robots: { index: false } };

export default async function PanelLayout({ children }: LayoutProps<"/panel">) {
  const { user, business } = await getWorkspace();
  const progress = getProgress(user, business);
  const plan = plans[user.plan];
  const locked = modules.filter((m) => !planAllows(user.plan, m.id)).map((m) => `/panel/${m.slug}`);
  const creditsMax = Math.max(plan.credits, user.credits);

  return (
    <div className="min-h-svh">
      <Sidebar
        user={{ name: user.name, planName: plan.name, credits: user.credits, creditsMax }}
        business={business ? { name: business.name, model: business.model, stage: progress.stage } : null}
        locked={locked}
      />
      <div className="lg:pl-[248px]">
        <main className="mx-auto max-w-[1180px] px-4 pb-24 pt-8 sm:px-6 lg:px-10 lg:pt-12">{children}</main>
      </div>
    </div>
  );
}
