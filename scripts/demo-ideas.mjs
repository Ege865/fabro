#!/usr/bin/env node
/**
 * LOCAL PREVIEW ONLY — never run against production data.
 *
 * Inserts a hand-written example idea set for an existing account so the
 * panel can be explored without an AI key (idea board → pick → workspace).
 * The ideas are illustrative fixtures, not AI output.
 *
 *   node scripts/demo-ideas.mjs <email>
 *
 * Create the account first through /kayit on your local dev server.
 */
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const email = process.argv[2];
if (!email) {
  console.error("Kullanım: node scripts/demo-ideas.mjs <email>");
  process.exit(1);
}
if (process.env.NODE_ENV === "production") {
  console.error("Bu betik yalnızca yerel geliştirme içindir.");
  process.exit(1);
}

const db = new DatabaseSync(process.env.FABRO_DB_PATH ?? path.join(process.cwd(), ".data", "fabro.db"));
const user = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
if (!user) {
  console.error("Bu e-posta ile kullanıcı yok. Önce /kayit üzerinden hesap aç.");
  process.exit(1);
}

const now = new Date().toISOString();
const profile = {
  budget: "₺5.000 – 25.000",
  interests: ["Teknoloji", "Eğitim"],
  interestsNote: "",
  skills: ["Yazı ve içerik", "Öğretmek"],
  skillsNote: "",
  experience: "Hiç iş kurmadım",
  dailyHours: 2,
  goal: "Ek gelir",
  risk: "orta",
  preferredModels: ["Online danışmanlık", "Dijital ürün"],
  city: "",
};

