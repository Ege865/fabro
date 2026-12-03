import type { Metadata } from "next";
import { getWorkspace } from "@/server/auth";
import { PageHead, Panel } from "@/components/panel/bits";
import { devActivatePlan } from "../actions";
import { creditCost, isPlanId, plans, purchasablePlans } from "@/config/plans";
import { formatDate, formatNumber } from "@/lib/format";
import { Check } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Paket ve krediler" };

export default async function BillingPage({ searchParams }: PageProps<"/panel/abonelik">) {
  const { user } = await getWorkspace();
  const sp = await searchParams;
  const chosen = isPlanId(sp.secilen) ? plans[sp.secilen] : null;
  const current = plans[user.plan];
  const dev = process.env.NODE_ENV !== "production";

  return (
    <div>
      <PageHead eyebrow="Hesap" title="Paket ve krediler" />

      {chosen && chosen.id !== user.plan && (
        <p className="mb-6 rounded-[12px] border border-lav-soft bg-lav-mist px-5 py-4 text-[0.9rem] text-ink-2">
          Kayıt olurken <span className="font-medium text-ink">{chosen.name}</span> paketini seçtin. Hesabın şimdilik Deneme olarak açıldı; ödemeyi tamamladığında paketin etkinleşir.
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Panel title="Şu anki paketin">
          <p className="display text-[2.4rem]">{current.name}</p>
          <p className="mt-1 text-[0.9rem] text-mute">{current.tagline}</p>
          <dl className="mt-6 divide-y divide-line-soft border-t border-line-soft text-[0.9rem]">
            <div className="flex justify-between py-3"><dt className="text-mute">Kalan AI kredisi</dt><dd className="font-mono tabular-nums">{formatNumber(user.credits)}</dd></div>
            <div className="flex justify-between py-3"><dt className="text-mute">Dönemlik kredi</dt><dd className="font-mono tabular-nums">{formatNumber(current.credits)}{current.purchasable ? " / ay" : " (tek sefer)"}</dd></div>
            <div className="flex justify-between py-3"><dt className="text-mute">Yenilenme</dt><dd>{user.creditsResetAt ? formatDate(user.creditsResetAt) : "—"}</dd></div>
            <div className="flex justify-between py-3"><dt className="text-mute">İşletme alanı</dt><dd>{current.businesses}</dd></div>
          </dl>
        </Panel>

        <Panel title="Kredi kullanımı">
          <ul className="divide-y divide-line-soft text-[0.9rem]">
            {[
              ["İş ortağına mesaj", creditCost.partnerMessage],
              ["İş fikri keşfi", creditCost.kesif],
              ["Pazar araştırması", `${creditCost.pazar} (+${creditCost.pazarResearch} web araştırması)`],
              ["İş planı", creditCost.plan],
              ["Marka, web, pazarlama, satış", creditCost.marka],
            ].map(([k, v]) => (
              <li key={k} className="flex justify-between py-3"><span className="text-ink-2">{k}</span><span className="font-mono tabular-nums text-mute">{v}</span></li>
            ))}
          </ul>
          <p className="mt-3 text-[0.78rem] text-faint">Başarısız olan işlemlerin kredisi otomatik iade edilir.</p>
        </Panel>
      </div>

      <section className="mt-10" aria-labelledby="yukselt">
        <h2 id="yukselt" className="eyebrow mb-4">Paketler</h2>
        <div className="grid gap-px overflow-hidden rounded-[14px] border border-line bg-line md:grid-cols-3">
          {purchasablePlans.map((p) => {
            const isCurrent = p.id === user.plan;
            return (
              <div key={p.id} className={`flex flex-col p-6 ${p.featured ? "bg-ink text-paper" : "bg-paper"}`}>
                <p className="display text-[1.7rem]">{p.name}</p>
                <p className="mt-1 font-display text-[2.2rem] tabular-nums">₺{formatNumber(p.monthlyPrice)}<span className="font-sans text-[0.85rem] opacity-60"> /ay</span></p>
                <ul className="mt-4 space-y-2 text-[0.85rem]">
                  {p.highlights.slice(0, 4).map((h) => (
                    <li key={h} className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 opacity-70" />{h}</li>
                  ))}
                </ul>
                <div className="mt-6 pt-2 md:mt-auto">
                  {isCurrent ? (
                    <p className="text-[0.85rem] opacity-70">Mevcut paketin</p>
                  ) : dev ? (
                    <form action={devActivatePlan}>
                      <input type="hidden" name="plan" value={p.id} />
                      <button type="submit" className={`btn btn-sm w-full ${p.featured ? "btn-paper" : "btn-ghost"}`}>
                        Etkinleştir (geliştirme modu)
                      </button>
                    </form>
                  ) : (
                    <button type="button" disabled className={`btn btn-sm w-full ${p.featured ? "btn-paper" : "btn-ghost"}`}>
                      Ödeme yakında
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[0.78rem] text-faint">
          {dev
            ? "Geliştirme modundasın: paketler ödeme alınmadan etkinleştirilir. Canlıda bu düğmeler ödeme sağlayıcısının sayfasına yönlenir."
            : "Ödeme altyapısı hazırlanıyor. Paketler kısa süre içinde satın alınabilir olacak."}
        </p>
      </section>
    </div>
  );
}
