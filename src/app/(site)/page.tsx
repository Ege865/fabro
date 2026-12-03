import Link from "next/link";
import { Sculpture } from "@/components/site/sculpture";
import { ProductPreview } from "@/components/site/product-preview";
import { PartnerDemo } from "@/components/site/partner-demo";
import { Pricing } from "@/components/site/pricing";
import { Faq } from "@/components/site/faq";
import { ArrowRight, ArrowUpRight, Play } from "@/components/ui/icons";
import { faq, pillars, principles, steps } from "@/content/tr";
import { modules } from "@/config/modules";

export default function HomePage() {
  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-[1240px] gap-6 px-4 pb-10 pt-28 sm:px-6 lg:min-h-[min(100svh,900px)] lg:grid-cols-12 lg:items-center lg:gap-0 lg:px-10 lg:pb-16 lg:pt-24">
          <div className="relative z-10 lg:col-span-6">
            <p className="eyebrow flex items-center gap-3 animate-rise">
              <span className="h-px w-8 bg-ink/40" aria-hidden />
              Yapay zekâ destekli iş kurma platformu
            </p>
            <h1 className="display mt-6 text-[clamp(3.15rem,8.6vw,6.75rem)] animate-rise [animation-delay:80ms]">
              Fikrini <em className="font-normal italic">gerçek</em> bir işe dönüştür.
            </h1>
            <p className="mt-7 max-w-[34rem] text-[1.075rem] leading-relaxed text-ink-2 sm:text-lg animate-rise [animation-delay:160ms]">
              FABRO, iş fikrini bulmandan ilk müşterini kazanmana kadar yanında çalışan dijital iş ortağın. Önerip bırakmaz:
              planını yazar, markanı kurar, satış metnini hazırlar ve aldığın her kararı hatırlar.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center animate-rise [animation-delay:240ms]">
              <Link href="/kayit" className="btn btn-ink h-[3.25rem] px-7 text-base">
                İşini Kurmaya Başla <ArrowRight className="arrow" />
              </Link>
              <Link href="/nasil-calisir" className="btn btn-ghost h-[3.25rem] px-6 text-base">
                <Play size={18} /> Nasıl çalışır?
              </Link>
            </div>
            <p className="mt-5 text-[0.82rem] text-mute animate-rise [animation-delay:320ms]">
              Deneme hesabı ücretsiz · Kredi kartı gerekmez · Türkçe
            </p>
          </div>

          <div className="relative -mx-4 sm:-mx-6 lg:col-span-6 lg:mx-0 lg:-mr-24 xl:-mr-32">
            <Sculpture className="mx-auto w-full max-w-[680px] lg:max-w-none" />
            <p
              className="pointer-events-none absolute right-6 top-2 rotate-[-6deg] font-hand text-[1.35rem] leading-[1.05] text-lav-deep sm:right-12 sm:top-6 sm:text-[1.6rem] lg:right-28 lg:top-10 animate-fade [animation-delay:1200ms]"
              aria-hidden
            >
              Hayallerin için
              <br />
              doğru başlangıç.
              <svg viewBox="0 0 60 50" className="ml-6 mt-1 h-10 w-12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M50 4C46 22 34 36 10 42" />
                <path d="M18 34 9 42l11 3" />
              </svg>
            </p>
          </div>
        </div>

        {/* four verbs */}
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10">
          <dl className="grid grid-cols-2 border-t border-line lg:grid-cols-4">
            {pillars.map((p, i) => (
              <div
                key={p.title}
                data-reveal
                style={{ ["--d" as string]: i }}
                className={`py-7 pr-6 ${i % 2 === 1 ? "pl-6 border-l border-line" : ""} ${i >= 2 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:pl-6 lg:border-l" : ""}`}
              >
                <dt className="flex items-baseline gap-3">
                  <span className="font-mono text-[0.7rem] text-faint">0{i + 1}</span>
                  <span className="text-[1.05rem] font-medium tracking-[-0.01em]">{p.title}</span>
                </dt>
                <dd className="mt-2 text-[0.9rem] leading-relaxed text-mute">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────────── Statement ───────────── */}
      <section className="mx-auto max-w-[1240px] px-4 py-28 sm:px-6 lg:px-10 lg:py-40">
        <div className="grid gap-10 lg:grid-cols-12">
          <p className="eyebrow lg:col-span-3 lg:pt-4" data-reveal>Neden FABRO</p>
          <p className="display text-[clamp(1.9rem,4.1vw,3.4rem)] !leading-[1.12] lg:col-span-9" data-reveal>
            Çoğu insanın bir iş fikri var. Eksik olan, onu adım adım gerçeğe dönüştürecek bir yol arkadaşı.{" "}
            <span className="text-mute">
              FABRO o yolu seninle birlikte yürür: neyi, hangi sırayla ve neden yapman gerektiğini bilir — ve işin büyük kısmını senin yerine hazırlar.
            </span>
          </p>
        </div>
      </section>

      {/* ───────────── Journey ───────────── */}
      <section className="mx-auto max-w-[1240px] px-4 pb-28 sm:px-6 lg:px-10 lg:pb-40" aria-labelledby="yolculuk">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2 id="yolculuk" className="display max-w-[14ch] text-[clamp(2.4rem,5vw,4.2rem)]" data-reveal>
            Fikrinden ilk müşterine, altı adım.
          </h2>
          <Link href="/nasil-calisir" className="link-draw inline-flex items-center gap-2 self-start text-[0.95rem] lg:self-auto" data-reveal>
            Adımları ayrıntılı gör <ArrowUpRight size={16} />
          </Link>
        </div>

        <ol className="mt-14 border-t border-ink">
          {steps.map((s, i) => (
            <li
              key={s.n}
              data-reveal
              style={{ ["--d" as string]: i % 3 }}
              className="group grid gap-3 border-b border-line py-7 transition-colors duration-500 hover:bg-paper sm:grid-cols-[4.5rem_1fr] lg:grid-cols-[6rem_1.1fr_1.6fr_13rem] lg:items-baseline lg:gap-8 lg:px-4 lg:-mx-4"
            >
              <span className="font-mono text-sm text-faint transition-colors duration-300 group-hover:text-lav">{s.n}</span>
              <h3 className="display text-[1.75rem] lg:text-[2rem]">{s.title}</h3>
              <p className="text-[0.95rem] leading-relaxed text-mute sm:col-start-2 lg:col-start-auto">{s.body}</p>
              <p className="flex items-center justify-between gap-4 text-[0.8rem] sm:col-start-2 lg:col-start-auto lg:block lg:text-right">
                <span className="text-ink-2">{s.output}</span>
                <span className="font-mono text-[0.7rem] text-faint lg:mt-1 lg:block">{s.time}</span>
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* ───────────── Product ───────────── */}
      <section className="relative bg-stone/60 py-24 lg:py-36" aria-labelledby="calisma-alani">
        <div className="mx-auto grid max-w-[1240px] gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="lg:col-span-4">
            <p className="eyebrow" data-reveal>Ürün</p>
            <h2 id="calisma-alani" className="display mt-5 text-[clamp(2.3rem,4.4vw,3.6rem)]" data-reveal>
              Her iş için bir çalışma alanı.
            </h2>
            <p className="mt-6 text-[1.02rem] leading-relaxed text-ink-2" data-reveal>
              Bir fikir seçtiğinde FABRO ona özel bir alan açar. Belgelerin, görevlerin, hedeflerin ve iş ortağınla konuşmaların burada
              birikir. Panel seninle birlikte değişir: henüz fikrini seçmediysen sadece ilk adımı görürsün; işin büyüdükçe rakamların öne çıkar.
            </p>
            <Link href="/ozellikler" className="btn btn-ghost mt-8" data-reveal>
              Tüm modüller <ArrowRight className="arrow" size={16} />
            </Link>
          </div>
          <div className="lg:col-span-8" data-reveal>
            <ProductPreview />
          </div>
        </div>
      </section>

      {/* ───────────── AI partner ───────────── */}
      <section className="bg-ink text-paper" aria-labelledby="is-ortagi">
        <div className="mx-auto grid max-w-[1240px] gap-16 px-4 py-28 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-40">
          <div className="lg:col-span-6">
            <p className="eyebrow !text-paper/45" data-reveal>AI iş ortağı</p>
            <h2 id="is-ortagi" className="display mt-5 text-[clamp(2.8rem,6vw,5.2rem)]" data-reveal>
              Unutmayan bir <em className="font-normal italic text-lav-soft">iş ortağı</em>.
            </h2>
            <p className="mt-8 max-w-[32rem] text-[1.05rem] leading-relaxed text-paper/70" data-reveal>
              Hedef kitleni, fiyatlarını, marka sesini, geçen hafta aldığın kararı bilir. Aynı şeyi iki kez anlatmazsın. Ve konuşma
              bittiğinde iş bitmez: görev oluşturur, planını günceller, metni hazırlayıp belgelerine kaydeder.
            </p>
            <dl className="mt-12 grid max-w-[32rem] grid-cols-2 gap-x-8 gap-y-5 border-t border-paper/15 pt-8 text-[0.875rem]" data-reveal>
              {[
                ["Hatırlar", "Kararlar, fiyatlar, hedef kitle"],
                ["Yapar", "Görev, hedef, belge, güncelleme"],
                ["Yönlendirir", "Sıradaki en doğru adım"],
                ["Dürüst kalır", "Bilmediğini bilmiyor der"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-paper">{k}</dt>
                  <dd className="mt-1 text-paper/50">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:pt-24">
            <PartnerDemo />
          </div>
        </div>
      </section>

      {/* ───────────── Modules index ───────────── */}
      <section className="mx-auto max-w-[1240px] px-4 py-28 sm:px-6 lg:px-10 lg:py-40" aria-labelledby="moduller">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="moduller" className="display text-[clamp(2.4rem,4.6vw,3.8rem)] lg:sticky lg:top-28" data-reveal>
              Sekiz modül.
              <br />
              <span className="text-mute">Tek bağlam.</span>
            </h2>
          </div>
          <ul className="lg:col-span-8">
            {modules.map((m, i) => (
              <li key={m.id} data-reveal style={{ ["--d" as string]: i % 2 }}>
                <Link
                  href={`/ozellikler#${m.id}`}
                  className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-b border-line py-6 first:border-t sm:grid-cols-[2.5rem_1fr_auto]"
                >
                  <span className="hidden pt-2 font-mono text-[0.7rem] text-faint sm:block">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="display block text-[1.6rem] transition-transform duration-500 group-hover:translate-x-1.5" style={{ transitionTimingFunction: "var(--ease-soft)" }}>
                      {m.name}
                    </span>
                    <span className="mt-1.5 block max-w-[46ch] text-[0.9rem] leading-relaxed text-mute">{m.description}</span>
                  </span>
                  <span className="flex flex-col items-end justify-between gap-3 pt-2 text-right">
                    <ArrowUpRight size={18} className="text-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                    <span className="hidden font-mono text-[0.68rem] uppercase tracking-[0.1em] text-faint sm:block">{m.produces}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────── Principles ───────────── */}
      <section className="border-y border-line bg-paper" aria-labelledby="ilkeler">
        <div className="mx-auto max-w-[1240px] px-4 py-24 sm:px-6 lg:px-10 lg:py-32">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <h2 id="ilkeler" className="display text-[clamp(2.4rem,4.8vw,4rem)] lg:col-span-7" data-reveal>
              Gerçekçi olmak bir özellik.
            </h2>
            {/* specimen: how basis tags read in a real document */}
            <figure className="surface p-5 lg:col-span-5" data-reveal aria-label="Belge örneği: her rakamın yanında dayanağı yazar">
              <figcaption className="eyebrow">Bir FABRO belgesinden</figcaption>
              <dl className="mt-4 divide-y divide-line-soft text-[0.875rem]">
                {[
                  ["Başlangıç maliyeti", "₺18.000 – ₺26.000", "tahmin"],
                  ["Aylık sipariş varsayımı", "40 sipariş", "varsayim"],
                  ["Kendi gelirin (Kasım)", "₺12.400", "dogrulanmis"],
                ].map(([k, v, b]) => (
                  <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-mute">{k}</dt>
                    <dd className="flex items-center gap-2.5">
                      <span className="tabular-nums text-ink">{v}</span>
                      <span className={`basis basis-${b}`}>{b === "tahmin" ? "Tahmin" : b === "varsayim" ? "Varsayım" : "Senin verin"}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </figure>
          </div>
          <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
            {principles.map((p, i) => (
              <div key={p.n} data-reveal style={{ ["--d" as string]: i }} className="border-t border-ink pt-6">
                <span className="font-display text-[1.1rem] italic text-lav">{p.n}</span>
                <h3 className="mt-3 text-[1.2rem] font-medium leading-snug tracking-[-0.01em]">{p.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-mute">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Pricing ───────────── */}
      <section className="mx-auto max-w-[1240px] px-4 py-28 sm:px-6 lg:px-10 lg:py-40" aria-labelledby="paketler">
        <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="paketler" className="display text-[clamp(2.4rem,4.8vw,4rem)] lg:col-span-7" data-reveal>
            İhtiyacına uygun paketi seç.
          </h2>
          <p className="text-[1rem] leading-relaxed text-mute lg:col-span-5" data-reveal>
            Önce ücretsiz deneme hesabıyla başla. Fikrini bulduğunda, işini kurmak için gereken araçları açan paketi seç.{" "}
            <Link href="/paketler" className="link-draw text-ink">Paketleri karşılaştır</Link>
          </p>
        </div>
        <Pricing compact />
      </section>

      {/* ───────────── FAQ ───────────── */}
      <section className="mx-auto max-w-[1240px] px-4 pb-28 sm:px-6 lg:px-10 lg:pb-40" aria-labelledby="sss">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="sss" className="display text-[clamp(2.2rem,4vw,3.4rem)] lg:sticky lg:top-28" data-reveal>
              Sıkça sorulanlar
            </h2>
          </div>
          <div className="lg:col-span-8" data-reveal>
            <Faq items={faq} />
          </div>
        </div>
      </section>

      {/* ───────────── Closing ───────────── */}
      <section className="relative overflow-hidden bg-stone">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-24 sm:px-6 lg:grid-cols-12 lg:items-end lg:px-10 lg:py-32">
          <div className="lg:col-span-8">
            <p className="eyebrow" data-reveal>Bugün, ilk adımla</p>
            <h2 className="display mt-5 text-[clamp(3rem,9vw,8rem)] !leading-[0.92]" data-reveal>
              Build something <em className="font-normal italic">real.</em>
            </h2>
          </div>
          <div className="lg:col-span-4" data-reveal>
            <p className="text-[1.02rem] leading-relaxed text-ink-2">
              Gerçek bir şey inşa et. Sekiz soruyla başla; beş dakika sonra elinde sana özel iş fikirleri olsun.
            </p>
            <Link href="/kayit" className="btn btn-ink mt-7 h-[3.25rem] px-7 text-base">
              İşini Kurmaya Başla <ArrowRight className="arrow" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
