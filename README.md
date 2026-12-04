# FABRO

**Build something real.** Hiç iş kurmamış insanların fikirlerini gerçek işletmelere dönüştürmesine yardım eden, yapay zekâ destekli iş kurma platformu.

Bu depo v0.1'dir: pazarlama sitesi, kimlik doğrulama, kullanıcı paneli, sekiz modül, hafızalı AI iş ortağı ve sağlayıcıdan bağımsız AI katmanı.

## Çalıştırma

```bash
npm install
cp .env.example .env.local   # ANTHROPIC_API_KEY değerini doldur
npm run dev
```

Node.js 22.13+ gerekir (veritabanı Node'un yerleşik `node:sqlite` modülünü kullanır; ek kurulum yok).

AI anahtarı olmadan da site, kayıt, panel, belgeler, görevler ve yönetim çalışır; AI gerektiren işlemler açık bir "yapılandırılmadı" mesajı gösterir ve kredi harcamaz.

### Anahtarsız önizleme

Paneli AI olmadan gezmek için önce `/kayit` üzerinden bir hesap aç, sonra elle yazılmış örnek fikir setini ekle:

```bash
node scripts/demo-ideas.mjs <e-posta>
```

`/panel/kesif` sayfasında bir fikir seçtiğinde gerçek akış çalışır: işletme alanı, fikir kartı, ilk görevler ve hafıza kaydı oluşur.

## GitHub Pages önizlemesi

Tanıtım sitesi statik dosya olarak GitHub Pages'te yayınlanır. Güncellemek için değişiklikleri commit'leyip şunu çalıştır:

```bash
npm run deploy:pages
```

Betik son commit'i geçici bir kopyada derler ve `gh-pages` dalına gönderir; çalışma klasörüne dokunmaz. Pages sunucu çalıştırmadığı için bu yapıda giriş, kayıt, panel ve API rotaları kaldırılır; yerlerine `pages-preview/` içindeki açıklamalı önizleme sayfaları konur. Uygulamanın tamamı için Node.js çalıştıran bir sunucu gerekir.

Her push'ta otomatik yayın istersen `deploy/github-pages.workflow.yml` dosyasını `.github/workflows/pages.yml` olarak taşı ve Pages kaynağını "GitHub Actions" yap. Bunun için GitHub CLI token'ında `workflow` izni gerekir.

## Mimari

```
src/
  app/(site)/          Pazarlama sitesi: ana sayfa, nasıl çalışır, özellikler, paketler, hakkımızda, yasal
  app/(auth)/          Giriş / kayıt (server actions, KVKK onayı)
  app/panel/           Kullanıcı paneli ve modüller
  app/api/             discovery · generate/[module] · partner (akış) · documents/[id]
  server/db.ts         SQLite bağlantısı ve şema göçleri
  server/data.ts       Tüm sorgular (Postgres'e geçişte değişecek tek katman)
  server/auth.ts       scrypt şifreler, httpOnly oturum çerezi (yalnızca hash saklanır)
  server/progress.ts   Altı aşamalı yolculuk ve "sıradaki adım" — yalnızca gerçek kayıtlardan
  server/ai/
    provider.ts        Sağlayıcıdan bağımsız sözleşme (structured · research · chat)
    anthropic.ts       Anthropic uygulaması (resmi SDK, akışlı, yapılandırılmış çıktı)
    index.ts           Sağlayıcı kaydı — yeni sağlayıcı = yeni adaptör dosyası
    schemas.ts         Her modülün zod çıktı şeması
    generators.ts      Şema → belge blokları eşlemesi
    context.ts         İşletme hafızası: her AI çağrısına giden bağlam
    partner-tools.ts   İş ortağının araçları (görev, hedef, hafıza, belge, yönlendirme)
    prompts.ts         Sistem talimatları (önbelleğe uygun, sabit)
  config/              Modüller, paketler, kredi maliyetleri
  i18n/ · content/     Dil altyapısı ve sayfa metinleri (ilk dil: Türkçe)
```

### Temel kararlar

- **AI sağlayıcıdan bağımsız.** Modüller ve rotalar yalnızca `AIProvider` arayüzünü bilir. İlk uygulama Anthropic Claude (`claude-opus-5-5`, `FABRO_AI_MODEL` ile değiştirilebilir). Güvenlik reddinde sunucu tarafı yedek model varsayılan olarak açıktır (`FABRO_AI_FALLBACKS=0` ile kapatılır).
- **Yapılandırılmış çıktı.** Her modül zod şemasıyla doğrulanmış veri üretir; veri olduğu gibi saklanır (diğer modüller üzerine kurar) ve görüntüleme/düzenleme/dışa aktarma için bloklara dönüştürülür.
- **Hafıza.** Profil, seçilen fikir, belgeler, kararlar, görevler, hedefler ve finans özeti her çağrıda veritabanından yeniden derlenir. Kullanıcı aynı bilgiyi iki kez vermez.
- **Dürüstlük.** Her AI rakamı `dogrulanmis` / `tahmin` / `varsayim` etiketi taşır. "Doğrulanmış" yalnızca kaynak ya da kullanıcı verisiyle mümkündür. Yönetim panelindeki her sayı kullanıcının kendi kaydından gelir.
- **Krediler.** Her AI işlemi önce kredi düşer; başarısız olursa iade edilir. Maliyetler `src/config/plans.ts` içinde.
- **Sürümleme.** Yeniden üretilen veya elle düzenlenen her belgenin önceki sürümü `document_versions` tablosunda saklanır.

## İşletmeyi gerçekten çalıştıran araçlar

- **Satış hattı** (`/panel/satis`): müşteri adayları Keşfet → İletişim → Teklif → Satış aşamalarında ilerler. “Kazanıldı” denen satış, müşteri adıyla gelir kaydı olarak Finans'a eklenir.
- **Yayınlanan web sayfası** (`/s/<adres>`): Web Stüdyosu metinleri ve marka renkleriyle tek sayfalık site. KVKK onaylı iletişim formu adayı satış hattına düşürür ve (SMTP varsa) e-posta bildirimi gönderir.
- **Şirket kuruluşu** (`/panel/kurulus`): Türkiye'de resmî adımlar (şirket türü, vergi kaydı, Bağ-Kur, e-Arşiv, ETBİS, İYS, KVKK, marka tescili), resmî bağlantılarla ve görev olarak eklenebilir.
- **Plandan işe**: iş planının 90 günlük yol haritası ve pazarlama takvimi tek tıkla tarihli görevlere dönüşür.
- **Hesap**: şifremi unuttum / şifre değiştir, verilerimi indir (JSON), hesabımı sil.

## Henüz yapılmadı

- **Ödeme.** Paketler ve krediler veri modelinde var; geliştirme modunda `/panel/abonelik` üzerinden ödeme alınmadan etkinleştirilebilir. Stripe Türkiye'deki şirketleri doğrudan desteklemediği için iyzico veya PayTR önerilir; ödeme onayı (webhook) `setUserPlan` çağırmalı.
- **Canlı veritabanı.** SQLite yerel geliştirme içindir; sunucusuz ortamda kalıcı değildir. Postgres'e geçiş `server/db.ts` + `server/data.ts` ile sınırlıdır.
- **Görsel üretimi** (logo konseptleri şimdilik tarif olarak), **kendi alan adıyla site yayını**, **İngilizce arayüz**, e-posta doğrulama.
- **E-posta gönderimi** SMTP bilgisi girilene kadar yalnızca sunucu kaydına yazılır.
- **Yasal metinler** taslaktır; yayından önce hukuk danışmanıyla tamamlanmalı.
