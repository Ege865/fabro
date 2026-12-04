import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import hero from "@/assets/hero.webp";
import curve from "@/assets/curve.webp";
import { getWorkspace } from "@/server/auth";
import { getProgress } from "@/server/progress";
import { aiStatus } from "@/server/ai";
import { financeSummary, listDocuments, listTasks, monthlySeries } from "@/server/data";
import { Card, CardHead, Ring, StatCard } from "@/components/panel/kit";
import { PerformanceChart, StepCard } from "@/components/panel/dashboard-parts";
import { BarsIllustration, LaptopIllustration, TypeIllustration } from "@/components/panel/visuals";
import { LogoMark } from "@/components/panel/sidebar";
import { ArrowRight, Briefcase, Check, Download, FileText, Send, Spark, Users } from "@/components/ui/icons";
import { moduleHref, type ModuleId } from "@/config/modules";
import { formatTL, relativeTime } from "@/lib/format";
import type { DocumentType } from "@/lib/types";

export const metadata: Metadata = { title: "Ana Sayfa" };

const pct = (now: number, prev: number) => (prev > 0 ? ((now - prev) / prev) * 100 : null);

const stepCatalog: Record<string, { title: string; text: string; module: ModuleId; art: "type" | "laptop" | "bars" }> = {
  pazar: { title: "Pazarını Tanı", text: "Rakipleri, hedef kitleni ve fiyat aralığını gör.", module: "pazar", art: "bars" },
  plan: { title: "İş Planını Oluştur", text: "Gelir modeli, maliyetler ve ilk 90 gün.", module: "plan", art: "type" },
  marka: { title: "Marka Kimliğini Oluştur", text: "İşletmen için profesyonel bir marka kimliği oluştur.", module: "marka", art: "type" },
  web: { title: "Web Siteni Hazırla", text: "İşletmenin dijital varlığını oluştur, metinlerini hazırla.", module: "web", art: "laptop" },
  pazarlama: { title: "Pazarlama Planını Çıkar", text: "Hedef kitlene ulaşmak için içerik ve kanal planı.", module: "pazarlama", art: "bars" },
  satis: { title: "İlk Müşterilerini Bul", text: "Hedef kitlene ulaşmak için satış stratejileri oluştur.", module: "satis", art: "bars" },
};

const docColor = (t: DocumentType) => (t === "marka" ? "bg-[#fbe9dc] text-[#d07a38]" : "bg-lav-mist text-lav-deep");

