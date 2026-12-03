import Image from "next/image";
import Link from "next/link";
import hero from "@/assets/hero.webp";
import steps from "@/assets/steps.webp";
import curve from "@/assets/curve.webp";
import faqImg from "@/assets/faq.webp";
import cta from "@/assets/cta.webp";
import { DashboardMock } from "@/components/site/dashboard-mock";
import { FaqRows, LinkArrow, PricingBlock, Stories } from "@/components/site/home-blocks";
import {
  ArrowRight,
  BarChart,
  Bulb,
  FileText,
  Megaphone,
  Monitor,
  Palette,
  Play,
  TrendUp,
  Users,
} from "@/components/ui/icons";

const tools = [
  { icon: Bulb, title: "İş Fikri Keşfi", text: "Sana özel iş fikirleri üret.", href: "/ozellikler#kesif" },
  { icon: BarChart, title: "Pazar Araştırması", text: "Fırsatları analiz et.", href: "/ozellikler#pazar" },
  { icon: FileText, title: "İş Planı", text: "Stratejini oluştur.", href: "/ozellikler#plan" },
  { icon: Palette, title: "Marka Oluşturma", text: "Markanı inşa et.", href: "/ozellikler#marka" },
  { icon: Monitor, title: "Web Sitesi", text: "Dijital varlığını kur.", href: "/ozellikler#web" },
  { icon: Megaphone, title: "Pazarlama", text: "Hedef kitleye ulaş.", href: "/ozellikler#pazarlama" },
  { icon: Users, title: "Satış Asistanı", text: "İlk müşterilerini bul.", href: "/ozellikler#satis" },
  { icon: TrendUp, title: "İş Yönetimi", text: "Başarını takip et.", href: "/ozellikler#yonetim" },
];

const howSteps = [
  { title: "Kendini Tanıt", text: "Hedeflerini ve ilgi alanlarını paylaş." },
  { title: "Doğru Fikri Bul", text: "Yapay zekâ sana özel öneriler sunsun." },
  { title: "İşini Kur", text: "Planını oluştur ve adım adım ilerle." },
  { title: "Başarını İzle", text: "İşini yönet, büyüt ve hedeflerine ulaş." },
];

const stories = [
  { initials: "DA", tone: "#e7dcef", who: "Dijital ajans kurucusu", context: "Tasarımcı, ilk kez iş kuruyor", text: "Hayalimdeki ajansı kurarken her adımda ne yapacağımı biliyorum: hizmet paketlerim, fiyatım ve ilk ulaşma mesajlarım hazır." },
  { initials: "ET", tone: "#f1e2d6", who: "E-ticaret girişimcisi", context: "El yapımı ürünler", text: "İş planından pazarlama takvimine kadar her belge aynı hedef kitleye göre yazıldı. Aynı bilgiyi iki kez anlatmadım." },
  { initials: "İÜ", tone: "#e2e6dc", who: "İçerik üreticisi", context: "Eğitim videoları", text: "Karmaşık görünen girişimcilik süreci, sıradaki adımı gösteren tek bir panele dönüştü." },
  { initials: "FD", tone: "#ece0e4", who: "Freelance danışman", context: "Küçük işletmelere hizmet", text: "Teklif şablonum ve itiraz yanıtlarım hazırdı; ilk görüşmeye ne söyleyeceğimi bilerek girdim." },
];

const faq = [
  { q: "FABRO nedir?", a: "FABRO, iş kurmak isteyenlerin fikirlerini gerçek işletmelere dönüştürmesine yardım eden yapay zekâ destekli bir platform. Fikir keşfinden pazar araştırmasına, iş planından marka, web sitesi, pazarlama ve satışa kadar her adımda çıktıyı seninle birlikte hazırlar ve aldığın kararları hatırlar." },
  { q: "Nasıl başlarım?", a: "Ücretsiz bir hesap aç ve sekiz kısa soruyu yanıtla: bütçen, zamanın, yeteneklerin ve hedeflerin. FABRO sana uygun iş fikirlerini hazırlar; birini seçtiğinde işinin çalışma alanı açılır." },
  { q: "Hangi ödeme yöntemleri var?", a: "Kredi ve banka kartıyla ödeme planlıyoruz; ödeme altyapısı lansmanla birlikte açılacak. O zamana kadar deneme hesabı ücretsiz ve kart bilgisi istemez." },
  { q: "İptal ve iade koşulları nelerdir?", a: "Aboneliğini dilediğin an iptal edebilirsin; erişimin dönem sonuna kadar sürer ve verilerin silinmez. Cayma hakkı ve iade koşulları mesafeli satış sözleşmesinde açıkça yer alacak." },
  { q: "Destek ekibine nasıl ulaşabilirim?", a: "Hesabının içinden destek talebi açabilir ya da Hakkımızda sayfasındaki iletişim bölümünü kullanabilirsin. Pro pakette talepler öncelikli yanıtlanır." },
];

