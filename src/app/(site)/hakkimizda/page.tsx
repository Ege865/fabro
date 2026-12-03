import type { Metadata } from "next";
import Link from "next/link";
import { Sculpture } from "@/components/site/sculpture";
import { ArrowRight } from "@/components/ui/icons";
import { principles } from "@/content/tr";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "FABRO'nun misyonu, vizyonu ve yaklaşımı. Build something real.",
};

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-4 pb-10 pt-32 sm:px-6 lg:grid-cols-12 lg:px-10 lg:pt-44">
          <div className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-3 animate-rise">
              <span className="h-px w-8 bg-ink/40" aria-hidden />
              Hakkımızda
            </p>
            <h1 className="display mt-6 text-[clamp(3.4rem,10vw,8.4rem)] !leading-[0.9] animate-rise [animation-delay:80ms]">
              Build
              <br />
              something
              <br />
              <em className="font-normal italic">real.</em>
            </h1>
          </div>
          <div className="lg:col-span-5 lg:self-end">
            <p className="text-[1.1rem] leading-relaxed text-ink-2 animate-rise [animation-delay:160ms]">
              FABRO adını Latince <em>faber</em>&apos;den alır: yapan, inşa eden, ustası olan. Bir şeyi gerçekten var etmenin
              sabır ve zanaat istediğine inanıyoruz — ve bu zanaatın artık herkesin erişebileceği bir araçla desteklenebileceğine.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6 lg:px-10 lg:py-32">
        <div className="grid gap-px overflow-hidden rounded-[14px] border border-line bg-line md:grid-cols-2">
          <div className="bg-paper p-8 sm:p-12" data-reveal>
            <p className="eyebrow">Misyon</p>
            <p className="display mt-5 text-[clamp(1.6rem,2.6vw,2.2rem)] !leading-[1.15]">
              Daha önce hiç iş kurmamış birinin, fikrini gerçek ve sürdürülebilir bir işe dönüştürebilmesini sağlamak.
            </p>
          </div>
          <div className="bg-paper p-8 sm:p-12" data-reveal style={{ ["--d" as string]: 1 }}>
            <p className="eyebrow">Vizyon</p>
            <p className="display mt-5 text-[clamp(1.6rem,2.6vw,2.2rem)] !leading-[1.15]">
              İş kurmanın deneyim, sermaye ya da doğru çevreye sahip olmaya değil; doğru adımları atmaya bağlı olduğu bir dünya.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-ink text-paper">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-4 py-24 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-36">
          <div className="lg:col-span-5">
            <p className="eyebrow !text-paper/45" data-reveal>Yaklaşım</p>
            <h2 className="display mt-5 text-[clamp(2.4rem,4.6vw,3.8rem)]" data-reveal>Danışman değil, ortak.</h2>
          </div>
          <div className="space-y-6 text-[1.05rem] leading-relaxed text-paper/70 lg:col-span-6 lg:col-start-7" data-reveal>
            <p>
              İnternette iş kurmaya dair sayısız tavsiye var. Çoğu genel, bir kısmı yanlış, neredeyse hiçbiri senin durumuna göre değil. Yeni
              başlayan birinin ihtiyacı daha fazla tavsiye değil; işin kendisini birlikte yapacak biri.
            </p>
            <p>
              Bu yüzden FABRO öneri listeleri değil, çıktılar üretir: plan, metin, şablon, takvim. Ve bu çıktılar birbirini bilir, çünkü hepsi
              aynı işletmenin hafızasından beslenir.
            </p>
            <p>Yapay zekâyı bir gösteri olarak değil, bir alet olarak görüyoruz. İyi bir alet gibi: sessiz, güvenilir ve işini yapan.</p>
          </div>
        </div>
      </section>

      <section id="ilkeler" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 py-24 sm:px-6 lg:px-10 lg:py-36">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="display text-[clamp(2.2rem,4vw,3.4rem)]" data-reveal>İlkelerimiz</h2>
            <div className="mt-10 hidden max-w-[300px] lg:block" data-reveal>
              <Sculpture animate={false} label={false} />
            </div>
          </div>
          <ol className="lg:col-span-8">
            {[
              ...principles,
              { n: "IV", title: "Karar her zaman senin.", body: "FABRO önerir, hazırlar ve gerekçesini açıklar. Hangi fikri seçeceğine, neye para harcayacağına sen karar verirsin." },
              { n: "V", title: "Verin senindir.", body: "İş bilgilerin yalnızca senin çalışma alanında kullanılır. İstediğinde dışa aktarır, istediğinde sildirirsin." },
            ].map((p, i) => (
              <li key={p.n} className="grid gap-4 border-t border-line py-8 sm:grid-cols-[4rem_1fr]" data-reveal style={{ ["--d" as string]: i % 2 }}>
                <span className="font-display text-[1.4rem] italic text-lav">{p.n}</span>
                <div>
                  <h3 className="text-[1.3rem] font-medium tracking-[-0.01em]">{p.title}</h3>
                  <p className="mt-2 max-w-[56ch] text-[0.975rem] leading-relaxed text-mute">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="iletisim" className="scroll-mt-24 border-t border-line bg-paper">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-4 py-20 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-10">
          <div>
            <p className="eyebrow">İletişim</p>
            <p className="display mt-4 text-[clamp(1.8rem,3vw,2.6rem)]">Bir sorun, bir fikrin ya da bir iş birliği önerin mi var?</p>
            <p className="mt-3 text-mute">Panelin içinden iş ortağına yazabilir ya da hesabından destek talebi açabilirsin.</p>
          </div>
          <Link href="/kayit" className="btn btn-ink shrink-0">
            Hesap oluştur <ArrowRight className="arrow" size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
