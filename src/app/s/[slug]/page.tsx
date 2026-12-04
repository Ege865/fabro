import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { get } from "@/server/db";
import { getDocumentByType } from "@/server/data";
import { getSiteBySlug } from "@/server/ops";
import { ContactForm } from "./contact-form";
import type { BrandKit, WebsiteKit } from "@/server/ai/schemas";

type Ctx = { business: { id: string; name: string; summary: string }; web: WebsiteKit; brand: BrandKit | null; slug: string };

function load(slug: string): Ctx | null {
  const site = getSiteBySlug(slug);
  if (!site?.published) return null;
  const business = get<{ id: string; name: string; summary: string }>("SELECT id, name, summary FROM businesses WHERE id = ?", site.businessId);
  const web = business ? (getDocumentByType(business.id, "web")?.content as WebsiteKit | undefined) : undefined;
  if (!business || !web) return null;
  const brand = (getDocumentByType(business.id, "marka")?.content as BrandKit | undefined) ?? null;
  return { business, web, brand, slug };
}

export async function generateMetadata({ params }: PageProps<"/s/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = load(slug);
  if (!c) return { title: "Sayfa bulunamadı" };
  const seo = c.web.seo[0];
  return { title: { absolute: seo?.title ?? c.brand?.recommendedName ?? c.business.name }, description: seo?.metaDescription ?? c.business.summary };
}

const hex = (v: string | undefined, f: string) => (v && /^#[0-9a-f]{6}$/i.test(v) ? v : f);

/** A business's own one-page site, built from its Web Studio copy and brand kit. */
export default async function PublicSite({ params }: PageProps<"/s/[slug]">) {
  const { slug } = await params;
  const c = load(slug);
  if (!c) notFound();
  const { web, brand, business } = c;
  const name = brand?.recommendedName ?? business.name;
  const primary = hex(brand?.palette[0]?.hex, "#2b2729");
  const accent = hex(brand?.palette[1]?.hex, "#6c4fa0");

  return (
    <div className="min-h-svh bg-[#fbf8f5] text-ink" style={{ ["--p" as string]: primary, ["--a" as string]: accent }}>
      <header className="mx-auto flex max-w-[1100px] items-center justify-between px-5 py-6">
        <p className="font-display text-[1.4rem] font-medium" style={{ color: "var(--p)" }}>{name}</p>
        <a href="#iletisim" className="rounded-full px-4 py-2 text-[0.85rem] font-medium text-white" style={{ background: "var(--p)" }}>{web.hero.cta}</a>
      </header>

      <section className="mx-auto max-w-[1100px] px-5 pb-20 pt-10 sm:pt-20">
        {brand?.taglines[0] && <p className="text-[0.85rem] font-medium uppercase tracking-[0.12em]" style={{ color: "var(--a)" }}>{brand.taglines[0]}</p>}
        <h1 className="display mt-4 max-w-[18ch] text-[clamp(2.4rem,6vw,4.6rem)]">{web.hero.headline}</h1>
        <p className="mt-5 max-w-[46ch] text-[1.1rem] leading-relaxed text-ink-2">{web.hero.subheadline}</p>
        <a href="#iletisim" className="mt-8 inline-flex rounded-full px-6 py-3 text-[0.95rem] font-medium text-white" style={{ background: "var(--p)" }}>{web.hero.cta} →</a>
      </section>

      {web.landingSections.length > 0 && (
        <section className="border-y border-black/5 bg-white">
          <div className="mx-auto grid max-w-[1100px] gap-8 px-5 py-16 md:grid-cols-3">
            {web.landingSections.map((s) => (
              <div key={s.title}>
                <h2 className="text-[1.1rem] font-semibold">{s.title}</h2>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-2">{s.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {web.offerings.length > 0 && (
        <section className="mx-auto max-w-[1100px] px-5 py-16">
          <h2 className="display text-[2rem]">Hizmetler</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {web.offerings.map((o) => (
              <div key={o.name} className="rounded-2xl border border-black/5 bg-white p-6">
                <p className="font-semibold">{o.name}</p>
                {o.priceHint && <p className="mt-1 text-[0.9rem] font-medium" style={{ color: "var(--a)" }}>{o.priceHint}</p>}
                <p className="mt-3 text-[0.92rem] leading-relaxed text-ink-2">{o.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1100px] px-5 pb-16">
        <h2 className="display text-[2rem]">Hakkımızda</h2>
        <p className="mt-4 max-w-[62ch] text-[1rem] leading-relaxed text-ink-2">{web.about}</p>
      </section>

      <section id="iletisim" className="scroll-mt-6 bg-white">
        <div className="mx-auto grid max-w-[1100px] gap-10 px-5 py-16 md:grid-cols-2">
          <div>
            <h2 className="display text-[2rem]">İletişime geç</h2>
            <p className="mt-3 max-w-[36ch] text-ink-2">Bilgilerini bırak, sana en kısa sürede dönelim.</p>
          </div>
          <ContactForm slug={c.slug} business={name} color={primary} />
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1100px] flex-wrap justify-between gap-3 px-5 py-8 text-[0.78rem] text-mute">
        <span>© {new Date().getFullYear()} {name}</span>
        <span>FABRO ile oluşturuldu</span>
      </footer>
    </div>
  );
}
