import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspace } from "@/server/auth";
import { getLatestIdeaSet, getProfile } from "@/server/data";
import { Idea } from "@/server/ai/schemas";
import { AiNotice, PageHead } from "@/components/panel/bits";
import { DiscoveryWizard } from "@/components/panel/discovery-wizard";
import { IdeaBoard } from "@/components/panel/idea-board";
import { Refresh } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Fikir keşfi" };

export default async function DiscoveryPage({ searchParams }: PageProps<"/panel/kesif">) {
  const { user, business } = await getWorkspace();
  const sp = await searchParams;
  const profile = getProfile(user.id);
  const set = profile ? getLatestIdeaSet(user.id) : null;
  const redo = sp.yeniden === "1";

  const ideas = set ? set.ideas.map((x) => Idea.safeParse(x)).filter((r) => r.success).map((r) => r.data) : [];
  const meta = (set?.meta ?? {}) as { profileSummary?: string; caveats?: string };

  if (!profile || !set || redo || ideas.length === 0) {
    return (
      <div>
        <AiNotice />
        <DiscoveryWizard initial={profile} />
      </div>
    );
  }

  return (
    <div>
      <AiNotice />
      <PageHead
        eyebrow="Fikir keşfi · Aşama 2"
        title="Sana uygun iş fikirleri"
        actions={
          <Link href="/panel/kesif?yeniden=1" className="btn btn-ghost btn-sm">
            <Refresh size={15} /> Profili güncelle, yeniden üret
          </Link>
        }
      />
      <IdeaBoard ideaSetId={set.id} ideas={ideas} summary={meta.profileSummary ?? ""} caveats={meta.caveats ?? ""} activeBusiness={business?.name ?? null} />
    </div>
  );
}
