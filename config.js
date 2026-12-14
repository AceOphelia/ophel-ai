// ophel.ai ayarları
//
// proxy: Boş bırakırsan her kullanıcı kendi ücretsiz Gemini anahtarını
//        Ayarlar sekmesinden girer (önerilen, sunucu gerekmez).
//        "sunucu/worker.js" dosyasını Cloudflare'e kurduysan onun adresini
//        buraya yaz; o zaman kimsenin anahtar girmesine gerek kalmaz.
//        Örnek: proxy: 'https://ophel-ai.kullaniciadin.workers.dev'
//
// model: Varsayılan Gemini modeli. Kullanıcı Ayarlar'dan değiştirebilir.
//
// UYARI: Gemini API anahtarını ASLA bu dosyaya yazma. Bu dosya herkese
// açık yayınlanır ve anahtarın çalınır.
window.OPHEL_CONFIG = {
    proxy: 'https://ophel-ai.furkanozturan500.workers.dev',
  model: 'gemini-flash-latest'
};
