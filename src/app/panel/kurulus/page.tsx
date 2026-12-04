import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspace } from "@/server/auth";
import { checklistDone } from "@/server/ops";
import { Card, EmptyNote, ModuleHero } from "@/components/panel/kit";
import { SetupList } from "@/components/panel/setup-list";
import { PhotoVisual } from "@/components/panel/visuals";
import { Spark } from "@/components/ui/icons";
import { setupGroups, type SetupStep } from "@/config/setup";
import type { Idea } from "@/server/ai/schemas";

export const metadata: Metadata = { title: "Şirket Kuruluşu" };

export default async function SetupPage() {
  const { business } = await getWorkspace();
  const hero = (
    <ModuleHero
      title="İşini resmîleştirelim."
      sub="Şirket türünden e-faturaya, Türkiye'de iş kurmanın resmî adımları tek listede."
      action={
        <Link href={`/panel/ortak?q=${encodeURIComponent("İşim için şahıs şirketi mi limited şirket mi daha uygun? Artılarını ve eksilerini anlat.")}`} className="btn btn-plum h-11 px-5 text-[0.875rem]">
          <Spark size={15} /> Hangi şirket türü bana uygun?
        </Link>
      }
      visual={<PhotoVisual variant="curve" />}
    />
  );
  if (!business) {
    return (
      <div className="space-y-5">
        {hero}
        <EmptyNote>Kuruluş adımları seçtiğin işe göre uyarlanır. Önce bir iş fikri seç.</EmptyNote>
      </div>
    );
  }

  const idea = business.idea as Idea | null;
  const text = `${business.model} ${idea?.revenueModel ?? ""} ${idea?.title ?? ""}`.toLocaleLowerCase("tr-TR");
  const ecommerce = /e-?ticaret|ürün|mağaza|satış/.test(text);
  const physical = business.category !== "digital";
  // Show every step, but mark the ones that only apply in some cases instead of hiding them.
  const note = (s: SetupStep): string | undefined => {
    if (s.when === "ecommerce" && !ecommerce) return "internetten satış yaparsan";
    if (s.when === "physical" && !physical) return "fiziksel işyerin olursa";
    if (s.when === "company") return "sermaye şirketi kurarsan";
    if (s.when === "messaging") return "ticari e-posta/SMS gönderirsen";
    return undefined;
  };
  const groups = setupGroups.map((g) => ({ title: g.title, steps: g.steps.map((s) => ({ ...s, optional: note(s) })) }));

  return (
    <div className="space-y-5">
      {hero}
      <Card className="p-5 sm:p-7">
        <SetupList groups={groups} done={[...checklistDone(business.id)]} />
        <p className="mt-6 border-l-2 border-warn/40 pl-4 text-[0.78rem] leading-relaxed text-mute">
          Bu liste genel bilgilendirmedir; mevzuat ve eşikler değişebilir, faaliyetine göre farklı yükümlülükler doğabilir. Adımları uygulamadan önce bir mali müşavirle doğrula.
        </p>
      </Card>
    </div>
  );
}
