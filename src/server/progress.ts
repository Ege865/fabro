import "server-only";
import { journey, moduleHref, type ModuleId } from "@/config/modules";
import { documentTypesPresent, financeSummary, getProfile, listGoals } from "./data";
import type { Business, DocumentType, User } from "@/lib/types";

export interface StageState {
  n: number;
  title: string;
  detail: string;
  done: boolean;
  current: boolean;
}

export interface NextStep {
  title: string;
  why: string;
  href: string;
  cta: string;
  module?: ModuleId;
}

export interface Progress {
  stage: number; // 1-6, the first stage not yet done (6 when all done)
  stages: StageState[];
  next: NextStep;
  completed: number;
  docs: Set<DocumentType>;
}

/**
 * Where the user is on the six-stage journey. Derived from real records only:
 * a stage is done when its documents or data exist, never by a timer.
 */
export function getProgress(user: User, business: Business | null): Progress {
  const hasProfile = !!getProfile(user.id);
  const docs = business ? documentTypesPresent(business.id) : new Set<DocumentType>();
  const finance = business ? financeSummary(business.id) : null;
  const goals = business ? listGoals(business.id) : [];

  const doneFlags = [
    hasProfile,
    !!business,
    docs.has("pazar") && docs.has("plan"),
    docs.has("marka") && docs.has("web"),
    docs.has("pazarlama") && docs.has("satis"),
    !!finance && finance.count > 0 && goals.length > 0,
  ];
  const firstOpen = doneFlags.findIndex((d) => !d);
  const stage = firstOpen === -1 ? 6 : firstOpen + 1;

  const stages = journey.map((j, i) => ({
    n: j.n,
    title: j.title,
    detail: j.detail,
    done: doneFlags[i],
    current: i + 1 === stage && !doneFlags[i],
  }));

  return { stage, stages, next: nextStep(hasProfile, business, docs, finance?.count ?? 0, goals.length), completed: doneFlags.filter(Boolean).length, docs };
}

function nextStep(
  hasProfile: boolean,
  business: Business | null,
  docs: Set<DocumentType>,
  txCount: number,
  goalCount: number,
): NextStep {
  if (!hasProfile)
    return {
      title: "Kendini tanıt",
      why: "Sana uygun iş fikirlerini önerebilmem için bütçeni, zamanını ve yeteneklerini bilmem gerekiyor. Sekiz soru, yaklaşık beş dakika.",
      href: "/panel/kesif",
      cta: "Sorulara başla",
      module: "kesif",
    };
  if (!business)
    return {
      title: "İş fikrini seç",
      why: "Profiline göre fikirler hazırlayalım; maliyet, risk ve ilk adımlarıyla karşılaştırıp birini seç.",
      href: "/panel/kesif",
      cta: "Fikirleri gör",
      module: "kesif",
    };
  const order: { type: ModuleId; title: string; why: string }[] = [
    { type: "pazar", title: "Pazarını tanı", why: "Rakipleri, hedef kitleni ve fiyat aralığını görmeden plan yapmak tahmine dayanır." },
    { type: "plan", title: "İş planını yaz", why: "Pazar araştırman hazır. Şimdi gelir modeli, maliyetler ve ilk 90 gün netleşsin." },
    { type: "marka", title: "Markanı oluştur", why: "Plan hazır. İsim, ses tonu ve görsel kimlik, bundan sonraki tüm metinlerin temeli olacak." },
    { type: "web", title: "Web sitesi metinlerini hazırla", why: "Marka sesin belli. Landing page, SEO ve sosyal medya profillerini aynı sesle yazalım." },
    { type: "pazarlama", title: "Pazarlama planını çıkar", why: "Dijital varlığın hazır. İlk iki haftanın içeriklerini ve kanallarını planlayalım." },
    { type: "satis", title: "Satış kitini hazırla", why: "İlk müşterilere ulaşmak için mesajlar, teklif şablonu ve itiraz yanıtları." },
  ];
  for (const step of order) {
    if (!docs.has(step.type))
      return { title: step.title, why: step.why, href: moduleHref(step.type), cta: "Başla", module: step.type };
  }
  if (txCount === 0)
    return {
      title: "İlk gelir veya giderini kaydet",
      why: "Kârlılığı ve gidişatı gerçek rakamlarla izlemek için ilk kaydını gir. Veri olmadan grafik göstermiyoruz.",
      href: "/panel/yonetim",
      cta: "Kayıt ekle",
      module: "yonetim",
    };
  if (goalCount === 0)
    return {
      title: "Bir hedef belirle",
      why: "Önümüzdeki 90 gün için ölçülebilir bir hedef koy; ilerlemeyi birlikte takip edelim.",
      href: "/panel/yonetim#hedefler",
      cta: "Hedef ekle",
      module: "yonetim",
    };
  return {
    title: "İş ortağınla haftalık değerlendirme yap",
    why: "Bu hafta ne işe yaradı, ne yaramadı? Rakamlarına bakıp sıradaki önceliği birlikte belirleyelim.",
    href: "/panel/ortak",
    cta: "Konuşmaya başla",
  };
}