const ideas = [
  {
    title: "Küçük İşletmeler için Notion Kurulumu",
    oneLiner: "Esnaf ve küçük ekiplerin iş takibini Notion'da kurup kullanmayı öğreten paket hizmet.",
    model: "Online danışmanlık",
    category: "digital",
    description:
      "Küçük işletmelerin müşteri, sipariş ve görev takibini tek bir Notion çalışma alanında kurarsın. Hazır şablonu işletmeye göre uyarlar, ekibe iki oturumluk online eğitim verirsin. İlk müşterilerden sonra şablonları ayrıca dijital ürün olarak satabilirsin.",
    whyYou: "Öğretmeyi ve yazmayı seviyorsun, teknolojiye ilgin var; günde iki saat bu hizmetin teslimi için yeterli.",
    targetCustomers: "5–20 kişilik ajanslar, butik e-ticaret markaları ve danışmanlık ofisleri",
    startupCost: { min: 3000, max: 8000, basis: "tahmin", note: "Alan adı, basit web sayfası, Notion Plus deneme ve tanıtım içeriği" },
    revenueModel: "Kurulum paketi (tek seferlik) + isteğe bağlı aylık destek",
    expenseItems: [
      { item: "Notion ve araç abonelikleri", monthly: "₺500 – 900", basis: "tahmin" },
      { item: "Web sitesi ve alan adı", monthly: "₺150 – 300", basis: "tahmin" },
      { item: "Tanıtım ve reklam testi", monthly: "₺1.000 – 2.500", basis: "varsayim" },
    ],
    requiredSkills: ["Notion'u ileri düzeyde kullanmak", "Süreçleri sade anlatmak", "Online toplantı yönetimi"],
    competition: "orta",
    difficulty: "dusuk",
    risk: "dusuk",
    timeToFirstRevenue: "3–6 hafta",
    risks: ["Müşterinin aracı kullanmayı bırakması", "Fiyatın düşük algılanması", "Teslim süresinin uzaması"],
    firstSteps: [
      "Kendi işin için örnek bir Notion çalışma alanı kur",
      "Üç farklı sektör için şablon taslağı hazırla",
      "Çevrendeki 5 küçük işletmeyle 20 dakikalık görüşme yap",
      "Tek sayfalık hizmet açıklaması ve fiyat taslağı yaz",
    ],
    assumptions: ["Küçük işletmeler bu kurulum için ödeme yapmaya istekli", "İki saatlik günlük çalışma teslim için yeterli"],
  },
  {
    title: "Yeni Başlayanlar için Yapay Zekâ Atölyesi",
    oneLiner: "Ofis çalışanlarına günlük işlerinde yapay zekâyı güvenle kullanmayı öğreten online atölyeler.",
    model: "Dijital ürün",
    category: "digital",
    description:
      "Kayıtlı mini ders serisi ve ayda iki canlı atölye. Katılımcılar e-posta, rapor ve sunum gibi gündelik işler için hazır komut şablonları alır.",
    whyYou: "Eğitim ve teknoloji ilgin bu konuyu anlatmana uygun; içerik üretebilmen ders hazırlığını hızlandırır.",
    targetCustomers: "Teknik olmayan beyaz yaka çalışanlar ve küçük şirketlerin ekipleri",
    startupCost: { min: 5000, max: 15000, basis: "tahmin", note: "Mikrofon, ders platformu aboneliği ve ilk tanıtım" },
    revenueModel: "Kurs satışı + kurumsal atölye ücreti",
    expenseItems: [
      { item: "Ders platformu", monthly: "₺800 – 1.500", basis: "tahmin" },
      { item: "Reklam testi", monthly: "₺2.000 – 4.000", basis: "varsayim" },
    ],
    requiredSkills: ["Ders tasarımı", "Kamera önünde anlatım", "Güncel araçları takip etmek"],
    competition: "yuksek",
    difficulty: "orta",
    risk: "orta",
    timeToFirstRevenue: "6–10 hafta",
    risks: ["Hızla eskiyen içerik", "Ücretsiz içerikle rekabet"],
    firstSteps: ["Ücretsiz bir 30 dakikalık deneme atölyesi planla", "Bekleme listesi sayfası aç", "İlk modülün akışını yaz"],
    assumptions: ["Katılımcılar Türkçe ve uygulamalı içerik için ödeme yapar"],
  },
  {
    title: "Kurumsal Bülten Yazarlığı",
    oneLiner: "Küçük şirketlerin aylık müşteri bültenlerini yazan ve gönderen freelance hizmet.",
    model: "Freelance hizmet",
    category: "digital",
    description:
      "Müşterinin ürün haberlerini, ipuçlarını ve kampanyalarını aylık bir e-posta bültenine dönüştürürsün. İçerik takvimi ve performans raporu da pakete dahildir.",
    whyYou: "Yazı becerin bu işin merkezinde; düşük başlangıç maliyetiyle hemen deneyebilirsin.",
    targetCustomers: "Müşteri listesi olan ama düzenli iletişim kuramayan KOBİ'ler",
    startupCost: { min: 1000, max: 4000, basis: "tahmin", note: "Portföy sayfası ve e-posta aracı denemesi" },
    revenueModel: "Aylık sabit ücret",
    expenseItems: [{ item: "E-posta pazarlama aracı", monthly: "₺0 – 600", basis: "tahmin" }],
    requiredSkills: ["İkna edici yazı", "Takvim yönetimi"],
    competition: "orta",
    difficulty: "dusuk",
    risk: "dusuk",
    timeToFirstRevenue: "2–5 hafta",
    risks: ["Müşteri kaybında gelirin hızla düşmesi"],
    firstSteps: ["İki örnek bülten yaz", "10 KOBİ'nin mevcut iletişimini incele", "Kişisel ulaşma mesajı hazırla"],
    assumptions: ["Müşterilerin İYS onaylı alıcı listesi var"],
  },
];

const meta = {
  profileSummary:
    "Günde yaklaşık iki saat ayırabiliyor, ₺5.000–25.000 arası bütçeyle ek gelir hedefliyorsun. Öğretme ve yazma becerin, teknoloji ve eğitime ilginle birleşince bilgi temelli dijital hizmetler öne çıkıyor.",
  caveats: "ÖRNEK VERİ: Bu fikirler yerel önizleme için elle yazıldı. Rakamlar tahmin ve varsayımdır.",
  model: "demo-fixture",
};

db.prepare(
  `INSERT INTO profiles (user_id, data, updated_at) VALUES (?, ?, ?)
   ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`,
).run(user.id, JSON.stringify(profile), now);
db.prepare("INSERT INTO idea_sets (id, user_id, ideas, meta, created_at) VALUES (?, ?, ?, ?, ?)").run(
  crypto.randomUUID(),
  user.id,
  JSON.stringify(ideas),
  JSON.stringify(meta),
  now,
);
console.log(`Örnek fikir seti eklendi → ${email}. /panel/kesif sayfasını yenile.`);
