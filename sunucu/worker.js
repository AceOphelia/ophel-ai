// ophel.ai — isteğe bağlı aracı sunucu (Cloudflare Workers, ücretsiz plan yeterli)
//
// Ne işe yarar? Gemini API anahtarını gizli tutar. Kullanıcılar anahtar girmeden
// ophel.ai'yi kullanır; istekler bu sunucudan geçer, anahtarı sunucu ekler.
// Dikkat: Bu durumda herkes SENİN ücretsiz kotanı paylaşır; çok kişi
// kullanırsa kota daha çabuk dolar.
//
// Kurulum (README.md'de adım adım anlatılıyor):
//   1. Cloudflare'de Workers & Pages → Create → Worker oluştur, bu kodu yapıştır.
//   2. Settings → Variables and Secrets:
//        GEMINI_KEY      (Secret)  → Gemini API anahtarın
//        ALLOWED_ORIGIN  (Text)    → https://KULLANICIADIN.github.io
//   3. Worker adresini config.js içindeki proxy alanına yaz.

const ALLOWED_PATH = /^\/v1beta\/models\/[A-Za-z0-9._-]+:(generateContent|streamGenerateContent)$/;
const MAX_BODY = 6 * 1024 * 1024; // fotoğraflı sorular için yeterli

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = env.ALLOWED_ORIGIN || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    };

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!allowed || origin !== allowed) return new Response('Bu kaynağa izin yok', { status: 403, headers: cors });
    if (request.method !== 'POST') return new Response('Yalnızca POST', { status: 405, headers: cors });

    const url = new URL(request.url);
    if (!ALLOWED_PATH.test(url.pathname)) return new Response('Geçersiz yol', { status: 404, headers: cors });

    const len = Number(request.headers.get('Content-Length') || 0);
    if (len > MAX_BODY) return new Response('İstek çok büyük', { status: 413, headers: cors });

    const target = 'https://generativelanguage.googleapis.com' + url.pathname + url.search;
    const upstream = await fetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY },
      body: request.body
    });

    const headers = new Headers(cors);
    headers.set('Content-Type', upstream.headers.get('Content-Type') || 'application/json');
    headers.set('Cache-Control', 'no-store');
    return new Response(upstream.body, { status: upstream.status, headers });
  }
};
