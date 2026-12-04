import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspace } from "@/server/auth";
import { getLatestIdeaSet, getProfile } from "@/server/data";
import { Idea } from "@/server/ai/schemas";
import { AiNotice } from "@/components/panel/bits";
import { Card, ModuleHero } from "@/components/panel/kit";
import { Tabs } from "@/components/panel/tabs";
import { IdeaCards } from "@/components/panel/idea-cards";
import { DiscoveryWizard } from "@/components/panel/discovery-wizard";
import { RibbonVisual } from "@/components/panel/visuals";
import { ArrowRight } from "@/components/ui/icons";

export const metadata: Metadata = { title: "İş Fikri Keşfi" };

const norm = (s: string) => s.toLocaleLowerCase("tr-TR");
const isCommerce = (i: Idea) => /e-?ticaret|ürün|mağaza/.test(norm(`${i.model} ${i.title}`));
const isService = (i: Idea) => /ajans|danışman|freelance|hizmet|kurulum|yazar|atölye/.test(norm(`${i.model} ${i.title}`));

export default async function DiscoveryPage({ searchParams }: PageProps<"/panel/kesif">) {
  const { user, business } = await getWorkspace();
  const sp = await searchParams;
  const profile = getProfile(user.id);
  const set = profile ? getLatestIdeaSet(user.id) : null;
  const redo = sp.yeniden === "1";
  const ideas = set
    ? set.ideas.flatMap((x, index) => {
        const r = Idea.safeParse(x);
        return r.success ? [{ idea: r.data, index }] : [];
      })
    : [];
  const meta = (set?.meta ?? {}) as { profileSummary?: string; caveats?: string };
  const showWizard = !profile || !set || redo || ideas.length === 0;

  return (
    <div className="space-y-5">
      <AiNotice />
      <ModuleHero
        title="Sana özel iş fikirlerini keşfedelim."
        sub="Profilini analiz ederek sana en uygun iş fikirlerini hazırladık."
        action={
          showWizard ? null : (
            <Link href="/panel/kesif?yeniden=1" className="btn btn-plum h-11 px-5 text-[0.875rem]">
              Yeni Fikir Üret <ArrowRight className="arrow" size={15} />
            </Link>
          )
        }
        visual={<RibbonVisual />}
      />

      {showWizard ? (
        <Card className="p-6 sm:p-10">
          <DiscoveryWizard initial={profile} />
        </Card>
      ) : (
        <Card className="p-5 sm:p-6">
          {meta.profileSummary && <p className="mb-2 max-w-[60rem] text-[0.88rem] leading-relaxed text-ink-2">{meta.profileSummary}</p>}
          {business && (
            <p className="mb-2 text-[0.8rem] text-mute">
              Aktif işletmen: <span className="text-ink">{business.name}</span>. Yeni bir fikir seçersen ayrı bir çalışma alanı açılır (paket limitine bağlı).
            </p>
          )}
          <Tabs
            tabs={[
              { label: "Tüm Fikirler", content: <IdeaCards ideaSetId={set!.id} ideas={ideas} /> },
              { label: "Dijital İşler", content: <IdeaCards ideaSetId={set!.id} ideas={ideas.filter((x) => x.idea.category === "digital" && !isCommerce(x.idea))} /> },
              { label: "E-ticaret", content: <IdeaCards ideaSetId={set!.id} ideas={ideas.filter((x) => isCommerce(x.idea))} /> },
              { label: "Hizmetler", content: <IdeaCards ideaSetId={set!.id} ideas={ideas.filter((x) => isService(x.idea))} /> },
            ]}
          />
          {meta.caveats && <p className="mt-6 border-l-2 border-warn/40 pl-4 text-[0.8rem] leading-relaxed text-mute">{meta.caveats}</p>}
        </Card>
      )}
    </div>
  );
}