export default function HomePage() {
  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section className="relative overflow-hidden bg-[#ece0d8]">
        <div className="absolute inset-y-0 right-0 w-full lg:w-[66%]">
          <Image src={hero} alt="Gün batımında beton bir spiral merdivenden yukarı yürüyen bir insan" fill priority placeholder="blur" sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover object-[70%_center]" />
          {/* the lilac moon behind the structure */}
          <div className="absolute left-[24%] top-[3%] aspect-square w-[30%] rounded-full bg-[#cdb9e2] opacity-45 mix-blend-multiply" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-r from-[#ece0d8] via-[#ece0d8]/55 to-transparent lg:via-[#ece0d8]/60 lg:via-12% lg:to-45%" aria-hidden />
          <div className="absolute inset-0 bg-[#ece0d8]/60 lg:hidden" aria-hidden />
        </div>

        <div className="relative mx-auto flex min-h-[min(100svh,880px)] max-w-[1320px] flex-col justify-center px-4 pb-14 pt-28 sm:px-6 lg:px-10 lg:pt-24">
          <div className="max-w-[46rem]">
            <h1 className="display text-[clamp(2.6rem,5vw,4.6rem)] !leading-[1.04] animate-rise">
              Bir fikrin var.
              <br />
              Onu <em className="font-normal italic text-lav">gerçek bir işe</em>
              <br />
              dönüştürmek için
              <br />
              gereken her şey burada.
            </h1>
            <p className="mt-7 max-w-[30rem] text-[1.02rem] leading-relaxed text-ink-2 animate-rise [animation-delay:120ms]">
              FABRO, yapay zekâ gücüyle iş kurma yolculuğunda sana rehberlik eden, uçtan uca bir iş geliştirme platformudur.
            </p>
            <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center animate-rise [animation-delay:200ms]">
              <Link href="/kayit" className="btn btn-plum h-[3.1rem] px-7">
                İşini Kurmaya Başla <ArrowRight className="arrow" size={17} />
              </Link>
              <Link href="/nasil-calisir" className="group inline-flex items-center gap-3 text-[0.95rem] text-ink">
                <span className="grid size-11 place-items-center rounded-full border border-ink/15 bg-white/60 backdrop-blur transition-colors group-hover:bg-white">
                  <Play size={18} />
                </span>
                Nasıl Çalıştığını Gör
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-3 animate-rise [animation-delay:280ms]">
              <div className="flex -space-x-2" aria-hidden>
                {["#d9c7e8", "#efd9c9", "#d6dccf", "#e8d3da"].map((c, i) => (
                  <span key={c} className="grid size-8 place-items-center rounded-full border-2 border-[#ece0d8] text-[0.6rem] font-semibold text-ink-2" style={{ background: c }}>
                    {["E", "A", "M", "Z"][i]}
                  </span>
                ))}
              </div>
              <p className="text-[0.8rem] leading-snug text-ink-2">
                <span className="font-semibold text-ink">Erken erişim açık</span>
                <br />
                İlk girişimcilerle birlikte şekilleniyor.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Platform ───────────── */}
      <section className="relative" aria-labelledby="platform">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:px-10 lg:py-32">
          <div>
            <h2 id="platform" className="display text-[clamp(2.2rem,4vw,3.3rem)] !leading-[1.05]" data-reveal>
              Tüm iş kurma sürecin,
              <br />
              tek platformda.
            </h2>
            <p className="mt-5 max-w-[30rem] text-[1rem] leading-relaxed text-ink-2" data-reveal>
              Fikir aşamasından büyüme stratejilerine kadar, işini kurmak ve geliştirmek için ihtiyacın olan her şey FABRO&apos;da.
            </p>
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {tools.map(({ icon: Icon, title, text, href }, i) => (
                <li key={title} data-reveal style={{ ["--d" as string]: i % 4 }}>
                  <Link href={href} className="card-soft group block h-full p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/80">
                    <span className="icon-dot transition-colors duration-300 group-hover:bg-lav group-hover:text-white">
                      <Icon size={18} />
                    </span>
                    <span className="mt-4 block text-[0.9rem] font-semibold leading-snug">{title}</span>
                    <span className="mt-1 block text-[0.75rem] leading-snug text-mute">{text}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8" data-reveal>
              <LinkArrow href="/ozellikler">Tüm Özellikleri Keşfet</LinkArrow>
            </div>
          </div>

          {/* dark slab + floating glass cards */}
          <div className="relative mx-auto w-full max-w-[34rem] lg:max-w-none" data-reveal>
            <div className="relative ml-auto aspect-[4/5] w-[78%] overflow-hidden rounded-[22px] bg-[#1b1819] shadow-[0_40px_80px_-40px_rgba(20,10,15,0.6)]">
              <Image src={curve} alt="" fill sizes="(min-width: 1024px) 28vw, 70vw" className="object-cover opacity-45 grayscale contrast-125" />
              <div className="absolute inset-0 bg-gradient-to-tr from-black/70 via-black/30 to-transparent" />
            </div>
            <div className="card-soft absolute left-0 top-[10%] w-[62%] !bg-white/80 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[0.95rem] font-semibold">İş Fikirleri</p>
                <span className="rounded-full bg-lav-soft px-2.5 py-0.5 text-[0.62rem] font-medium text-lav-deep">Profiline göre</span>
              </div>
              <div className="mt-3 rounded-xl border border-white bg-white/70 p-3">
                <p className="flex items-center gap-2 text-[0.85rem] font-semibold">
                  <span className="icon-dot !size-6">
                    <Bulb size={13} />
                  </span>
                  Dijital Ajans
                </p>
                <p className="mt-1.5 text-[0.7rem] leading-snug text-mute">Markaların dijital dünyada büyümesine yardımcı olan bir ajans kurabilirsin.</p>
                <div className="mt-2.5 flex items-center gap-1.5 text-[0.62rem]">
                  <span className="rounded-full bg-ivory px-2 py-0.5">Orta zorluk</span>
                  <span className="rounded-full bg-ivory px-2 py-0.5">Düşük maliyet</span>
                  <ArrowRight size={13} className="ml-auto text-mute" />
                </div>
              </div>
            </div>
            <div className="card-soft absolute bottom-[12%] right-[-2%] w-[50%] !bg-white/85 p-4">
              <p className="text-[0.8rem] font-semibold">Pazar Analizi</p>
              <div className="mt-2 flex items-end justify-between gap-2">
                <div>
                  <p className="text-[1.6rem] font-semibold leading-none tracking-tight">%72</p>
                  <p className="mt-1 text-[0.62rem] text-mute">Pazar büyümesi · tahmin</p>
                </div>
                <svg viewBox="0 0 80 40" className="h-10 w-20" aria-hidden>
                  <path d="M0 36 L12 30 L22 32 L34 22 L46 25 L58 14 L70 10 L80 3" fill="none" stroke="#6c4fa0" strokeWidth="1.8" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Panel + how it works ───────────── */}
      <section className="mx-auto max-w-[1320px] px-4 pb-24 sm:px-6 lg:px-10 lg:pb-32" aria-labelledby="nasil">
        <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
          <div data-reveal>
            <DashboardMock className="h-full" />
          </div>
          <div className="card-soft relative overflow-hidden p-7 sm:p-8" data-reveal>
            <div className="relative z-10 max-w-[17rem]">
              <h2 id="nasil" className="display text-[clamp(2rem,3vw,2.6rem)]">Nasıl Çalışır?</h2>
              <p className="mt-2 text-[0.9rem] text-ink-2">Sadece birkaç adımda, hayalindeki işi kurmaya başla.</p>
              <ol className="relative mt-7 space-y-5">
                <span className="absolute bottom-3 left-[13px] top-3 w-px bg-line" aria-hidden />
                {howSteps.map((s, i) => (
                  <li key={s.title} className="relative flex gap-4">
                    <span className="relative grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[0.75rem] font-semibold text-paper">{i + 1}</span>
                    <span>
                      <span className="block text-[0.95rem] font-semibold">{s.title}</span>
                      <span className="block text-[0.8rem] text-mute">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-7">
                <LinkArrow href="/nasil-calisir">Süreci Keşfet</LinkArrow>
              </div>
            </div>
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] sm:block">
              <Image src={steps} alt="" fill sizes="20vw" className="object-cover object-[60%_center]" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#f6eee9] via-[#f6eee9]/20 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Stories ───────────── */}
      <section className="mx-auto max-w-[1320px] px-4 pb-24 sm:px-6 lg:px-10 lg:pb-32" aria-label="Girişimci hikâyeleri">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_2fr] lg:items-center">
          <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[22px] lg:block" data-reveal>
            <div className="absolute -left-10 top-10 z-10 aspect-square w-[55%] rounded-full bg-[#cdb9e2] opacity-60 mix-blend-multiply" aria-hidden />
            <Image src={steps} alt="" fill sizes="25vw" className="object-cover" />
          </div>
          <div className="min-w-0">
            <Stories items={stories} />
          </div>
        </div>
      </section>

      {/* ───────────── Pricing ───────────── */}
      <section className="mx-auto max-w-[1320px] px-4 pb-24 sm:px-6 lg:px-10 lg:pb-32" aria-labelledby="paketler">
        <PricingBlock />
      </section>

      {/* ───────────── FAQ ───────────── */}
      <section id="sss" className="mx-auto max-w-[1320px] scroll-mt-24 px-4 pb-24 sm:px-6 lg:px-10 lg:pb-32" aria-labelledby="sss-baslik">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.4fr]">
          <div>
            <h2 id="sss-baslik" className="display text-[clamp(2.1rem,3.6vw,3rem)] !leading-[1.05]" data-reveal>
              Sıkça Sorulan
              <br />
              Sorular
            </h2>
            <p className="mt-4 max-w-[28ch] text-[0.95rem] text-ink-2" data-reveal>
              FABRO hakkında en çok merak edilen soruların cevapları burada.
            </p>
            <div className="mt-6" data-reveal>
              <LinkArrow href="/paketler#odeme-sss">Tüm Soruları Gör</LinkArrow>
            </div>
            <div className="relative mt-10 hidden aspect-[16/10] overflow-hidden rounded-[18px] lg:block" data-reveal>
              <Image src={faqImg} alt="" fill sizes="35vw" className="object-cover" />
            </div>
          </div>
          <div data-reveal>
            <FaqRows items={faq} />
          </div>
        </div>
      </section>

      {/* ───────────── Closing CTA ───────────── */}
      <section className="relative overflow-hidden bg-[#0e0d0e] text-paper" aria-labelledby="hemen">
        <div className="absolute inset-y-0 right-0 w-full lg:w-[55%]">
          <Image src={cta} alt="" fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover object-center opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0e0d0e] via-[#0e0d0e]/75 to-[#0e0d0e]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0d0e] via-transparent to-transparent" />
        </div>
        <div className="relative mx-auto max-w-[1320px] px-4 py-24 sm:px-6 lg:px-10 lg:py-36">
          <p className="text-[0.85rem] text-paper/60" data-reveal>Hemen başla</p>
          <h2 id="hemen" className="display mt-4 max-w-[17ch] text-[clamp(2.3rem,4.6vw,3.9rem)] !leading-[1.06]" data-reveal>
            Hayallerini erteleme. Kendi işini kurmak için ilk adımı bugün at.
          </h2>
          <Link href="/kayit" className="btn btn-paper mt-9 h-[3.1rem] px-7" data-reveal>
            İşini Kurmaya Başla <ArrowRight className="arrow" size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
