[README.md](https://github.com/user-attachments/files/36496154/README.md)
# ophel.ai 🌿

**YKS (TYT / AYT) için yapay zeka destekli çalışma koçu.**

Fotoğrafını çektiğin soruyu çözen, seninle sohbet eden, anında soru üreten, PDF'lerini kalemle çözmeni sağlayan ve ders videosu izlerken not alan bir web uygulaması. Telefona, tablete ve bilgisayara uygulama gibi kurulabilir.

🔗 **Canlı site:** <https://aceophelia.github.io/ophel-ai/>

---

## ✨ Özellikler

### 💬 Ophelia ile konuş
- Matematik, geometri, fizik, kimya ve biyoloji sorularını adım adım çözer.
- **Fotoğraftan soru çözme:** Sorunun fotoğrafını at, çözümü ve sınav taktiğini anlatsın.
- **Sadece ipucu modu:** Cevabı vermeden doğru yöne iter.
- Formüller KaTeX ile düzgün gösterilir.

### 📝 Soru pratiği
- **Anında mod:** İnternete ve yapay zekaya gerek kalmadan cihazda soru üretir. 43 farklı soru üreticisi var. Sayılar her seferinde değişir ve doğru cevap formülle hesaplandığı için hep doğrudur.
- **Yapay zeka modu:** İstediğin konuda ÖSYM tarzı yeni sorular hazırlar.
- Yanlış yaptığın sorular otomatik olarak **yanlış defterine** gider.

### 📒 Soru bankam ve çıkmış sorular
- İstediğin kadar PDF yükle (soru bankası, deneme, ÖSYM kitapçığı). Boyut sınırı yok, dosyalar sadece senin cihazında saklanır.
- ✏️ **Kalem ve silgi** ile sayfanın üzerinde çöz. Apple Pencil desteklenir; avuç içi dokunuşları yok sayılır.
- 🔍 **Yakınlaştırma:** Düğmelerle, iki parmakla ya da Ctrl + tekerlekle %300'e kadar.
- **Optik form:** Cevaplarını işaretle, netini hemen gör. Cevap anahtarı yarım olsa da çalışır.
- **"Ophelia'ya sor":** Takıldığın sayfayı çizimlerinle birlikte Ophelia'ya gönder.
- **Benzer sorular:** Herhangi bir sayfadaki sorulara benzer yeni sorular üret.
- Kaldığın sayfayı hatırlar. Yüzlerce sayfalık kitaplarda da hızlı çalışır, çünkü sadece ekrana yakın sayfalar çizilir.

### 🎬 Ders izle
- YouTube'daki ders anlatımı bir yanda, PDF'in öbür yanda. Tablette tam ekran açılır; aradaki çubukla iki tarafın boyutunu ayarlayabilirsin.
- Sen izlerken Ophelia her 5 dakikada bir önemli yerlerin **zaman damgalı notunu** alır. Zamana dokununca video o ana gider.

### 🗂️ Notlar ve plan
- Yanlış defteri, Ophelia'nın cevapları ve video notları tek yerde. Arama, düzenleme ve JSON olarak dışa/içe aktarma var.
- Kişisel çalışma planı, pomodoro sayacı, günlük seri, son 7 günün grafiği ve sınava geri sayım.
- Ders ders TYT / AYT taktikleri.

### 🌸 Mola köşesi
- **Kitaplık:** Roman ve şiir önerileri, okuma listesi ve kitaplar hakkında sohbet.
- **Keşfet:** Wikimedia Commons'tan sanat ve doğa görselleri arasında gezin, beğendiklerini panona kaydet.
- **Ophelia'nın Bahçesi:** Köyler arasında gezip görev yaptığın, kedili küçük bir 2D oyun. Pomodoro bitirdikçe oyunda ödül kazanırsın.

---

## 🛠️ Kullanılan teknolojiler

| Alan | Teknoloji |
|---|---|
| Arayüz | HTML, CSS, saf JavaScript (çatı yok) |
| Yapay zeka | Google Gemini API (ücretsiz katman) |
| Anahtar gizleme | Cloudflare Workers |
| Yayın | GitHub Pages |
| Uygulama gibi kurulum | PWA: Web App Manifest + Service Worker |
| Matematik gösterimi | KaTeX |
| PDF okuma | PDF.js |
| Cihazda veri saklama | localStorage, IndexedDB |
| Video | YouTube IFrame Player API |

---

## 📁 Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Uygulamanın kendisi (arayüz ve kodun büyük kısmı) |
| `soru-bankasi.js` | İnternetsiz soru üreten motor |
| `bahce.js` | Ophelia'nın Bahçesi oyunu |
| `config.js` | Ayarlar: Cloudflare sunucu adresi ve varsayılan model |
| `sw.js` | Service Worker: uygulamanın internetsiz açılması ve güncellenmesi |
| `manifest.webmanifest`, `icons/` | Telefona ve bilgisayara kurulum için |
| `img/` | Arka plan görselleri |
| `sunucu/worker.js` | Gemini anahtarını gizleyen Cloudflare Worker kodu |

---

## 🔒 Güvenlik: API anahtarı nasıl gizleniyor?

GitHub Pages herkese açık, statik bir site. Bu yüzden Gemini anahtarı koda yazılırsa herkes görebilir. ophel.ai bunu bir aracı sunucuyla çözüyor:

```
Tarayıcı (ophel.ai)  →  Cloudflare Worker  →  Google Gemini
                         (anahtar burada,
                          gizli değişken)
```

- Anahtar sadece Cloudflare'de **Secret** olarak duruyor. GitHub'daki hiçbir dosyada yok.
- Worker sadece `aceophelia.github.io` adresinden gelen istekleri kabul ediyor.
- Worker sadece Gemini'nin soru-cevap adreslerine izin veriyor ve çok büyük istekleri reddediyor.

---

## 🚀 Kendin kurmak istersen

1. Bu repoyu **fork**'la ve **Settings → Pages** bölümünden `main` dalını yayına al.
2. <https://aistudio.google.com/apikey> adresinden ücretsiz bir Gemini anahtarı al.
3. Cloudflare'de bir Worker oluştur ve `sunucu/worker.js` kodunu yapıştır.
4. Worker'ın **Settings → Variables and Secrets** bölümüne şunları ekle:
   - `GEMINI_KEY`: tür **Secret**, değeri Gemini anahtarın.
   - `ALLOWED_ORIGIN`: tür **Text**, değeri `https://KULLANICI-ADIN.github.io` (sonunda `/` olmadan).
5. `config.js` içindeki `proxy` değerine kendi Worker adresini yaz.

> ⚠️ Gemini anahtarını **asla** `config.js`'e ya da GitHub'daki başka bir dosyaya yazma.

`config.js`'te `proxy` boş bırakılırsa her kullanıcı Ayarlar sekmesinden kendi anahtarını girer.

Bir değişiklik yaptığında kullanıcıların yeni sürümü alması için `sw.js` içindeki `VERSION` değerini bir artır (örneğin `ophel-v24` → `ophel-v25`).

---

## 📲 Cihaza kurulum

- **iPhone / iPad:** Safari'de aç → **Paylaş** → **Ana Ekrana Ekle**.
- **Windows:** Edge ya da Chrome'da aç → uygulamadaki **Uygulama olarak yükle** düğmesi ya da adres çubuğundaki yükle simgesi.
- **Android:** Chrome → menü → **Uygulamayı yükle**.

---

## ⚖️ Notlar

- **Çıkmış sorular:** ÖSYM soruları telif hakkıyla korunduğu için uygulamanın içinde yer almıyor. Kitapçığı ÖSYM'nin sitesinden kendin indirip uygulamaya yüklüyorsun; dosya sadece senin cihazında kalıyor.
- **Gizlilik:** Ücretsiz Gemini katmanında gönderilen istekler Google tarafından ürün geliştirmek için kullanılabilir. Bu yüzden uygulamaya kişisel bilgi yazma.
- **Yapay zeka hata yapabilir:** Ophelia'nın çözümlerini her zaman kontrol et.
- **Ücretsiz kota sınırlıdır:** Google'ın belirlediği günlük ve dakikalık sınırlar dolarsa biraz beklemek gerekir.

---

## 👤 Geliştirici

**AceOphelia**: Bilgisayar programcılığı öğrencisi. ophel.ai'yi kendi YKS hazırlığım için yaptım.

Proje, Claude (Anthropic) yardımıyla geliştirildi.
