/**
 * Company setup steps in Türkiye. Curated, general information with links to
 * official services. Rules change and depend on the activity, so every step
 * tells the user to confirm with a certified accountant (mali müşavir).
 */
export interface SetupStep {
  key: string;
  title: string;
  detail: string;
  link?: { label: string; href: string };
  when?: "ecommerce" | "physical" | "company" | "messaging";
}

export const setupGroups: { title: string; steps: SetupStep[] }[] = [
  {
    title: "Karar ver",
    steps: [
      {
        key: "sirket-turu",
        title: "Şirket türünü seç",
        detail:
          "Tek başına ve düşük maliyetle başlıyorsan çoğu kişi şahıs şirketiyle başlar; kuruluşu kolaydır ama borçlardan kişisel olarak sorumlu olursun. Ortaklı yapı ya da sınırlı sorumluluk istiyorsan limited veya anonim şirket düşünülür; sermaye ve kuruluş masrafı daha yüksektir.",
      },
      {
        key: "mali-musavir",
        title: "Bir mali müşavirle anlaş",
        detail: "Defter tutma, beyannameler ve e-belge süreçleri için pratikte gereklidir. İlk görüşmede şirket türü, vergi rejimi ve teşviklerden yararlanıp yararlanamayacağını sor.",
      },
    ],
  },
  {
    title: "Kuruluş",
    steps: [
      {
        key: "vergi-kaydi",
        title: "İşe başlama ve vergi kaydı",
        detail: "Şahıs şirketinde işe başlama bildirimi vergi dairesine yapılır; genellikle mali müşavirin bu işlemi dijital olarak yürütür. Faaliyet kodunu (NACE) doğru seçmek önemlidir.",
        link: { label: "GİB Dijital Vergi Dairesi", href: "https://dijital.gib.gov.tr" },
      },
      {
        key: "ticaret-sicili",
        title: "Limited / anonim şirket kuruluşu",
        detail: "Sermaye şirketlerinde kuruluş MERSİS üzerinden başlatılır, ana sözleşme hazırlanır ve ticaret siciline tescil edilir.",
        link: { label: "MERSİS", href: "https://mersis.ticaret.gov.tr" },
        when: "company",
      },
      {
        key: "oda-kaydi",
        title: "Oda kaydı",
        detail: "Faaliyetine göre esnaf ve sanatkârlar odası ya da ticaret odası kaydı gerekir. Mali müşavirin hangisinin geçerli olduğunu söyler.",
      },
      {
        key: "bagkur",
        title: "Bağ-Kur (SGK 4/b) durumunu kontrol et",
        detail: "Vergi kaydıyla birlikte sigortalılık genellikle otomatik başlar. Başka bir işte çalışıyorsan durumun farklı olabilir; kaydını e-Devlet'ten kontrol et.",
        link: { label: "e-Devlet", href: "https://www.turkiye.gov.tr" },
      },
      {
        key: "ruhsat",
        title: "İşyeri açma ve çalışma ruhsatı",
        detail: "Fiziksel bir işyerin varsa bağlı olduğun belediyeden ruhsat alman gerekir.",
        when: "physical",
      },
      { key: "banka", title: "İşletme banka hesabı aç", detail: "Kişisel ve işletme harcamalarını ayırmak muhasebeyi ve vergiyi kolaylaştırır." },
    ],
  },
  {
    title: "Satışa hazırlık",
    steps: [
      {
        key: "e-fatura",
        title: "e-Arşiv / e-Fatura",
        detail: "Faturalarını elektronik kesmek için e-Arşiv fatura uygulamasına geç. Belirli ciro eşiklerinde ve e-ticarette e-belge kullanımı zorunlu olabilir.",
        link: { label: "GİB e-Belge", href: "https://ebelge.gib.gov.tr" },
      },
      {
        key: "odeme",
        title: "Online ödeme altyapısı",
        detail: "Kartla ödeme almak için bir ödeme kuruluşu (ör. iyzico, PayTR) ya da bankanın sanal POS'u ile anlaşma yap. Başvuruda vergi levhası ve web siteni isterler.",
        when: "ecommerce",
      },
      {
        key: "mesafeli",
        title: "Mesafeli satış ve iade sayfaları",
        detail: "İnternetten satış yapıyorsan ön bilgilendirme formu, mesafeli satış sözleşmesi, cayma ve iade koşulları sitende yer almalı.",
        when: "ecommerce",
      },
      {
        key: "etbis",
        title: "ETBİS kaydı",
        detail: "Kendi siten üzerinden e-ticaret yapıyorsan Elektronik Ticaret Bilgi Sistemi'ne kayıt gerekir.",
        link: { label: "E-Ticaret Bilgi Platformu", href: "https://www.eticaret.gov.tr" },
        when: "ecommerce",
      },
    ],
  },
  {
    title: "Uyum ve marka",
    steps: [
      {
        key: "kvkk",
        title: "KVKK aydınlatma metni ve çerez politikası",
        detail: "Müşteri verisi topluyorsan aydınlatma metni yayınla. VERBİS kaydı yükümlülüğü çalışan sayısı ve bilanço eşiklerine bağlıdır; mali müşavirine ya da avukatına sor.",
        link: { label: "VERBİS", href: "https://verbis.kvkk.gov.tr" },
      },
      {
        key: "iys",
        title: "İYS kaydı",
        detail: "Müşterilere ticari e-posta veya SMS göndereceksen İleti Yönetim Sistemi'ne kayıt ve alıcıdan önceden onay gerekir.",
        link: { label: "İYS", href: "https://iys.org.tr" },
        when: "messaging",
      },
      {
        key: "marka-tescil",
        title: "Marka adını sorgula ve tescil et",
        detail: "Kullanmaya başlamadan önce isminin başkasına ait olmadığını kontrol et; uygun görürsen tescil başvurusu yap.",
        link: { label: "TÜRKPATENT", href: "https://www.turkpatent.gov.tr" },
      },
      { key: "alan-adi", title: "Alan adı ve sosyal medya hesapları", detail: "Marka adınla alan adını ve sosyal medya kullanıcı adlarını al, iletişim bilgilerini tutarlı tut." },
    ],
  },
];

export const allSetupSteps = setupGroups.flatMap((g) => g.steps);
