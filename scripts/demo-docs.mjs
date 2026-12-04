#!/usr/bin/env node
/**
 * LOCAL PREVIEW ONLY — never run against production data.
 *
 * Adds hand-written example module documents (market research, plan, brand,
 * web, marketing, sales) to an account's active business, so the module
 * screens can be reviewed without an AI key. Every document is titled
 * "ÖRNEK" and carries a note saying it is not AI output.
 *
 *   node scripts/demo-docs.mjs <email>
 */
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const email = process.argv[2];
if (!email || process.env.NODE_ENV === "production") {
  console.error("Kullanım: node scripts/demo-docs.mjs <email>  (yalnızca yerel)");
  process.exit(1);
}
const db = new DatabaseSync(process.env.FABRO_DB_PATH ?? path.join(process.cwd(), ".data", "fabro.db"));
const user = db.prepare("SELECT id, active_business_id FROM users WHERE email = ?").get(email.toLowerCase());
const biz = user && (db.prepare("SELECT id, name FROM businesses WHERE id = ?").get(user.active_business_id) ?? db.prepare("SELECT id, name FROM businesses WHERE user_id = ?").get(user.id));
if (!biz) {
  console.error("Bu hesapta işletme yok. Önce /panel/kesif üzerinden bir fikir seç.");
  process.exit(1);
}