export default async function DashboardPage() {
  const { user, business } = await getWorkspace();
  const progress = getProgress(user, business);
  const firstName = user.name.split(/\s+/)[0];
  const ai = aiStatus();

  const fin = business ? financeSummary(business.id) : null;
  const series = business ? monthlySeries(business.id, 6) : [];
  const incomes = series.map((s) => s.income);
  const thisMonth = incomes.at(-1) ?? 0;
  const lastMonth = incomes.at(-2) ?? 0;
  const growth = pct(thisMonth, lastMonth);
  const tasks = business ? listTasks(business.id) : [];
  const done = tasks.filter((t) => t.status === "done");
  const doneSeries = series.map((s) => done.filter((t) => t.completedAt?.startsWith(s.month)).length);
  const docs = business ? listDocuments(business.id).slice(0, 3) : [];

  // Journey checklist from the design, derived from real records.
  const checklist = [
    { label: "İş fikrini belirle", done: !!business },
    { label: "Pazar araştırması yap", done: progress.docs.has("pazar") },
    { label: "İş planını oluştur", done: progress.docs.has("plan") },
    { label: "Markanı oluştur", done: progress.docs.has("marka") },
    { label: "İlk müşterilerini bul", done: progress.docs.has("satis") || (fin?.customers ?? 0) > 0 },
  ];
  const doneCount = checklist.filter((c) => c.done).length;
  const currentIdx = checklist.findIndex((c) => !c.done);

  const nextSteps = (["pazar", "plan", "marka", "web", "pazarlama", "satis"] as const).filter((m) => !progress.docs.has(m)).slice(0, 3);

  const suggestions = business
    ? ["Yeni bir pazarlama stratejisi öner", "Rakip analizi yap", "İlk 100 müşteri için plan hazırla", "Markam için slogan öner"]
    : ["Bana uygun iş fikirleri neler?", "İşe nereden başlamalıyım?", "Bütçemle ne yapabilirim?"];

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_19.5rem]">
      {/* ───── Hero ───── */}
      <section className="relative min-h-[20rem] overflow-hidden rounded-[22px] xl:col-start-1">
        <Image src={hero} alt="" fill priority placeholder="blur" sizes="(min-width: 1280px) 60vw, 100vw" className="object-cover object-[75%_40%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f4eeea] via-[#f4eeea]/85 to-transparent md:via-[#f4eeea]/60 md:to-55%" aria-hidden />
        <div className="relative px-6 py-10 sm:px-10 sm:py-12">
          <p className="font-display text-[1.25rem]">Merhaba {firstName},</p>
          <h1 className="display mt-1 max-w-[15ch] text-[clamp(2.2rem,4.2vw,3.4rem)] !leading-[1.04]">
            {business ? "Hayallerini gerçeğe dönüştürme zamanı." : "Hayallerini gerçeğe dönüştürmeye başla."}
          </h1>
          <p className="mt-4 max-w-[34ch] text-[0.95rem] text-ink-2">
            {business ? "FABRO ile işini bir üst seviyeye taşı, hedeflerine daha hızlı ulaş." : "Seni tanıyalım, sana uygun iş fikirlerini birlikte keşfedelim."}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {business ? (
              <>
                <Link href="/panel/ortak" className="btn btn-plum h-12 px-6">
                  AI Asistanı ile Başla <ArrowRight className="arrow" size={16} />
                </Link>
                <Link href="/panel/isletmem" className="btn btn-glass h-12 px-6">
                  İşletmemi Görüntüle <ArrowRight className="arrow" size={16} />
                </Link>
              </>
            ) : (
              <Link href="/panel/kesif" className="btn btn-plum h-12 px-6">
                İlk Adımı At <ArrowRight className="arrow" size={16} />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ───── FABRO AI ───── */}
      <aside className="xl:col-start-2 xl:row-span-2 xl:row-start-1">
        <Card className="flex h-full flex-col p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="flex items-center gap-1.5 text-[0.9rem] font-semibold">
                <LogoMark className="size-3.5 text-lav" /> FABRO AI
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[0.75rem] text-mute">
                <span className={`size-2 rounded-full ${ai.configured ? "bg-ok" : "bg-warn"}`} />
                {ai.configured ? "Çevrimiçi" : "Yapılandırılmadı"}
              </p>
            </div>
            <span className="grid size-14 place-items-center rounded-full bg-gradient-to-br from-white to-lav-soft text-lav shadow-inner">
              <Spark size={26} />
            </span>
          </div>
          <p className="mt-4 font-display text-[1.15rem] leading-snug">İşletmenle ilgili her konuda sana yardımcı olabilirim.</p>
          <p className="mt-4 self-start rounded-2xl rounded-tl-md border border-white bg-white/80 px-3.5 py-2 text-[0.82rem] font-medium shadow-sm">Bugün sana nasıl yardımcı olabilirim?</p>
          <ul className="mt-4 flex flex-col items-start gap-2">
            {suggestions.map((s) => (
              <li key={s}>
                <Link href={`/panel/ortak?q=${encodeURIComponent(s)}`} className="inline-block rounded-full border border-white/90 bg-white/60 px-3.5 py-1.5 text-[0.8rem] text-ink-2 transition-colors hover:border-lav/40 hover:bg-white">
                  {s}
                </Link>
              </li>
            ))}
          </ul>
          <form action="/panel/ortak" method="get" className="mt-auto flex items-center gap-2 pt-5">
            <label htmlFor="ai-q" className="sr-only">Mesajın</label>
            <input id="ai-q" name="q" required maxLength={2000} placeholder="Mesajını yaz..." className="h-11 min-w-0 flex-1 rounded-xl border border-white bg-white/80 px-3.5 text-[0.85rem] outline-none placeholder:text-faint focus:border-ink/20" />
            <button type="submit" className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-paper" aria-label="Gönder">
              <ArrowRight size={17} />
            </button>
          </form>
        </Card>
      </aside>

      {/* ───── Stats ───── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:col-start-1">
        <StatCard icon={<Briefcase size={18} />} label="Toplam Gelir" value={fin?.count ? formatTL(fin.income) : "—"} delta={growth} series={incomes} href="/panel/yonetim" />
        <StatCard
          icon={<Users size={18} />}
          label="Toplam Müşteri"
          value={fin?.customers ? fin.customers.toLocaleString("tr-TR") : "—"}
          foot={<span className="text-[0.75rem] text-faint">{fin?.customersRecent ? `Son 30 gün: ${fin.customersRecent}` : "Veri yok"}</span>}
          series={incomes}
          href="/panel/yonetim"
        />
        <StatCard
          icon={<Send size={18} />}
          label="Büyüme Oranı"
          value={growth == null ? "—" : `%${growth.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`}
          foot={<span className="text-[0.75rem] text-faint">{growth == null ? "İki aylık veri gerekir" : "Geçen aya göre"}</span>}
          series={incomes}
        />
        <StatCard
          icon={<Check size={18} />}
          label="Tamamlanan Görev"
          value={String(done.length)}
          foot={<span className="text-[0.75rem] text-ok">{doneSeries.at(-1) ? `↑ ${doneSeries.at(-1)} bu ay` : <span className="text-faint">Bu ay yok</span>}</span>}
          series={doneSeries}
          href="/panel/gorevler"
        />
      </div>

      {/* ───── Row 2 ───── */}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr] xl:col-span-2 xl:grid-cols-[1fr_1.15fr_19.5rem]">
        <Card className="p-6">
          <CardHead title="İşletme Gelişimin" sub="Hedeflerine doğru emin adımlarla ilerliyorsun." href={business ? "/panel/isletmem" : "/panel/kesif"} />
          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
            <Ring value={(doneCount / checklist.length) * 100} label="Tamamlandı" />
            <ul className="space-y-3 text-[0.875rem]">
              {checklist.map((c, i) => (
                <li key={c.label} className={`flex items-center gap-3 ${c.done || i === currentIdx ? "text-ink" : "text-mute"}`}>
                  {c.done ? (
                    <span className="grid size-[18px] place-items-center rounded-full bg-lav-deep text-white">
                      <Check size={11} />
                    </span>
                  ) : i === currentIdx ? (
                    <span className="grid size-[18px] place-items-center rounded-full border-2 border-lav-deep">
                      <span className="size-2 rounded-full bg-lav-deep" />
                    </span>
                  ) : (
                    <span className="size-[18px] rounded-full border border-stone-deep" />
                  )}
                  <span className={i === currentIdx ? "font-medium" : ""}>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card className="p-6">
          <CardHead title="Aylık Performansın" sub="İşletmenin son 6 aydaki gelir grafiği." href="/panel/yonetim" linkLabel="Detaylar" />
          <div className="mt-4">
            <PerformanceChart series={series.length ? series : Array.from({ length: 6 }, (_, i) => ({ month: new Date(new Date().getFullYear(), new Date().getMonth() - 5 + i, 15).toISOString().slice(0, 7), income: 0 }))} />
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2 xl:col-span-1">
          <CardHead title="Son Oluşturulan Belgeler" href="/panel/belgeler" linkLabel="Tümünü Gör" />
          {docs.length ? (
            <ul className="mt-4 overflow-hidden rounded-[14px] border border-white/90 bg-white/60">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center gap-3 border-b border-line-soft px-4 py-3 last:border-b-0">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${docColor(d.type)}`}>
                    <FileText size={17} />
                  </span>
                  <Link href={`/panel/belgeler/${d.id}`} className="min-w-0 flex-1">
                    <span className="block truncate text-[0.85rem] font-medium hover:underline">{d.title.split(" · ").pop()}</span>
                    <span className="block text-[0.72rem] text-mute">{relativeTime(d.updatedAt)}</span>
                  </Link>
                  <a href={`/api/documents/${d.id}?format=md`} className="grid size-8 place-items-center rounded-lg text-mute hover:bg-white hover:text-ink" aria-label={`${d.title} indir`}>
                    <Download size={17} />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-[14px] border border-dashed border-line px-4 py-6 text-center text-[0.82rem] text-mute">Modüllerde oluşturduğun belgeler burada listelenir.</p>
          )}
        </Card>
      </div>

      {/* ───── Row 3 ───── */}
      <div className="grid gap-5 xl:col-span-2 xl:grid-cols-[1fr_19.5rem]">
        <Card className="p-6">
          <CardHead title="Önerilen Sonraki Adımlar" sub="İşini büyütmen için en önemli adımlar." href="/panel/araclar" linkLabel="Tümünü Gör" />
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {!business ? (
              <>
                <StepCard n={1} title="Kendini Tanıt" text="Bütçeni, zamanını ve yeteneklerini paylaş." href="/panel/kesif" illustration={<TypeIllustration />} />
                <StepCard n={2} title="Fikrini Seç" text="Sana özel fikirleri karşılaştır, birini seç." href="/panel/kesif" illustration={<LaptopIllustration />} />
                <StepCard n={3} title="Pazarını Tanı" text="Rakipleri ve hedef kitleni gör." href="/panel/kesif" illustration={<BarsIllustration />} />
              </>
            ) : nextSteps.length ? (
              nextSteps.map((m, i) => {
                const s = stepCatalog[m];
                const art = s.art === "type" ? <TypeIllustration /> : s.art === "laptop" ? <LaptopIllustration /> : <BarsIllustration />;
                return <StepCard key={m} n={i + 1} title={s.title} text={s.text} href={moduleHref(s.module)} illustration={art} />;
              })
            ) : (
              <p className="text-[0.9rem] text-mute md:col-span-3">Tüm temel adımları tamamladın. Haftalık değerlendirme için AI Asistanı ile konuş.</p>
            )}
          </div>
        </Card>

        <section className="relative min-h-[13rem] overflow-hidden rounded-[22px] bg-[#141213] text-paper">
          <Image src={curve} alt="" fill sizes="20rem" className="object-cover opacity-70 grayscale" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141213] via-[#141213]/70 to-transparent" />
          <div className="relative flex h-full flex-col justify-center p-6">
            <p className="font-display text-[1.45rem]">Daha fazlasını keşfet.</p>
            <p className="mt-1 max-w-[22ch] text-[0.8rem] text-paper/65">Pro paket ile tüm potansiyelini ortaya çıkar.</p>
            <Link href="/panel/abonelik" className="btn btn-paper btn-sm mt-5 self-start">
              Paketleri İncele <ArrowRight className="arrow" size={14} />
            </Link>
          </div>
          <p className="absolute bottom-3 right-4 flex items-center gap-1.5 font-display text-[1.3rem] uppercase tracking-[0.04em] text-paper/25" aria-hidden>
            <LogoMark className="size-4" /> Fabro
          </p>
        </section>
      </div>

    </div>
  );
}
