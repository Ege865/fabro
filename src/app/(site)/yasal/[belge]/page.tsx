import type { Metadata } from "next";
import { notFound } from "next/navigation";

const docs: Record<string, { title: string; body: string[] }> = {
  kvkk: {
    title: "KVKK Aydınlatma Metni",
    body: [
      "Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında, FABRO platformunu kullanırken işlenen kişisel verilerin hangi amaçlarla işlendiğini, kimlere aktarılabileceğini ve haklarını açıklamak için hazırlanmaktadır.",
      "İşlenen veriler: ad, e-posta adresi, hesap bilgileri, platforma girdiğin iş bilgileri (profil yanıtları, belgeler, görevler, gelir-gider kayıtları) ve kullanım kayıtları.",
      "İşleme amacı: hizmetin sunulması, sana özel yapay zekâ çıktılarının üretilmesi, hesap güvenliği ve yasal yükümlülüklerin yerine getirilmesi.",
      "Aktarım: Yapay zekâ çıktıları üretmek için iş bilgilerinin ilgili kısmı, hizmet sağlayıcımız olan yapay zekâ altyapı sağlayıcısına iletilir. Yurt dışına aktarım, KVKK'nın 9. maddesindeki usullere uygun yürütülür.",
      "Hakların: KVKK'nın 11. maddesi uyarınca verilerine erişme, düzeltme, silinmesini isteme ve işlemeye itiraz etme hakkına sahipsin.",
    ],
  },
  gizlilik: {
    title: "Gizlilik Politikası",
    body: [
      "Şifreler geri çözülemez biçimde (scrypt) saklanır. Oturumlar yalnızca sunucu tarafından okunabilen güvenli çerezlerle yönetilir.",
      "İş bilgilerin reklam amacıyla kullanılmaz ve üçüncü taraflara satılmaz.",
      "Verilerini dilediğin zaman dışa aktarabilir veya hesabının silinmesini isteyebilirsin.",
    ],
  },
  kosullar: {
    title: "Kullanım Koşulları",
    body: [
      "FABRO'nun ürettiği içerikler bilgilendirme ve taslak amaçlıdır; hukuki, mali veya yatırım danışmanlığı yerine geçmez.",
      "Tahmin ve varsayım olarak işaretlenen rakamlar doğrulanmamış bilgilerdir. İş kararlarının sorumluluğu kullanıcıya aittir.",
      "Platform; spam, yanıltıcı reklam veya yasa dışı faaliyetler için kullanılamaz.",
    ],
  },
  cerezler: {
    title: "Çerez Politikası",
    body: [
      "FABRO yalnızca oturumunu sürdürmek için zorunlu bir çerez (fabro_session) kullanır.",
      "Analiz veya reklam çerezi kullanılmaz. Bu değişirse, kullanmadan önce açık onayın istenir.",
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(docs).map((belge) => ({ belge }));
}

export async function generateMetadata({ params }: PageProps<"/yasal/[belge]">): Promise<Metadata> {
  const { belge } = await params;
  return { title: docs[belge]?.title ?? "Yasal" };
}

export default async function LegalPage({ params }: PageProps<"/yasal/[belge]">) {
  const { belge } = await params;
  const doc = docs[belge];
  if (!doc) notFound();
  return (
    <article className="mx-auto max-w-[760px] px-4 pb-28 pt-32 sm:px-6 lg:pt-44">
      <p className="eyebrow">Yasal</p>
      <h1 className="display mt-5 text-[clamp(2.4rem,5vw,3.6rem)]">{doc.title}</h1>
      <p className="mt-6 rounded-lg border border-warn/30 bg-warn-soft px-4 py-3 text-[0.875rem] text-warn">
        Taslak metin. Yayına almadan önce bir hukuk danışmanı tarafından şirket bilgileriyle tamamlanmalıdır.
      </p>
      <div className="mt-10 space-y-5 text-[1rem] leading-relaxed text-ink-2">
        {doc.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </article>
  );
}
