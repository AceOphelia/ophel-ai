// ophel.ai — Ophelia'nın Bahçesi (2D köy oyunu)
// Dört bölge: çiftlik, köy, orman, göl. Köylüler, görevler, kedi Pamuk, çiftçilik.
// Kayıt bu cihazda (localStorage: oph-bahce). Dışarıdan: OphelBahce.baslat(el), OphelBahce.odul(altin, neden).
(function () {
  const T = 16; let VW = 16, VH = 12;                     // kare boyu, görünen alan (kare)
  const KEY = 'oph-bahce';

  // ---------------- veriler ----------------
  const CICEK = {
    papatya: { ad: 'Papatya', gun: 3, fiyat: 10, satis: 25, renk: '#ffffff', orta: '#f2c94c' },
    lale: { ad: 'Lale', gun: 4, fiyat: 20, satis: 45, renk: '#e8505b', orta: '#b8323d' },
    gelincik: { ad: 'Gelincik', gun: 5, fiyat: 30, satis: 70, renk: '#ff3b2f', orta: '#2b1a1a' },
    menekse: { ad: 'Menekşe', gun: 6, fiyat: 40, satis: 100, renk: '#8f6cff', orta: '#f2c94c' },
    aycicegi: { ad: 'Ay çiçeği', gun: 8, fiyat: 60, satis: 170, renk: '#ffcf33', orta: '#6b3e1e' }
  };
  const ESYA = { mantar: { ad: 'Mantar', satis: 15 }, bogurtlen: { ad: 'Böğürtlen', satis: 8, ye: 12 } };
  const ad = t => (CICEK[t] || ESYA[t] || {}).ad || t;
  const ALET = [['capa', 'Çapa'], ['su', 'Sulama kabı'], ['tohum', 'Tohum'], ['el', 'El']];

  // Harita karakterleri: . çim  # çit  T ağaç  W su  P yol  H ev duvarı  D kapı  C sandık  F çiçek süsü
  // B köprü  R kaya  M mantar  Y böğürtlen  K kuyu  L pazar tezgâhı  N tabela  O çalı
  const HARITA = {
    ciftlik: { ad: 'Çiftliğin', zemin: '#62a34c', satir: [
      '########################',
      '#HHHH....T.........T...#',
      '#HHHH..................#',
      '#HHDH..C............T..#',
      '#..P...................#',
      '#..P...................#',
      '#..PPPPPPPPPPPPPPPPPPPPP',
      '#.....................PP',
      '#......................#',
      '#.................WWW..#',
      '#.T...............WWW..#',
      '#.................WWW..#',
      '#..........PP..........#',
      '#..........PP..........#',
      '#T.........PP.........T#',
      '###########PP###########'],
      cikis: { sag: ['koy', 1, 6], alt: ['orman', 11, 1] } },
    koy: { ad: 'Köy meydanı', zemin: '#68a852', satir: [
      '##########PP############',
      '#HHHH.....PP.....HHHH..#',
      '#HHHH.....PP.....HHHH..#',
      '#HDHH.....PP.....HHDH..#',
      '#.P.......PP.......P...#',
      '#.PPPPPPPPPPPPPPPPPP...#',
      'PPP.......PP.....F.F...#',
      'P.........PP...........#',
      '#....LLL..PK..HHHH.....#',
      '#....LLL..PP..HHHH.....#',
      '#....N....PP..HDHH.....#',
      '#..F......PP...P.......#',
      '#......T..PPPPPP....T..#',
      '#.....................O#',
      '#..T..............F....#',
      '########################'],
      cikis: { sol: ['ciftlik', 22, 6], ust: ['gol', 10, 14] } },
    orman: { ad: 'Orman', zemin: '#4f8f42', satir: [
      'TTTTTTTTTTTPPTTTTTTTTTTT',
      'TT.....T...PP...T....TTT',
      'T..M.......PP.......Y..T',
      'T....TT....P......TT...T',
      'T..Y.TT....P...M.......T',
      'T.........PP...........T',
      'TT....M...P.....T..O...T',
      'T.....T...P....TTT.....T',
      'T..O......PPPPP....M...T',
      'T....Y........P........T',
      'T..T.....M....P...Y..T.T',
      'T.TTT.........P........T',
      'T..T....Y...RRP....M...T',
      'T.....M.......P..T.....T',
      'TT...........TT.....Y.TT',
      'TTTTTTTTTTTTTTTTTTTTTTTT'],
      cikis: { ust: ['ciftlik', 11, 14] } },
    gol: { ad: 'Göl kıyısı', zemin: '#6bb056', satir: [
      'TTTTTTTTTTTTTTTTTTTTTTTT',
      'T...F.....T.....F....T.T',
      'T..WWWWWWWWWWWWWWWW....T',
      'T.WWWWWWWWWWWWWWWWWWW..T',
      'T.WWWWWWWWWWWWWWWWWWWW.T',
      'T.WWWWWWWWWWWWWWWWWWWW.T',
      'T.WWWWWWWWWBBWWWWWWWWW.T',
      'T..WWWWWWWWBBWWWWWWWW..T',
      'T...WWWWWWWBBWWWWWWW...T',
      'T.F........PP.......F..T',
      'T..........PP..........T',
      'T...O......PP.....O....T',
      'T..........PP..........T',
      'T.F........PP......F...T',
      'T..........PP..........T',
      'TTTTTTTTTTPPTTTTTTTTTTTT'],
      cikis: { alt: ['koy', 10, 1] } }
  };
  for (const [k0, h] of Object.entries(HARITA)) { h.w = h.satir[0].length; h.h = h.satir.length; h.satir.forEach((r, i) => { if (r.length !== h.w) console.warn('harita', k0, 'satır', i, r.length); }); }
  const tile = (m, x, y) => { const h = HARITA[m]; if (x < 0 || y < 0 || x >= h.w || y >= h.h) return null; return h.satir[y][x]; };
  const GECILMEZ = new Set(['#', 'T', 'W', 'H', 'C', 'R', 'K', 'L', 'N', 'O']);

  // Köylüler (görünüm: saç, kıyafet)
  const NPC = {
    nine: { ad: 'Hatice Nine', yer: ['koy', 2, 4], sac: '#d8d8d8', giy: '#7a4fa3', bas: '#6b3e6b' },
    hanif: { ad: 'Kütüphaneci Hanif', yer: ['koy', 6, 10], sac: '#2b1a12', giy: '#2f5a8a', gozluk: true },
    mustafa: { ad: 'Mustafa', yer: ['koy', 12, 7], sac: '#3a2414', giy: '#d9534f', kucuk: true },
    furki: { ad: 'Balıkçı Furki', yer: ['gol', 12, 9], sac: '#5a3a22', giy: '#3c7f6b', sapka: '#c9a45c' }
  };

  // Görevler
  const GOREV = [
    { id: 'kedi', ad: 'Kayıp yavru kedi', veren: 'hanif', ipucu: 'Ormanda miyavlayan yavru kediyi bul ve onu sev.' },
    { id: 'papatya', ad: 'Ninenin papatyaları', veren: 'nine', ipucu: 'Hatice Nine\'ye 3 papatya götür. (Çiftliğinde yetiştir.)' },
    { id: 'mantar', ad: 'Ormandan mantar', veren: 'furki', ipucu: 'Balıkçı Furki\'ye ormandan 5 mantar götür.' },
    { id: 'kitap', ad: 'Bilgi en güzel tohumdur', veren: 'hanif', ipucu: 'Çalışma odasında 1 odak bloğu bitir, sonra Hanif\'le konuş.' },
    { id: 'aycicegi', ad: 'Mustafa\'nın ay çiçeği', veren: 'mustafa', ipucu: 'Mustafa\'ya 1 ay çiçeği götür. (8 günde büyür, her gün sula!)' }
  ];

  // ---------------- kayıt ----------------
  const yeni = () => ({ v: 2, gun: 1, saat: 360, altin: 60, enerji: 100, su: 20, harita: 'ciftlik', x: 6, y: 5, yon: 1,
    alet: 0, tohum: 'papatya', tarla: {}, envanter: {}, tohumlar: { papatya: 6 }, yagmur: false,
    gorev: {}, kedi: false, kediSevildi: 0, toplandi: {}, odakSay: 0, odulGecmis: [] });
  let S = null;
  try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
  if (S && S.v === 1) {                                  // eski bahçeden taşı
    const e = S, n = yeni();
    Object.assign(n, { gun: e.gun || 1, altin: e.altin || 60, envanter: e.envanter || {}, tohumlar: e.tohumlar || n.tohumlar, odulGecmis: e.odulGecmis || [] });
    for (const [k0, f] of Object.entries(e.tarla || {})) { const [x, y] = k0.split(',').map(Number); if (tile('ciftlik', x + 2, y + 2) === '.') n.tarla[(x + 2) + ',' + (y + 2)] = f; }
    S = n;
  }
  if (!S || S.v !== 2) S = yeni();
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  // ---------------- çizim ----------------
  let cv, cx, kok, hud, msgEl, dlgEl, gorevEl, envEl, magazaEl;
  let px = S.x * T, py = S.y * T, hedef = null, adimZ = 0, kare = 0, kediIz = [], kediPos = null;
  const R = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); };
  const hs = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

  function cim(X, Y, x, y, z) {
    R(X, Y, T, T, z); const s = hs(x, y);
    R(X + 2 + s % 9, Y + 3 + (s >> 3) % 8, 1, 2, '#7cc061'); R(X + 4 + (s >> 5) % 9, Y + 9 + (s >> 7) % 5, 1, 2, '#4f8a3d');
  }
  function toprak(X, Y, islak) { R(X, Y, T, T, islak ? '#4b311d' : '#7a4f2d'); R(X, Y, T, 1, islak ? '#3c2716' : '#6a4426'); R(X + 3, Y + 6, 2, 1, islak ? '#3c2716' : '#6a4426'); R(X + 10, Y + 11, 2, 1, islak ? '#3c2716' : '#6a4426'); }
  function bitki(X, Y, b) {
    const c = CICEK[b.t], o = Math.min(1, b.a / c.gun);
    if (o < .34) { R(X + 7, Y + 9, 2, 3, '#3f8f3a'); R(X + 5, Y + 9, 2, 1, '#57b04d'); R(X + 9, Y + 8, 2, 1, '#57b04d'); return; }
    const boy = o < 1 ? 6 : 8; R(X + 7, Y + 14 - boy, 2, boy, '#3f8f3a'); R(X + 4, Y + 11, 3, 2, '#57b04d'); R(X + 9, Y + 10, 3, 2, '#57b04d');
    if (o < 1) { R(X + 6, Y + 12 - boy, 4, 3, '#57b04d'); R(X + 7, Y + 11 - boy, 2, 1, c.renk); return; }
    const hy = Y + 10 - boy;
    if (b.t === 'aycicegi') { R(X + 3, hy - 2, 10, 8, c.renk); R(X + 5, hy, 6, 4, c.orta); return; }
    R(X + 5, hy - 1, 6, 6, c.renk); R(X + 4, hy + 1, 8, 2, c.renk); R(X + 7, hy + 1, 2, 2, c.orta);
    if (b.t === 'lale') { R(X + 5, hy - 2, 2, 2, c.renk); R(X + 9, hy - 2, 2, 2, c.renk); }
  }
  function karo(m, ch, X, Y, x, y) {
    const z = HARITA[m].zemin, d = (x + y) % 2 ? z : shade(z, 6);
    switch (ch) {
      case '.': return cim(X, Y, x, y, d);
      case 'P': R(X, Y, T, T, '#c9b38a'); R(X + (hs(x, y) % 10), Y + 5, 3, 2, '#b49d74'); R(X + 3, Y + 11, 2, 1, '#b49d74'); return;
      case '#': cim(X, Y, x, y, d); R(X, Y + 6, T, 2, '#a7794b'); R(X, Y + 11, T, 2, '#a7794b'); R(X + 2, Y + 3, 3, 12, '#c18f5c'); R(X + 11, Y + 3, 3, 12, '#c18f5c'); return;
      case 'T': cim(X, Y, x, y, d); R(X + 6, Y + 9, 4, 7, '#6b4426'); R(X + 1, Y - 1, 14, 11, m === 'orman' ? '#2a5e33' : '#2f6b3a'); R(X + 3, Y - 3, 10, 4, '#3c7f47'); R(X + 4, Y + 1, 3, 2, '#4d9a58'); return;
      case 'W': R(X, Y, T, T, '#3d8fb5'); R(X + 2 + ((kare >> 3) + x) % 8, Y + 5 + (y % 3) * 3, 4, 1, '#7cc4e0'); return;
      case 'B': R(X, Y, T, T, '#3d8fb5'); R(X, Y + 1, T, 14, '#9b6a3c'); for (let i = 0; i < 4; i++) R(X, Y + 2 + i * 4, T, 1, '#7a5230'); return;
      case 'F': cim(X, Y, x, y, d); [[3, 4, '#ff8fab'], [10, 7, '#fff'], [6, 11, '#ffd166']].forEach(([a, b, c]) => { R(X + a, Y + b, 3, 3, c); R(X + a + 1, Y + b + 1, 1, 1, '#f2c94c'); }); return;
      case 'C': cim(X, Y, x, y, d); R(X + 1, Y + 4, 14, 11, '#9b6a3c'); R(X + 1, Y + 4, 14, 3, '#b8834f'); R(X + 7, Y + 7, 2, 3, '#f2c94c'); return;
      case 'R': cim(X, Y, x, y, d); R(X + 2, Y + 6, 12, 9, '#8a8f96'); R(X + 4, Y + 4, 8, 4, '#a3a8ae'); return;
      case 'O': cim(X, Y, x, y, d); R(X + 1, Y + 5, 14, 10, '#3f7f3a'); R(X + 3, Y + 3, 10, 4, '#4d9a48'); return;
      case 'K': R(X, Y, T, T, '#c9b38a'); R(X + 2, Y + 5, 12, 10, '#8a8f96'); R(X + 4, Y + 7, 8, 5, '#2a4a5a'); R(X + 1, Y + 1, 14, 3, '#8c2f3a'); R(X + 2, Y + 3, 1, 3, '#6b4426'); R(X + 13, Y + 3, 1, 3, '#6b4426'); return;
      case 'L': cim(X, Y, x, y, d); R(X, Y + 7, T, 9, '#b8834f'); for (let i = 0; i < 4; i++) R(X + i * 4, Y, 4, 7, i % 2 ? '#fff' : '#d9534f'); R(X + 3, Y + 9, 3, 3, '#ffcf33'); R(X + 9, Y + 10, 3, 3, '#e8505b'); return;
      case 'N': cim(X, Y, x, y, d); R(X + 7, Y + 7, 2, 9, '#6b4426'); R(X + 1, Y + 2, 14, 7, '#c18f5c'); R(X + 3, Y + 4, 10, 1, '#6b4426'); R(X + 3, Y + 6, 7, 1, '#6b4426'); return;
      case 'M': cim(X, Y, x, y, d); if (!S.toplandi[m + ',' + x + ',' + y]) { R(X + 7, Y + 9, 2, 4, '#f3ead7'); R(X + 4, Y + 6, 8, 4, '#c0392b'); R(X + 6, Y + 7, 1, 1, '#fff'); R(X + 9, Y + 8, 1, 1, '#fff'); } return;
      case 'Y': cim(X, Y, x, y, d); R(X + 1, Y + 4, 14, 11, '#2f6b3a'); if (!S.toplandi[m + ',' + x + ',' + y]) [[4, 6], [9, 8], [6, 11], [11, 5]].forEach(([a, b]) => R(X + a, Y + b, 2, 2, '#4a2a6b')); return;
      case 'H': case 'D': return R(X, Y, T, T, d);
    }
    cim(X, Y, x, y, d);
  }
  function shade(hex, n) { const v = parseInt(hex.slice(1), 16); const r = Math.max(0, (v >> 16) - n), g = Math.max(0, ((v >> 8) & 255) - n), b = Math.max(0, (v & 255) - n); return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0'); }
  // evler: H bloklarını gruplar halinde çatı + duvar + kapı olarak çiz
  const CATI = ['#8c2f3a', '#2f5a8a', '#6b4a8a', '#a0522d'];
  function evler(m, ox, oy) {
    const h = HARITA[m], gor = new Set(); let n = 0;
    for (let y = 0; y < h.h; y++) for (let x = 0; x < h.w; x++) {
      const c = h.satir[y][x]; if ((c !== 'H' && c !== 'D') || gor.has(x + ',' + y)) continue;
      let w = 0; while ('HD'.includes(h.satir[y][x + w] || '')) w++;
      let hh = 0; while ('HD'.includes((h.satir[y + hh] || '')[x] || '')) hh++;
      for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < w; xx++) gor.add((x + xx) + ',' + (y + yy));
      const X = x * T - ox, Y = y * T - oy, cat = CATI[(n++ + (m === 'koy' ? 1 : 0)) % CATI.length];
      R(X, Y + 10, w * T, hh * T - 10, '#d9c7a3'); for (let i = 0; i <= w; i++) R(X + i * T, Y + 10, 1, hh * T - 10, '#bfa982');
      R(X - 3, Y - 2, w * T + 6, 14, cat); R(X - 3, Y + 10, w * T + 6, 3, shade(cat, 30));
      for (let i = 0; i < w * 2 + 1; i++) R(X - 2 + i * 7, Y - 2, 3, 12, shade(cat, -18));
      R(X + 6, Y + T + 2, 12, 10, '#8fd3cb'); R(X + 11, Y + T + 2, 2, 10, '#d9c7a3');
      for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < w; xx++) if (h.satir[y + yy][x + xx] === 'D') { const DX = (x + xx) * T - ox, DY = (y + yy) * T - oy; R(DX + 3, DY + 1, 10, 15, '#5b3a22'); R(DX + 11, DY + 9, 1, 1, '#f2c94c'); }
    }
  }
  function insan(X, Y, o) {
    const k = o.kucuk ? 2 : 0;
    R(X + 4, Y + 15, 8, 1, 'rgba(0,0,0,.25)');
    R(X + 4, Y + 8 + k, 8, 7 - k, o.giy); R(X + 3, Y + 12, 10, 3, o.giy);
    R(X + 5, Y + 2 + k, 6, 6, '#f0d2bd');
    R(X + 4, Y + 1 + k, 8, 3, o.sac); if (o.uzun) { R(X + 3, Y + 2 + k, 2, 9, o.sac); R(X + 11, Y + 2 + k, 2, 9, o.sac); }
    if (o.bas) R(X + 3, Y + k, 10, 3, o.bas);
    if (o.sapka) { R(X + 2, Y + 2 + k, 12, 2, o.sapka); R(X + 4, Y + k - 1, 8, 3, o.sapka); }
    R(X + 6, Y + 5 + k, 1, 1, '#2b1a1a'); R(X + 9, Y + 5 + k, 1, 1, '#2b1a1a');
    if (o.gozluk) { R(X + 5, Y + 4 + k, 3, 2, '#1a1a1a'); R(X + 8, Y + 4 + k, 3, 2, '#1a1a1a'); R(X + 6, Y + 5 + k, 1, 1, '#9cd'); R(X + 9, Y + 5 + k, 1, 1, '#9cd'); }
  }
  function kedi(X, Y, yavru) {
    const s = yavru ? 2 : 0;
    R(X + 3, Y + 15, 10, 1, 'rgba(0,0,0,.25)');
    R(X + 4, Y + 9 + s, 8 - s, 5 - s, '#f4f1ea'); R(X + 9 - s, Y + 6 + s, 5, 5, '#f4f1ea');
    R(X + 9 - s, Y + 5 + s, 1, 2, '#f4f1ea'); R(X + 12 - s, Y + 5 + s, 1, 2, '#f4f1ea');
    R(X + 10 - s, Y + 8 + s, 1, 1, '#2b1a1a'); R(X + 12 - s, Y + 8 + s, 1, 1, '#2b1a1a'); R(X + 11 - s, Y + 9 + s, 1, 1, '#ff8fab');
    R(X + 2, Y + 8 + s + (kare >> 4) % 2, 2, 4, '#e6e1d6');                   // sallanan kuyruk
    R(X + 5, Y + 10 + s, 3, 2, '#e8b04c');                                      // turuncu leke
  }
  function ophelia(X, Y) {
    const b = adimZ > 0 ? (Math.floor(kare / 6) % 2) : 0;
    R(X + 4, Y + 15, 8, 1, 'rgba(0,0,0,.25)');
    R(X + 4, Y + 8, 8, 7, '#e8e2f0'); R(X + 3, Y + 12, 10, 3, '#e8e2f0'); R(X + 4, Y + 8, 8, 2, '#c9b36a');
    R(X + 5, Y + 2, 6, 6, '#f0d2bd');
    R(X + 4, Y + 1, 8, 3, '#c4502a'); R(X + 3, Y + 2, 2, 9, '#c4502a'); R(X + 11, Y + 2, 2, 9, '#c4502a');
    if (S.yon !== 0) { R(X + 6, Y + 5, 1, 1, '#2b1a1a'); R(X + 9, Y + 5, 1, 1, '#2b1a1a'); } else R(X + 5, Y + 2, 6, 5, '#c4502a');
    R(X + 5, Y + 15 - b, 2, 1, '#6b4426'); R(X + 9, Y + 14 + b, 2, 1, '#6b4426'); R(X + 4, Y + 1, 2, 2, '#ff6b6b');
  }
  function ciz() {
    const h = HARITA[S.harita];
    const ox = Math.max(0, Math.min(h.w * T - VW * T, px + T / 2 - VW * T / 2)), oy = Math.max(0, Math.min(h.h * T - VH * T, py + T / 2 - VH * T / 2));
    const x0 = Math.floor(ox / T), y0 = Math.floor(oy / T);
    for (let y = y0; y <= y0 + VH; y++) for (let x = x0; x <= x0 + VW; x++) {
      const ch = tile(S.harita, x, y); if (ch === null) continue;
      const X = x * T - ox, Y = y * T - oy, f = S.harita === 'ciftlik' && S.tarla[x + ',' + y];
      if (f) { toprak(X, Y, f.s || S.yagmur); if (f.t) bitki(X, Y, f); } else karo(S.harita, ch, X, Y, x, y);
    }
    evler(S.harita, ox, oy);
    // varlıklar (y sırasına göre)
    const v = [];
    for (const [id, n] of Object.entries(NPC)) if (n.yer[0] === S.harita) v.push([n.yer[2] * T, () => insan(n.yer[1] * T - ox, n.yer[2] * T - oy, n)]);
    if (!S.kedi && S.gorev.kedi === 'aktif' && S.harita === 'orman') v.push([YAVRU[1] * T, () => { kedi(YAVRU[0] * T - ox, YAVRU[1] * T - oy, true); if ((kare >> 5) % 2) yazi('miyav', YAVRU[0] * T - ox - 2, YAVRU[1] * T - oy - 4); }]);
    if (S.kedi && kediPos && kediPos[0] === S.harita) v.push([kediPos[2], () => kedi(kediPos[1] - ox, kediPos[2] - oy, false)]);
    v.push([py, () => ophelia(px - ox, py - oy)]);
    v.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
    // hedef kare çerçevesi
    const [dx, dy] = YON[S.yon]; cx.strokeStyle = 'rgba(255,240,200,.75)'; cx.lineWidth = 1;
    if (!hedef) cx.strokeRect((S.x + dx) * T - ox + .5, (S.y + dy) * T - oy + .5, T - 1, T - 1);
    // ünlem: görevi hazır köylünün başında
    for (const [id, n] of Object.entries(NPC)) if (n.yer[0] === S.harita && bekleyen(id)) yazi('!', n.yer[1] * T - ox + 6, n.yer[2] * T - oy - 4, '#ffcf33');
    // yağmur, gece
    if (S.yagmur) { R(0, 0, VW * T, VH * T, 'rgba(40,60,90,.16)'); for (let i = 0; i < 45; i++) R((i * 37 + kare * 3) % (VW * T), (i * 53 + kare * 7) % (VH * T), 1, 4, 'rgba(190,215,255,.7)'); }
    const gece = S.saat >= 1080 ? Math.min(.55, (S.saat - 1080) / 240 * .55) : 0;
    if (gece) R(0, 0, VW * T, VH * T, `rgba(10,15,45,${gece})`);
  }
  function yazi(t, x, y, c = '#fff') { cx.font = 'bold 8px monospace'; cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillText(t, x + 1, y + 1); cx.fillStyle = c; cx.fillText(t, x, y); }
  const YAVRU = [17, 12];
  const YON = [[0, -1], [0, 1], [-1, 0], [1, 0]];

  // ---------------- hareket ----------------
  let tutulan = null, sonTus = 0;
  function engel(m, x, y) {
    const c = tile(m, x, y); if (c === null) return false;               // harita dışı: çıkış olabilir
    if (GECILMEZ.has(c) || (c === 'H')) return true;
    if (c === 'D') return false;
    for (const n of Object.values(NPC)) if (n.yer[0] === m && n.yer[1] === x && n.yer[2] === y) return true;
    if (!S.kedi && S.gorev.kedi === 'aktif' && m === 'orman' && x === YAVRU[0] && y === YAVRU[1]) return true;
    if ((c === 'Y') && m) return true;
    return false;
  }
  function yuru(d) {
    if (hedef || dlgAcik()) return;
    S.yon = d; const [dx, dy] = YON[d], nx = S.x + dx, ny = S.y + dy, h = HARITA[S.harita];
    if (nx < 0 || ny < 0 || nx >= h.w || ny >= h.h) {                       // bölge değiştir
      const yon = nx < 0 ? 'sol' : nx >= h.w ? 'sag' : ny < 0 ? 'ust' : 'alt', c = h.cikis[yon];
      if (!c) return;
      kediIz = []; S.harita = c[0]; S.x = c[1]; S.y = c[2]; px = S.x * T; py = S.y * T; kediPos = S.kedi ? [S.harita, px, py] : null;
      zaman(2); msg(HARITA[S.harita].ad); guncelle(); return;
    }
    if (tile(S.harita, nx, ny) === 'D') { kapi(nx, ny); return; }
    if (engel(S.harita, nx, ny)) { guncelle(); return; }
    kediIz.push([S.harita, S.x * T, S.y * T]); if (kediIz.length > 2) kediIz.shift();
    S.x = nx; S.y = ny; hedef = [nx * T, ny * T]; adimZ = 1; zaman(1);
  }
  function kapi(x, y) {
    if (S.harita === 'ciftlik') return gunBitir('Eve girip uyudun.');
    if (S.harita === 'koy' && x === 2) return konus('nine');
    if (S.harita === 'koy' && x === 19 && y === 3) return diyalog('Kapı kilitli', ['İçeriden radyo sesi geliyor. Kimse kapıyı açmadı.']);
    return diyalog('Kapı', ['Burası Mustafa\'ların evi. Mustafa dışarıda, kuyunun yanında oynuyor.']);
  }
  function zaman(dk) {
    S.saat += dk;
    if (S.saat >= 1440) { S.enerji = 50; gunBitir('Gece yarısını geçtin ve yorgunluktan uyuyakaldın. Biri seni eve taşıdı.', true); }
  }

  // ---------------- etkileşim ----------------
  function onundeki() { const [dx, dy] = YON[S.yon]; return [S.x + dx, S.y + dy]; }
  function eylem() {
    if (dlgAcik()) return ilerle();
    if (hedef) return;
    const [x, y] = onundeki(), c = tile(S.harita, x, y);
    for (const [id, n] of Object.entries(NPC)) if (n.yer[0] === S.harita && n.yer[1] === x && n.yer[2] === y) return konus(id);
    if (S.kedi && kediPos && kediPos[0] === S.harita && Math.round(kediPos[1] / T) === x && Math.round(kediPos[2] / T) === y) return kediSev();
    if (!S.kedi && S.gorev.kedi === 'aktif' && S.harita === 'orman' && x === YAVRU[0] && y === YAVRU[1]) return yavruBul();
    if (c === 'C') return sat('sandık');
    if (c === 'L') return magazaAc();
    if (c === 'N') return diyalog('Tabela', ['"Köy Kütüphanesi ve Pazar". Altına küçük harflerle yazılmış: "Bilgi paylaştıkça çoğalır."']);
    if (c === 'K') return diyalog('Kuyu', ['Kuyunun suyu buz gibi. Sulama kabını burada da doldurabilirsin.'], () => { S.su = 20; guncelle(); });
    if (c === 'W') { if (ALET[S.alet][0] === 'su') { S.su = 20; msg('Sulama kabı doldu (20).'); } else msg('Su. Sulama kabını seçip doldurabilirsin.'); return guncelle(); }
    if ((c === 'M' || c === 'Y') && !S.toplandi[S.harita + ',' + x + ',' + y]) {
      const e = c === 'M' ? 'mantar' : 'bogurtlen'; S.toplandi[S.harita + ',' + x + ',' + y] = 1; S.envanter[e] = (S.envanter[e] || 0) + 1; zaman(3);
      msg(ad(e) + ' topladın.' + (e === 'bogurtlen' ? ' (Sepetten yiyerek enerji kazanabilirsin.)' : '')); return guncelle();
    }
    if (S.harita !== 'ciftlik') { msg('Burada yapılacak bir şey yok.'); return guncelle(); }
    ciftcilik(x, y, c);
  }
  function enerjiHarca(n) { if (S.enerji < n) { msg('Çok yoruldun. Eve dön ve uyu (çiftlikteki evin kapısı).'); return false; } S.enerji -= n; return true; }
  function ciftcilik(x, y, c) {
    const key = x + ',' + y, f = S.tarla[key], alet = ALET[S.alet][0];
    if (alet === 'capa') {
      if (c !== '.' || f) { msg(f ? 'Burası zaten çapalanmış.' : 'Burası çapalanamaz.'); return guncelle(); }
      if (!enerjiHarca(2)) return guncelle(); S.tarla[key] = { s: false }; zaman(5); msg('Toprak çapalandı.');
    } else if (alet === 'su') {
      if (!f) { msg('Önce çapala, sonra sula.'); return guncelle(); }
      if (S.su <= 0) { msg('Sulama kabı boş. Gölete ya da kuyuya git.'); return guncelle(); }
      if (!enerjiHarca(1)) return guncelle(); S.su--; f.s = true; zaman(3); msg(f.t ? ad(f.t) + ' sulandı.' : 'Toprak sulandı.');
    } else if (alet === 'tohum') {
      if (!f) { msg('Tohumu çapalanmış toprağa ek.'); return guncelle(); }
      if (f.t) { msg('Burada zaten bir bitki var.'); return guncelle(); }
      if (!(S.tohumlar[S.tohum] > 0)) { msg(ad(S.tohum) + ' tohumun kalmadı. Köydeki pazardan al.'); return guncelle(); }
      if (!enerjiHarca(1)) return guncelle(); S.tohumlar[S.tohum]--; f.t = S.tohum; f.a = 0; zaman(3); msg(ad(S.tohum) + ' ekildi. Her gün sula!');
    } else {
      if (!f || !f.t) { msg('Burada toplanacak bir şey yok.'); return guncelle(); }
      if (f.a < CICEK[f.t].gun) { msg(ad(f.t) + ': ' + (CICEK[f.t].gun - f.a) + ' gün daha (sulanırsa).'); return guncelle(); }
      S.envanter[f.t] = (S.envanter[f.t] || 0) + 1; zaman(3); msg(ad(f.t) + ' toplandı!'); delete f.t; delete f.a;
    }
    guncelle();
  }
  function sat(yer) {
    let k = 0, n = 0;
    for (const [t, a] of Object.entries(S.envanter)) { if (!a) continue; const fy = (CICEK[t] || ESYA[t]).satis; k += a * fy; n += a; }
    if (!n) return diyalog(yer === 'sandık' ? 'Satış sandığı' : 'Pazar', ['Satacak bir şeyin yok. Çiçek yetiştir ya da ormandan mantar topla.']);
    const gorevlik = gorevIhtiyac();
    const sat0 = {}; for (const [t, a] of Object.entries(S.envanter)) { const kalsin = Math.min(a, gorevlik[t] || 0); sat0[t] = a - kalsin; }
    k = 0; n = 0; for (const [t, a] of Object.entries(sat0)) { k += a * (CICEK[t] || ESYA[t]).satis; n += a; S.envanter[t] -= a; }
    if (!n) return diyalog('Satış', ['Sepetindekiler görevler için ayrıldı, satılmadı.']);
    S.altin += k; diyalog(yer === 'sandık' ? 'Satış sandığı' : 'Pazar', [`${n} ürün satıldı: +${k} altın.` + (Object.keys(gorevlik).length ? ' (Görevler için gereken ürünler sepette bırakıldı.)' : '')]);
  }
  function gorevIhtiyac() {
    const g = {}; if (S.gorev.papatya === 'aktif') g.papatya = 3; if (S.gorev.mantar === 'aktif') g.mantar = 5; if (S.gorev.aycicegi === 'aktif') g.aycicegi = 1; return g;
  }
  function ye() { if (!(S.envanter.bogurtlen > 0)) return; S.envanter.bogurtlen--; S.enerji = Math.min(100, S.enerji + ESYA.bogurtlen.ye); msg('Böğürtlen yedin: +12 enerji.'); guncelle(); }
  function kediSev() {
    if (S.kediSevildi === S.gun) return diyalog('Pamuk', ['Pamuk ayaklarına sürtünüp mırlıyor. Bugün zaten çok sevildi.']);
    S.kediSevildi = S.gun; S.enerji = Math.min(100, S.enerji + 8);
    diyalog('Pamuk', ['Pamuk\'u sevdin. Mırr mırr… İçin ısındı. (+8 enerji)']);
  }
  function yavruBul() {
    S.kedi = true; kediPos = [S.harita, YAVRU[0] * T, YAVRU[1] * T];
    diyalog('Yavru kedi', ['Çalıların arasından titreyen bembeyaz bir yavru kedi çıktı.', 'Elini koklayıp mırlamaya başladı. Artık peşinden geliyor!', 'Hanif\'e haber ver; çok sevinecek.']);
  }

  // ---------------- görevler ve konuşmalar ----------------
  const durum = id => S.gorev[id] || 'yok';
  const has = (t, n) => (S.envanter[t] || 0) >= n;
  const al = (t, n) => { S.envanter[t] -= n; };
  function bekleyen(id) {
    if (id === 'hanif') return durum('kedi') === 'yok' || (durum('kedi') === 'aktif' && S.kedi) || (durum('kedi') === 'bitti' && durum('kitap') === 'yok') || (durum('kitap') === 'aktif' && S.odakSay > 0);
    if (id === 'nine') return durum('papatya') === 'yok' || (durum('papatya') === 'aktif' && has('papatya', 3));
    if (id === 'furki') return durum('mantar') === 'yok' || (durum('mantar') === 'aktif' && has('mantar', 5));
    if (id === 'mustafa') return (durum('papatya') === 'bitti' && durum('aycicegi') === 'yok') || (durum('aycicegi') === 'aktif' && has('aycicegi', 1));
    return false;
  }
  function odul(altin, tohum, n) { S.altin += altin; if (tohum) S.tohumlar[tohum] = (S.tohumlar[tohum] || 0) + n; }
  function konus(id) {
    const n = NPC[id];
    if (id === 'hanif') {
      if (durum('kedi') === 'yok') { S.gorev.kedi = 'aktif'; return diyalog(n.ad, ['Merhaba Ophelia! Kitapların arasında kaybolmuş gibiyim ama asıl kaybolan başka biri…', 'Sabahtan beri ormandan bir yavru kedi sesi geliyor. Çiftliğinin güneyinden ormana inebilirsin.', 'Onu bulursan çok sevinirim. [Yeni görev: Kayıp yavru kedi]']); }
      if (durum('kedi') === 'aktif' && !S.kedi) return diyalog(n.ad, ['Ormanın doğu tarafında, kayaların yakınında miyavlıyordu sanki. Dikkatli bak!']);
      if (durum('kedi') === 'aktif' && S.kedi) { S.gorev.kedi = 'bitti'; odul(50); return diyalog(n.ad, ['Onu buldun! Bembeyaz, pamuk gibi… Adı Pamuk olsun mu?', 'Pamuk artık senin. Ona iyi bak. Bu da benden küçük bir teşekkür. [+50 altın]']); }
      if (durum('kitap') === 'yok') { S.gorev.kitap = 'aktif'; S.odakSay = 0; return diyalog(n.ad, ['Biliyor musun, bilgi en güzel tohumdur: ektikçe çoğalır.', 'Çalışma odasında bir odak bloğu bitir, sonra gel. Sana çok güzel tohumlar vereceğim. [Yeni görev: Bilgi en güzel tohumdur]']); }
      if (durum('kitap') === 'aktif' && S.odakSay > 0) { S.gorev.kitap = 'bitti'; odul(40, 'menekse', 3); return diyalog(n.ad, ['Çalıştığını duydum, gurur duydum! Emek hiç boşa gitmez.', 'Al bakalım, üç menekşe tohumu ve biraz altın. [+40 altın, +3 menekşe tohumu]']); }
      if (durum('kitap') === 'aktif') return diyalog(n.ad, ['Çalışma odasında bir odak bloğu bitirdiğinde bana uğra. Bekliyorum!']);
      return diyalog(n.ad, [pick(['"Kendini bil" demiş Sokrates. Ben de her sabah kitaplarımı tozlarken kendimi biraz daha tanıyorum.', 'Bugün Kürk Mantolu Madonna\'yı yeniden okudum. Her okuyuşta başka bir yerinden yakalıyor insanı.', 'Yorulduysan biraz mola ver. Sonra bir sayfa daha. Sonra bir tane daha.', 'Pamuk dün kütüphanede kitapların üstünde uyuyakalmış, haberin var mı?'])]);
    }
    if (id === 'nine') {
      if (durum('papatya') === 'yok') { S.gorev.papatya = 'aktif'; return diyalog(n.ad, ['Gel kızım gel. Benim bahçem kurudu, gözüm hiç papatya görmüyor.', 'Bana üç papatya getirir misin? Papatya çayı da yaparız. [Yeni görev: Ninenin papatyaları]']); }
      if (durum('papatya') === 'aktif' && has('papatya', 3)) { al('papatya', 3); S.gorev.papatya = 'bitti'; odul(60, 'gelincik', 2); return diyalog(n.ad, ['Aaa, ne güzel kokuyorlar! Allah razı olsun kızım.', 'Al şu gelincik tohumlarını, benim gençliğimde tarlalar kıpkırmızı olurdu. [+60 altın, +2 gelincik tohumu]', 'Bu arada Mustafa seni arıyordu, kuyunun yanında.']); }
      if (durum('papatya') === 'aktif') return diyalog(n.ad, [`Papatyaları bekliyorum kızım. Sepetinde ${S.envanter.papatya || 0} tane var, üç tane lazım.`]);
      return diyalog(n.ad, [pick(['Çalış kızım, çalış. Okumak gibisi yok.', 'Yağmur yağacak galiba, dizlerim sızlıyor.', 'Pamuk\'u getir de bir sütüm var ona.'])]);
    }
    if (id === 'furki') {
      if (durum('mantar') === 'yok') { S.gorev.mantar = 'aktif'; return diyalog(n.ad, ['Selam! Ben Furki. Bugün balıklar hiç yanaşmıyor.', 'Akşama mantarlı bir yemek yapacağım ama ormana gidecek vaktim yok. Bana 5 mantar getirir misin? [Yeni görev: Ormandan mantar]']); }
      if (durum('mantar') === 'aktif' && has('mantar', 5)) { al('mantar', 5); S.gorev.mantar = 'bitti'; odul(80); return diyalog(n.ad, ['Beşi de taptaze! Akşam yemeği benden. [+80 altın]', 'Gölün kenarında otururken ders çalışmak da iyi gelir ha, aklında olsun.']); }
      if (durum('mantar') === 'aktif') return diyalog(n.ad, [`Mantarlar ormanda, kırmızı başlıklı olanlar. ${S.envanter.mantar || 0}/5 topladın. Her gün yenileri çıkar.`]);
      return diyalog(n.ad, [pick(['Sabır, balıkçının en iyi oltası. Sınav için de geçerli bence.', 'Gölün üstünde ay doğunca bir görmen lazım.', 'Pamuk balık kokusunu nereden alıyor acaba, hep peşimde dolanıyor.'])]);
    }
    if (id === 'mustafa') {
      if (durum('aycicegi') === 'yok' && durum('papatya') === 'bitti') { S.gorev.aycicegi = 'aktif'; return diyalog(n.ad, ['Abla abla! Köyde ay çiçeği yarışması var!', 'Bana bir ay çiçeği yetiştirir misin? Çok büyük olsun, güneşe baksın! [Yeni görev: Mustafa\'nın ay çiçeği]', 'Tohumu pazardan alabilirsin. Sekiz gün sürüyormuş, her gün sulaman lazım.']); }
      if (durum('aycicegi') === 'aktif' && has('aycicegi', 1)) { al('aycicegi', 1); S.gorev.aycicegi = 'bitti'; odul(300); return diyalog(n.ad, ['VAYYY! Bu kocaman! Birinci oluruz kesin!', 'Ödülü seninle paylaşıyorum abla. [+300 altın]']); }
      if (durum('aycicegi') === 'aktif') return diyalog(n.ad, ['Ay çiçeği büyüdü mü? Her gün sulamayı unutma!']);
      return diyalog(n.ad, [pick(S.kedi ? ['Pamuk\'u sevebilir miyim? Çok yumuşak!', 'Abla sen de sınava mı çalışıyorsun? Ben de büyüyünce doktor olacağım!'] : ['Abla, Hatice Nine seni arıyordu galiba.', 'Kuyuya taş atınca ses kaç saniyede geliyor, biliyor musun?'])]);
    }
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ---------------- günler ----------------
  function gunBitir(neden, bayildi) {
    for (const f of Object.values(S.tarla)) { if (f.t && (f.s || S.yagmur)) f.a = Math.min(CICEK[f.t].gun, (f.a || 0) + 1); f.s = false; }
    S.gun++; S.saat = 360; if (!bayildi) S.enerji = 100; S.yagmur = Math.random() < .2; S.toplandi = {};
    S.harita = 'ciftlik'; S.x = 3; S.y = 4; S.yon = 1; px = S.x * T; py = S.y * T; hedef = null; kediIz = []; kediPos = S.kedi ? ['ciftlik', 4 * T, 4 * T] : null;
    diyalog('Yeni gün', [`${neden || ''} ${S.gun}. gün başladı.${S.yagmur ? ' Dışarıda yağmur var; bugün çiçekleri sulamana gerek yok.' : ''}`.trim()]);
  }

  // ---------------- diyalog kutusu ----------------
  let dlgKuyruk = [], dlgSon = null;
  const dlgAcik = () => dlgKuyruk.length > 0;
  function diyalog(kim, satirlar, sonra) { dlgKuyruk = satirlar.map(s => [kim, s]); dlgSon = sonra || null; dlgGoster(); guncelle(); }
  function dlgGoster() {
    if (!dlgEl) return;
    if (!dlgKuyruk.length) { dlgEl.hidden = true; return; }
    const [kim, s] = dlgKuyruk[0]; dlgEl.hidden = false;
    dlgEl.querySelector('b').textContent = kim; dlgEl.querySelector('p').textContent = s;
    dlgEl.querySelector('small').textContent = dlgKuyruk.length > 1 ? 'Devam ▸' : 'Kapat ▸';
  }
  function ilerle() { dlgKuyruk.shift(); if (!dlgKuyruk.length && dlgSon) { const f = dlgSon; dlgSon = null; f(); } dlgGoster(); guncelle(); }
  const msg = t => { if (msgEl) msgEl.textContent = t; };

  // ---------------- mağaza ----------------
  function magazaAc() {
    if (!magazaEl) return; magazaEl.hidden = false;
    magazaEl.innerHTML = `<div class="bh-mh"><b>Köy pazarı</b><button type="button" data-k="1" aria-label="Kapat">×</button></div>
      <div class="bh-mg">${Object.entries(CICEK).map(([t, c]) => `<button type="button" data-al="${t}">${c.ad} tohumu · ${c.fiyat} altın<small>${c.gun} günde açar · ${c.satis} altına satılır</small></button>`).join('')}</div>
      <button type="button" class="btn" data-sat="1">Sepettekileri sat</button>`;
  }
  function tohumAl(t) {
    const c = CICEK[t];
    if (S.altin < c.fiyat) { msg(`${c.ad} tohumu ${c.fiyat} altın; ${c.fiyat - S.altin} altın eksik. Çalışma odasında bir odak bloğu bitir!`); return guncelle(); }
    S.altin -= c.fiyat; S.tohumlar[t] = (S.tohumlar[t] || 0) + 1; S.tohum = t; msg(`1 ${c.ad} tohumu aldın.`); guncelle();
  }

  // ---------------- arayüz ----------------
  function saatYaz() { const h = Math.floor(S.saat / 60) % 24, m = S.saat % 60; return String(h).padStart(2, '0') + ':' + String(m - m % 10).padStart(2, '0'); }
  function guncelle() {
    kaydet(); if (!kok) return;
    hud.innerHTML = `<span><b>${S.gun}.</b> gün · <b>${saatYaz()}</b>${S.yagmur ? ' · yağmurlu' : ''}</span><span>${HARITA[S.harita].ad}</span><span>Altın <b>${S.altin}</b></span>
      <span class="en">Enerji <i style="--e:${S.enerji}%"></i></span><span>Su <b>${S.su}</b>/20</span>`;
    kok.querySelectorAll('[data-alet]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.alet === S.alet));
    const ts = kok.querySelector('#bh-tohum');
    ts.innerHTML = Object.entries(CICEK).map(([t, c]) => `<option value="${t}" ${t === S.tohum ? 'selected' : ''}>${c.ad} (${S.tohumlar[t] || 0})</option>`).join('');
    const env = Object.entries(S.envanter).filter(e => e[1] > 0);
    envEl.innerHTML = '<b>Sepet</b> ' + (env.length ? env.map(([t, a]) => `<span>${ad(t)} ×${a}${t === 'bogurtlen' ? ' <button type="button" data-ye="1">Ye</button>' : ''}</span>`).join('') : '<span class="note">boş</span>') + (S.kedi ? '<span>🐈 Pamuk seninle</span>' : '');
    gorevEl.innerHTML = '<b>Görevler</b>' + (GOREV.some(g => durum(g.id) !== 'yok') ? GOREV.filter(g => durum(g.id) !== 'yok').map(g => `<div class="gv ${durum(g.id)}"><span>${durum(g.id) === 'bitti' ? '✓' : '•'} ${g.ad}</span>${durum(g.id) === 'aktif' ? `<small>${g.ipucu}${g.id === 'papatya' ? ` (${Math.min(3, S.envanter.papatya || 0)}/3)` : g.id === 'mantar' ? ` (${Math.min(5, S.envanter.mantar || 0)}/5)` : ''}</small>` : ''}</div>`).join('') : '<small>Köye git ve köylülerle konuş. Başında <b style="color:#ffcf33">!</b> olanların sana bir işi var.</small>');
  }
  function baslat(el) {
    kok = el;
    if (matchMedia('(max-width:760px)').matches) { VW = 11; VH = 11; }   // telefonda daha yakın kamera, daha büyük karakterler
    el.innerHTML = `<div id="bh-hud" class="bh-hud"></div>
      <div class="bh-sahne"><canvas id="bh-cv" width="${VW * T}" height="${VH * T}" aria-label="Oyun alanı" tabindex="0"></canvas>
        <div class="bh-dlg" id="bh-dlg" hidden role="dialog"><b></b><p></p><small></small></div>
        <div class="bh-mag" id="bh-mag" hidden></div></div>
      <p class="bh-msg" id="bh-msg">${matchMedia('(pointer:coarse)').matches ? 'Oklarla yürü (basılı tutabilirsin), "Kullan" ile konuş ve alet kullan.' : 'Ok tuşları/WASD ile yürü (basılı tut), Boşluk ile konuş ve kullan, 1–4 ile alet seç.'}</p>
      <div class="bh-kontrol">
        <div class="bh-aletler">${ALET.map((a, i) => `<button type="button" data-alet="${i}" aria-pressed="false"><b>${i + 1}</b> ${a[1]}</button>`).join('')}<label>Tohum <select id="bh-tohum"></select></label></div>
        <div class="bh-ped"><button type="button" data-y="0" aria-label="Yukarı">▲</button><button type="button" data-y="2" aria-label="Sol">◀</button><button type="button" class="bh-act" id="bh-act">Kullan</button><button type="button" data-y="3" aria-label="Sağ">▶</button><button type="button" data-y="1" aria-label="Aşağı">▼</button></div>
      </div>
      <div class="bh-panel"><div id="bh-gorev" class="bh-gorev"></div><div id="bh-env" class="bh-env"></div></div>
      <div class="bh-butonlar"><button type="button" class="btn ghost" id="bh-gun">🌙 Günü bitir</button><button type="button" class="btn ghost" id="bh-sifir">Oyunu sıfırla</button></div>
      <p class="note">Çiftliğinden sağa yürüyünce köye, aşağı yürüyünce ormana gidersin; köyün kuzeyinde göl var. Çalışma odasında bitirdiğin her odak bloğu altın kazandırır.</p>`;
    cv = el.querySelector('#bh-cv'); cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    hud = el.querySelector('#bh-hud'); msgEl = el.querySelector('#bh-msg'); dlgEl = el.querySelector('#bh-dlg'); gorevEl = el.querySelector('#bh-gorev'); envEl = el.querySelector('#bh-env'); magazaEl = el.querySelector('#bh-mag');
    el.querySelectorAll('[data-alet]').forEach(b => b.onclick = () => { S.alet = +b.dataset.alet; guncelle(); });
    el.querySelectorAll('[data-y]').forEach(b => {
      const d = +b.dataset.y;
      b.addEventListener('pointerdown', e => { e.preventDefault(); tutulan = d; yuru(d); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => { if (tutulan === d) tutulan = null; }));
    });
    el.querySelector('#bh-act').onclick = eylem;
    dlgEl.onclick = ilerle;
    el.querySelector('#bh-tohum').onchange = e => { S.tohum = e.target.value; S.alet = 2; guncelle(); };
    el.querySelector('#bh-gun').onclick = () => { if (S.harita !== 'ciftlik') { msg('Uyumak için çiftlikteki evine dön.'); return; } gunBitir('Günü bitirip uyudun.'); };
    envEl.addEventListener('click', e => { if (e.target.dataset.ye) ye(); });
    magazaEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) magazaEl.hidden = true; if (b.dataset.al) tohumAl(b.dataset.al); if (b.dataset.sat) { magazaEl.hidden = true; sat('pazar'); } });
    let onay = false;
    el.querySelector('#bh-sifir').onclick = e => { if (!onay) { onay = true; e.target.textContent = 'Emin misin? Tekrar bas'; return; } S = yeni(); px = S.x * T; py = S.y * T; kediPos = null; onay = false; e.target.textContent = 'Oyunu sıfırla'; diyalog('Yeni başlangıç', ['Çiftliğine hoş geldin Ophelia! Sağdaki yoldan köye git ve köylülerle tanış.']); };
    cv.addEventListener('pointerdown', e => {
      if (dlgAcik()) return ilerle();
      const r = cv.getBoundingClientRect(), h = HARITA[S.harita];
      const ox = Math.max(0, Math.min(h.w * T - VW * T, px + T / 2 - VW * T / 2)), oy = Math.max(0, Math.min(h.h * T - VH * T, py + T / 2 - VH * T / 2));
      const tx = Math.floor(((e.clientX - r.left) / r.width * VW * T + ox) / T), ty = Math.floor(((e.clientY - r.top) / r.height * VH * T + oy) / T);
      const dx = tx - S.x, dy = ty - S.y;
      if (Math.abs(dx) + Math.abs(dy) === 1) { S.yon = dy < 0 ? 0 : dy > 0 ? 1 : dx < 0 ? 2 : 3; eylem(); return; }
      if (dx || dy) yuru(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 0 : 1));
    });
    kediPos = S.kedi ? [S.harita, (S.x - 1) * T, S.y * T] : null;
    if (S.gun === 1 && !Object.keys(S.gorev).length) diyalog('Hoş geldin', ['Burası senin çiftliğin Ophelia!', 'Sağdaki yoldan köye gidebilirsin. Köylülerle konuş; başında sarı ünlem olanların senden bir isteği var.', 'Toprağı çapala, tohum ek, her gün sula. Akşam olunca evine girip uyu.']);
    guncelle(); cv.focus({ preventScroll: true }); if (!dongu) dongu = requestAnimationFrame(cerceve);
  }

  // ---------------- döngü ----------------
  let dongu = 0, onceki = 0;
  function cerceve(t) {
    dongu = requestAnimationFrame(cerceve);
    if (!kok || !kok.offsetParent) return;
    const dt = Math.min(50, t - (onceki || t)); onceki = t; kare++;
    if (hedef) {
      const hiz = dt * 0.085, dx = hedef[0] - px, dy = hedef[1] - py, d = Math.hypot(dx, dy);
      if (d <= hiz) { px = hedef[0]; py = hedef[1]; hedef = null; adimZ = 0; guncelle(); if (tutulan !== null) yuru(tutulan); }
      else { px += dx / d * hiz; py += dy / d * hiz; }
    }
    if (S.kedi) {                                          // kedi bir adım geriden gelir
      const iz = kediIz[0];
      if (iz && iz[0] === S.harita) { if (!kediPos || kediPos[0] !== S.harita) kediPos = [...iz]; const dx = iz[1] - kediPos[1], dy = iz[2] - kediPos[2], d = Math.hypot(dx, dy), h = dt * 0.08; if (d > h) { kediPos[1] += dx / d * h; kediPos[2] += dy / d * h; } else { kediPos[1] = iz[1]; kediPos[2] = iz[2]; } }
      else if (!kediPos || kediPos[0] !== S.harita) kediPos = [S.harita, px, py + T];
    }
    ciz();
  }
  const TUS = { ArrowUp: 0, w: 0, W: 0, ArrowDown: 1, s: 1, S: 1, ArrowLeft: 2, a: 2, A: 2, ArrowRight: 3, d: 3, D: 3 };
  document.addEventListener('keydown', e => {
    if (!kok || !kok.offsetParent) return;
    const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    if (e.key in TUS) { e.preventDefault(); if (!e.repeat) { tutulan = TUS[e.key]; yuru(tutulan); } }
    else if (e.key === ' ' || e.key === 'e' || e.key === 'E' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) eylem(); }
    else if (/^[1-4]$/.test(e.key)) { S.alet = +e.key - 1; guncelle(); }
    else if (e.key === 'Escape' && magazaEl && !magazaEl.hidden) magazaEl.hidden = true;
  });
  document.addEventListener('keyup', e => { if (e.key in TUS && tutulan === TUS[e.key]) tutulan = null; });

  window.OphelBahce = {
    baslat,
    odul(altin, neden) { S.altin += altin; if (S.gorev.kitap === 'aktif') S.odakSay = (S.odakSay || 0) + 1; S.odulGecmis = [{ t: Date.now(), altin, neden }, ...(S.odulGecmis || [])].slice(0, 20); kaydet(); if (kok) { msg(`+${altin} altın: ${neden}`); guncelle(); } },
    durum: () => ({ gun: S.gun, altin: S.altin, harita: S.harita, gorev: S.gorev, kedi: S.kedi })
  };
})();