const T = "tahmin", V = "varsayim";
const docs = {
  pazar: {
    overview: "Küçük işletmelerin dijital araçlara geçişi hızlanıyor; ancak kurulum ve alışkanlık kazanma desteği hâlâ eksik.",
    marketSize: { statement: "Türkiye'de 5–50 çalışanlı yaklaşık 200 bin işletme dijital iş takibi için potansiyel müşteri", basis: T },
    trends: [
      { trend: "Ekip içi iş takibinde tablolardan ortak çalışma araçlarına geçiş", basis: T },
      { trend: "Hazır şablon ve kurulum hizmetine artan ilgi", basis: T },
      { trend: "Uzaktan eğitim oturumlarının kabul görmesi", basis: V },
    ],
    competitors: [
      { name: "Tipik rakip: Serbest Notion danışmanları", kind: "dogrudan", positioning: "Kişiye özel kurulum", priceRange: "₺5.000–15.000", strengths: "Esneklik", weaknesses: "Sektör şablonu yok", basis: T },
      { name: "Tipik rakip: Proje yönetimi yazılımları", kind: "dolayli", positioning: "Hazır yazılım", priceRange: "Aylık abonelik", strengths: "Hazır özellikler", weaknesses: "Kurulum desteği zayıf", basis: T },
    ],
    audience: { primary: "Süreçlerini dijitalleştirmek isteyen 5–20 kişilik ajans ve butik markalar", segments: ["Ajanslar", "Butik e-ticaret", "Danışmanlık ofisleri"] },
    personas: [
      { name: "Selin", age: "32", occupation: "Ajans kurucusu", goals: "Projeleri tek yerden izlemek", pains: "Dağınık tablolar", channels: "LinkedIn, Instagram", quote: "Her hafta aynı tabloyu yeniden kuruyoruz." },
      { name: "Kerem", age: "41", occupation: "E-ticaret işletmecisi", goals: "Sipariş ve stok takibini sadeleştirmek", pains: "Ekip araçları kullanmıyor", channels: "YouTube, forumlar", quote: "Araç değil, alışkanlık lazım." },
    ],
    swot: { strengths: ["Öğretme becerisi", "Düşük maliyet"], weaknesses: ["Referans yok"], opportunities: ["Sektöre özel şablonlar"], threats: ["Ücretsiz içerik bolluğu"] },
    positioning: { statement: "Küçük ekiplere hazır kurulum ve alışkanlık eğitimi birlikte.", differentiators: ["Sektör şablonları", "30 günlük takip"] },
    pricing: { range: "₺4.000–9.000 kurulum", rationale: "Rakip danışman fiyatlarının altında, yazılım aboneliğinin üstünde.", models: ["Kurulum paketi", "Aylık destek"], basis: T },
    opportunities: ["Ajans dernekleriyle iş birliği"],
    risks: ["Müşterinin aracı bırakması"],
    validationSteps: ["5 işletmeyle görüşme yap", "Ücretsiz pilot kurulum öner"],
  },
  plan: {
    executiveSummary: "Küçük işletmelere Notion tabanlı iş takibi kurulumu ve eğitimi sunan, düşük maliyetle başlayan bir danışmanlık işi.",
    businessModel: "Tek seferlik kurulum + isteğe bağlı aylık destek.",
    valueProposition: "Bir haftada kurulan ve ekibin gerçekten kullandığı iş takip sistemi.",
    targetMarket: "Türkiye'deki 5–20 kişilik ajans ve butik markalar.",
    customerProfile: "Süreçleri dağınık, dijitalleşmeye istekli kurucular.",
    revenueStreams: [{ name: "Kurulum paketi", pricing: "₺6.000", note: "Tek seferlik" }, { name: "Aylık destek", pricing: "₺1.500/ay", note: "İsteğe bağlı" }],
    startupCosts: [{ item: "Web sitesi", amount: "₺1.500", basis: T }, { item: "Araç abonelikleri", amount: "₺1.000", basis: T }],
    monthlyCosts: [{ item: "Abonelikler", amount: "₺700", basis: T }, { item: "Reklam testi", amount: "₺1.500", basis: V }],
    breakEven: { statement: "Ayda 1 kurulum paketiyle sabit giderler karşılanır.", basis: V },
    marketingStrategy: "LinkedIn içerikleri ve örnek şablon paylaşımı.",
    salesStrategy: "Ücretsiz 20 dakikalık analiz görüşmesi ve ardından teklif.",
    legalSetup: ["Şahıs şirketi kuruluşu", "E-arşiv fatura", "Mali müşavirle görüşme"],
    launchPhases: [{ phase: "Hazırlık", timeframe: "0–30 gün", goals: ["Şablonları hazırla", "Web sayfası"] }, { phase: "İlk müşteriler", timeframe: "30–60 gün", goals: ["3 pilot kurulum"] }, { phase: "Büyüme", timeframe: "60–90 gün", goals: ["Aylık destek paketini sat"] }],
    growthGoals: [{ horizon: "3 ay", goal: "5 müşteri", metric: "Kurulum sayısı" }, { horizon: "12 ay", goal: "Aylık ₺30.000 gelir", metric: "Gelir" }],
    risks: [{ risk: "Düşük talep", likelihood: "orta", mitigation: "Pilotlarla doğrula" }],
    assumptions: ["Ayda 2 görüşmenin 1'i satışa döner"],
  },
  marka: {
    nameIdeas: [{ name: "Düzen Atölyesi", rationale: "Sade ve akılda kalıcı" }, { name: "Nova Ofis", rationale: "Yenilik vurgusu" }],
    recommendedName: "Düzen Atölyesi",
    taglines: ["Ekibin için düzen, bir haftada.", "Dağınıklığa son, işe odak."],
    personality: { traits: ["Sade", "Güvenilir", "Öğretici"], voice: "Sıcak, net ve jargonsuz.", doSay: ["Birlikte kuralım", "Adım adım"], dontSay: ["Devrim yaratacak", "Garanti"] },
    story: "Düzen Atölyesi, küçük ekiplerin dağınık tablolarla geçen saatlerini geri kazanmak için kuruldu. Karmaşık yazılımlar yerine ekibin gerçekten kullanacağı sade sistemler kurar ve kullanmayı öğretir.",
    palette: [{ name: "Gece Moru", hex: "#4A2C72", usage: "Ana renk" }, { name: "Lavanta", hex: "#C9B4EA", usage: "Vurgu" }, { name: "Fildişi", hex: "#F4EEEA", usage: "Arka plan" }, { name: "Antrasit", hex: "#2B2729", usage: "Metin" }],
    typography: { heading: "Newsreader", body: "Instrument Sans", rationale: "Güven veren serif ile okunaklı sans dengesi." },
    logoConcepts: [{ title: "Yıldız işareti", description: "Düzeni simgeleyen dört köşeli yıldız." }, { title: "Yazı logosu", description: "Serif harflerle sade isim." }, { title: "Artı simgesi", description: "Birleştirmeyi anlatan yuvarlak artı." }, { title: "Monogram", description: "Baş harften güçlü monogram." }],
    guidelines: ["Logo çevresinde boşluk bırak", "Mor yalnızca vurguda"],
    checks: ["TÜRKPATENT'te isim sorgula", "Alan adı ve sosyal kullanıcı adlarını kontrol et"],
  },
  web: {
    sitemap: [{ page: "Ana sayfa", purpose: "Değeri anlatmak", sections: ["Giriş", "Paketler", "SSS"] }],
    hero: { headline: "Daha düzenli bir ekip, bir haftada.", subheadline: "Notion kurulumu ve ekip eğitimi tek pakette.", cta: "Ücretsiz analiz al" },
    landingSections: [{ title: "Nasıl çalışır?", body: "Görüşme, kurulum ve iki eğitim oturumu." }, { title: "Kimler için?", body: "5–20 kişilik ajans ve markalar." }],
    offerings: [{ name: "Kurulum paketi", description: "Sektörüne özel çalışma alanı ve eğitim.", priceHint: "₺6.000'den" }],
    about: "Düzen Atölyesi, küçük ekiplere sade iş takip sistemleri kurar.",
    seo: [{ page: "Ana sayfa", title: "Notion Kurulumu | Düzen Atölyesi", metaDescription: "Küçük ekipler için Notion kurulumu ve eğitimi.", keywords: ["notion kurulumu", "iş takibi"] }],
    blogIdeas: [{ title: "Ajanslar için 5 Notion şablonu", angle: "Pratik rehber", keyword: "notion şablon" }],
    socialBios: [{ platform: "Instagram", bio: "Küçük ekiplere düzen kuruyoruz." }],
    legalPages: ["KVKK aydınlatma metni", "Çerez politikası"],
  },
  pazarlama: {
    summary: "LinkedIn ve Instagram'da öğretici içerikle güven kur, pilot kurulumlarla referans topla.",
    channels: [{ channel: "LinkedIn", why: "Karar vericiler burada", effort: "orta", budget: "₺0" }, { channel: "Instagram", why: "Görsel şablon paylaşımı", effort: "dusuk", budget: "₺1.000 test" }],
    pillars: [{ pillar: "Öğret", description: "Kısa ipuçları" }],
    calendar: [
      { day: "24 Kas · Pazartesi", channel: "Instagram", format: "Karusel", topic: "Instagram'da marka hikâyesi paylaş", caption: "Düzen Atölyesi nasıl doğdu?" },
      { day: "26 Kas · Çarşamba", channel: "Blog", format: "Yazı", topic: "Yeni blog yazısı yayınla", caption: "Ajanslar için 5 Notion şablonu" },
      { day: "28 Kas · Cuma", channel: "E-posta", format: "Bülten", topic: "E-posta kampanyası gönder", caption: "Ücretsiz analiz daveti (İYS onaylı liste)" },
    ],
    adIdeas: [{ platform: "Instagram", concept: "Önce/sonra", copy: "Dağınık tablodan düzenli panoya.", audience: "Ajans sahipleri" }],
    campaign: { name: "Ücretsiz analiz haftası", goal: "10 görüşme", duration: "2 hafta", steps: ["Duyuru", "Hatırlatma"], kpis: ["Görüşme sayısı"] },
    emails: [{ purpose: "Davet", subject: "Ekibin için 20 dakikalık analiz", body: "Merhaba, kısa bir görüşmeyle ekibinin iş akışını birlikte inceleyelim." }],
    acquisition: ["Pilot kurulum karşılığı referans"],
    compliance: ["E-postalar yalnızca İYS onaylı alıcılara", "İş birliği içeriklerinde reklam etiketi"],
  },
  satis: {
    idealCustomers: [{ profile: "25-40 yaş", where: "LinkedIn", signal: "Ekip büyütüyor" }, { profile: "Dijital çalışanlar", where: "Topluluklar", signal: "Araç arıyor" }, { profile: "Teknoloji meraklıları", where: "Etkinlikler", signal: "Yeni yazılım deniyor" }],
    prospecting: [{ tactic: "Kişisel LinkedIn mesajı", steps: ["10 ajans seç", "Paylaşımına yorum yap", "Kısa mesaj gönder"] }],
    outreach: [{ channel: "LinkedIn", context: "İlk temas", message: "Merhaba Selin, ekibinizin proje takibini nasıl yaptığınızı merak ettim. 20 dakikalık ücretsiz bir analiz ister misiniz?" }],
    proposal: "[Müşteri adı] için kurulum teklifi\nKapsam: ...\nFiyat: ₺6.000",
    packages: [{ name: "Başlangıç", price: "₺4.000", includes: ["Kurulum"] }, { name: "Standart", price: "₺6.000", includes: ["Kurulum", "2 eğitim"] }],
    pricingRationale: "Danışman fiyatlarının altında, değer odaklı.",
    objections: [{ objection: "Pahalı", response: "Haftada kazanılan saatleri birlikte hesaplayalım." }],
    followUps: [{ timing: "3 gün sonra", message: "Kısa bir hatırlatma: analiz teklifimiz geçerli." }],
    callPrep: { agenda: ["Mevcut süreç", "İhtiyaçlar"], questions: ["Bugün işleri nerede takip ediyorsunuz?"] },
    ethics: ["Sahte aciliyet yok", "İzinsiz toplu mesaj yok"],
  },
};

const titles = { pazar: "Pazar Araştırması", plan: "İş Planı", marka: "Marka Rehberi", web: "Web Sitesi Metinleri", pazarlama: "Pazarlama Planı", satis: "Satış Kiti" };
const now = new Date().toISOString();
for (const [type, content] of Object.entries(docs)) {
  db.prepare("DELETE FROM documents WHERE business_id = ? AND type = ?").run(biz.id, type);
  db.prepare(
    "INSERT INTO documents (id, business_id, type, title, version, summary, blocks, content, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?)",
  ).run(
    crypto.randomUUID(),
    biz.id,
    type,
    `${biz.name} · ${titles[type]} (ÖRNEK)`,
    "Örnek veri — yapay zekâ çıktısı değildir.",
    JSON.stringify([{ kind: "note", tone: "warning", text: "ÖRNEK VERİ: Bu belge ekranları önizlemek için elle yazıldı; yapay zekâ çıktısı değildir." }]),
    JSON.stringify(content),
    now,
    now,
  );
}
console.log(`Örnek modül belgeleri eklendi → ${biz.name}`);
