// ophel.ai — Ophelia'nın Bahçesi
// Küçük, özgün bir piksel çiftlik oyunu. Kayıt bu cihazda tutulur (localStorage: oph-bahce).
// window.OphelBahce.baslat(kapsayici) ile açılır; window.OphelBahce.odul(altin, neden) ile dışarıdan altın verilir.
(function () {
  const W = 16, H = 12, T = 16;                       // harita boyutu (kare) ve kare boyu (piksel)
  const CICEK = {
    papatya: { ad: 'Papatya', gun: 3, fiyat: 10, satis: 25, renk: '#ffffff', orta: '#f2c94c' },
    lale: { ad: 'Lale', gun: 4, fiyat: 20, satis: 45, renk: '#e8505b', orta: '#b8323d' },
    gelincik: { ad: 'Gelincik', gun: 5, fiyat: 30, satis: 70, renk: '#ff3b2f', orta: '#2b1a1a' },
    menekse: { ad: 'Menekşe', gun: 6, fiyat: 40, satis: 100, renk: '#8f6cff', orta: '#f2c94c' },
    aycicegi: { ad: 'Ay çiçeği', gun: 8, fiyat: 60, satis: 170, renk: '#ffcf33', orta: '#6b3e1e' }
  };
  const ALET = [['capa', 'Çapa'], ['su', 'Sulama kabı'], ['tohum', 'Tohum'], ['el', 'El (hasat)']];
  const KEY = 'oph-bahce';

  // ---- harita: 0 çim, 1 toprak, 2 su (gölet), 3 çit, 4 ev, 5 sandık, 6 yol, 7 ağaç
  function haritaYap() {
    const m = [];
    for (let y = 0; y < H; y++) { m.push([]); for (let x = 0; x < W; x++) m[y].push(0); }
    for (let x = 0; x < W; x++) { m[0][x] = 3; m[H - 1][x] = 3; }
    for (let y = 0; y < H; y++) { m[y][0] = 3; m[y][W - 1] = 3; }
    for (let y = 1; y <= 3; y++) for (let x = 1; x <= 4; x++) m[y][x] = 4;     // ev
    m[3][3] = 6;                                                                // kapı
    m[4][3] = 6; m[5][3] = 6;
    m[4][6] = 5;                                                                // satış sandığı
    for (let y = 8; y <= 10; y++) for (let x = 12; x <= 14; x++) m[y][x] = 2;  // gölet
    m[1][13] = 7; m[2][14] = 7; m[1][10] = 7; m[9][1] = 7;
    return m;
  }

  const yeni = () => ({ v: 1, gun: 1, altin: 60, enerji: 100, su: 20, x: 3, y: 5, yon: 1, alet: 0, tohum: 'papatya',
    tarla: {}, envanter: {}, tohumlar: { papatya: 6 }, yagmur: false, toplam: 0, odulGecmis: [] });
  let S = null;
  try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
  if (!S || S.v !== 1) S = yeni();
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const M = haritaYap();
  const k = (x, y) => x + ',' + y;

  // ---- piksel çizim yardımcıları
  let cv, cx, kok, mesajEl, hudEl, adim = 0;
  const px = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); };
  function cimCiz(X, Y, x, y) {
    px(X, Y, T, T, (x + y) % 2 ? '#5d9c48' : '#62a34c');
    const s = (x * 7 + y * 13) % 5;
    px(X + 3 + s, Y + 4, 1, 2, '#7cc061'); px(X + 10 - s, Y + 10, 1, 2, '#7cc061'); px(X + 6, Y + 12 - s, 1, 2, '#4f8a3d');
  }
  function topCiz(X, Y, islak) {
    px(X, Y, T, T, islak ? '#5a3b23' : '#8a5a34');
    px(X + 1, Y + 1, T - 2, T - 2, islak ? '#4b311d' : '#7a4f2d');
    for (let i = 0; i < 4; i++) px(X + 2 + i * 4, Y + 5 + (i % 2) * 5, 2, 1, islak ? '#3c2716' : '#6a4426');
  }
  function bitkiCiz(X, Y, b) {
    const c = CICEK[b.t], oran = Math.min(1, b.a / c.gun);
    if (oran < 0.34) { px(X + 7, Y + 9, 2, 3, '#3f8f3a'); px(X + 5, Y + 9, 2, 1, '#57b04d'); px(X + 9, Y + 8, 2, 1, '#57b04d'); return; }
    const boy = oran < 1 ? 6 : 8;
    px(X + 7, Y + 14 - boy, 2, boy, '#3f8f3a'); px(X + 4, Y + 11, 3, 2, '#57b04d'); px(X + 9, Y + 10, 3, 2, '#57b04d');
    if (oran < 1) { px(X + 6, Y + 14 - boy - 2, 4, 3, '#57b04d'); px(X + 7, Y + 14 - boy - 3, 2, 1, c.renk); return; }
    const hy = Y + 14 - boy - 4;                                     // olgun çiçek başı
    if (b.t === 'aycicegi') { px(X + 3, hy - 2, 10, 8, c.renk); px(X + 5, hy, 6, 4, c.orta); return; }
    px(X + 5, hy - 1, 6, 6, c.renk); px(X + 4, hy + 1, 8, 2, c.renk); px(X + 7, hy + 1, 2, 2, c.orta);
    if (b.t === 'lale') { px(X + 5, hy - 2, 2, 2, c.renk); px(X + 9, hy - 2, 2, 2, c.renk); }
  }
  function evCiz() {
    const X = 1 * T, Y = 1 * T;
    px(X, Y + 10, 4 * T, 3 * T - 10, '#d9c7a3');                 // duvar
    for (let i = 0; i < 4; i++) px(X + i * T, Y + 10, 1, 3 * T - 10, '#bfa982');
    px(X - 3, Y - 2, 4 * T + 6, 14, '#8c2f3a'); px(X - 3, Y + 10, 4 * T + 6, 3, '#6d2330');  // çatı
    for (let i = 0; i < 9; i++) px(X - 2 + i * 7, Y - 2, 3, 12, '#9e3a46');
    px(X + 2 * T + 3, Y + 2 * T + 1, 10, 15, '#5b3a22'); px(X + 2 * T + 11, Y + 2 * T + 9, 1, 1, '#f2c94c'); // kapı
    px(X + 6, Y + T + 2, 12, 10, '#8fd3cb'); px(X + 11, Y + T + 2, 2, 10, '#d9c7a3'); px(X + 6, Y + T + 6, 12, 2, '#d9c7a3'); // pencere
  }
  function digerCiz(X, Y, t, x, y) {
    if (t === 2) { px(X, Y, T, T, '#3d8fb5'); px(X + 2 + ((adim + x) % 8), Y + 5 + (y % 3) * 3, 4, 1, '#7cc4e0'); return; }
    if (t === 3) { cimCiz(X, Y, x, y); px(X, Y + 6, T, 2, '#a7794b'); px(X, Y + 11, T, 2, '#a7794b'); px(X + 2, Y + 3, 3, 12, '#c18f5c'); px(X + 11, Y + 3, 3, 12, '#c18f5c'); return; }
    if (t === 6) { px(X, Y, T, T, '#c9b38a'); px(X + 3, Y + 4, 3, 2, '#b49d74'); px(X + 10, Y + 10, 3, 2, '#b49d74'); return; }
    if (t === 5) { cimCiz(X, Y, x, y); px(X + 1, Y + 4, 14, 11, '#9b6a3c'); px(X + 1, Y + 4, 14, 3, '#b8834f'); px(X + 7, Y + 7, 2, 3, '#f2c94c'); return; }
    if (t === 7) { cimCiz(X, Y, x, y); px(X + 6, Y + 9, 4, 7, '#6b4426'); px(X + 1, Y - 2, 14, 12, '#2f6b3a'); px(X + 3, Y - 4, 10, 4, '#3c7f47'); px(X + 4, Y + 1, 3, 2, '#4d9a58'); }
  }
  function kizCiz() {
    const X = S.x * T, Y = S.y * T, b = (adim % 20 < 10) ? 0 : 1;
    px(X + 4, Y + 15, 8, 1, 'rgba(0,0,0,.25)');
    px(X + 4, Y + 8, 8, 7, '#e8e2f0'); px(X + 3, Y + 12, 10, 3, '#e8e2f0');     // elbise
    px(X + 4, Y + 8, 8, 2, '#c9b36a');                                           // altın kemer
    px(X + 5, Y + 2, 6, 6, '#f0d2bd');                                           // yüz
    px(X + 4, Y + 1, 8, 3, '#c4502a'); px(X + 3, Y + 2, 2, 9, '#c4502a'); px(X + 11, Y + 2, 2, 9, '#c4502a'); // kızıl saç
    if (S.yon !== 0) { px(X + 6, Y + 5, 1, 1, '#2b1a1a'); px(X + 9, Y + 5, 1, 1, '#2b1a1a'); }
    px(X + 5, Y + 15 - b, 2, 1, '#6b4426'); px(X + 9, Y + 14 + b, 2, 1, '#6b4426');
    px(X + 4, Y + 1, 2, 2, '#ff6b6b');                                           // saçta çiçek
    const [dx, dy] = YON[S.yon], hx = (S.x + dx) * T, hy = (S.y + dy) * T;       // hedef kare
    cx.strokeStyle = 'rgba(255,240,200,.8)'; cx.lineWidth = 1; cx.strokeRect(hx + .5, hy + .5, T - 1, T - 1);
  }
  const YON = [[0, -1], [0, 1], [-1, 0], [1, 0]];   // yukarı, aşağı, sol, sağ

  function ciz() {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x * T, Y = y * T, t = M[y][x], f = S.tarla[k(x, y)];
      if (t === 4) { cimCiz(X, Y, x, y); continue; }
      if (f) { topCiz(X, Y, f.s || S.yagmur); if (f.t) bitkiCiz(X, Y, f); }
      else if (t === 0) cimCiz(X, Y, x, y);
      else digerCiz(X, Y, t, x, y);
    }
    evCiz(); kizCiz();
    if (S.yagmur) { cx.fillStyle = 'rgba(40,60,90,.18)'; cx.fillRect(0, 0, W * T, H * T);
      for (let i = 0; i < 40; i++) { const rx = (i * 37 + adim * 3) % (W * T), ry = (i * 53 + adim * 7) % (H * T); px(rx, ry, 1, 4, 'rgba(180,210,255,.7)'); } }
  }

  // ---- oyun mantığı
  const msg = t => { if (mesajEl) mesajEl.textContent = t; };
  const enerjiHarca = n => { if (S.enerji < n) { msg('Çok yoruldun. Eve gidip uyu (kapıya yürü ya da "Günü bitir").'); return false; } S.enerji -= n; return true; };
  function yuru(d) {
    S.yon = d; const [dx, dy] = YON[d], nx = S.x + dx, ny = S.y + dy;
    const t = M[ny]?.[nx];
    if (t === undefined || t === 2 || t === 3 || t === 7 || t === 5 || (t === 4 && !(nx === 3 && ny === 3))) { guncelle(); return; }
    if (nx === 3 && ny === 3) { gunBitir(); return; }   // eve gir
    S.x = nx; S.y = ny; guncelle();
  }
  function eylem() {
    const [dx, dy] = YON[S.yon], x = S.x + dx, y = S.y + dy, t = M[y]?.[x], key = k(x, y), f = S.tarla[key];
    const alet = ALET[S.alet][0];
    if (t === 5) return sat();
    if (t === 2) { if (alet === 'su') { S.su = 20; msg('Sulama kabı doldu (20).'); return guncelle(); } msg('Gölet. Sulama kabını seçip doldurabilirsin.'); return guncelle(); }
    if (alet === 'capa') {
      if (t !== 0 || f) { msg(f ? 'Burası zaten çapalanmış.' : 'Burası çapalanamaz.'); return guncelle(); }
      if (!enerjiHarca(2)) return guncelle();
      S.tarla[key] = { s: false }; msg('Toprak çapalandı.');
    } else if (alet === 'su') {
      if (!f) { msg('Önce çapala, sonra sula.'); return guncelle(); }
      if (S.su <= 0) { msg('Sulama kabı boş. Gölete gidip doldur.'); return guncelle(); }
      if (!enerjiHarca(1)) return guncelle();
      S.su--; f.s = true; msg(f.t ? CICEK[f.t].ad + ' sulandı.' : 'Toprak sulandı.');
    } else if (alet === 'tohum') {
      if (!f) { msg('Tohumu çapalanmış toprağa ekebilirsin.'); return guncelle(); }
      if (f.t) { msg('Burada zaten bir bitki var.'); return guncelle(); }
      if (!(S.tohumlar[S.tohum] > 0)) { msg(CICEK[S.tohum].ad + ' tohumun kalmadı. Mağazadan al.'); return guncelle(); }
      if (!enerjiHarca(1)) return guncelle();
      S.tohumlar[S.tohum]--; f.t = S.tohum; f.a = 0; msg(CICEK[S.tohum].ad + ' ekildi. Her gün sula!');
    } else {
      if (!f || !f.t) { msg('Burada toplanacak bir şey yok.'); return guncelle(); }
      if (f.a < CICEK[f.t].gun) { msg(CICEK[f.t].ad + ': ' + (CICEK[f.t].gun - f.a) + ' gün daha (sulanırsa).'); return guncelle(); }
      S.envanter[f.t] = (S.envanter[f.t] || 0) + 1; msg(CICEK[f.t].ad + ' toplandı! Sandığa götürüp sat.');
      delete f.t; delete f.a; S.toplam++;
    }
    guncelle();
  }
  function sat() {
    let k2 = 0, n = 0;
    for (const [t, a] of Object.entries(S.envanter)) { k2 += a * CICEK[t].satis; n += a; }
    if (!n) { msg('Satacak çiçeğin yok. Hasat et, sonra sandığa gel.'); return guncelle(); }
    S.altin += k2; S.envanter = {}; msg(`${n} çiçek satıldı: +${k2} altın.`); guncelle();
  }
  function gunBitir() {
    for (const f of Object.values(S.tarla)) {
      if (f.t && (f.s || S.yagmur)) f.a = Math.min(CICEK[f.t].gun, (f.a || 0) + 1);
      f.s = false;
    }
    S.gun++; S.enerji = 100; S.yagmur = Math.random() < 0.2;
    S.x = 3; S.y = 4; S.yon = 1;
    msg(`${S.gun}. gün başladı.${S.yagmur ? ' Yağmur yağıyor; bugün sulamana gerek yok.' : ''}`);
    guncelle();
  }
  function al(t) {
    const c = CICEK[t];
    if (S.altin < c.fiyat) { msg(`${c.ad} tohumu ${c.fiyat} altın; ${c.fiyat - S.altin} altın daha lazım. Çalışma odasında bir odak bloğu bitir!`); return guncelle(); }
    S.altin -= c.fiyat; S.tohumlar[t] = (S.tohumlar[t] || 0) + 1; S.tohum = t; msg(`1 ${c.ad} tohumu alındı.`); guncelle();
  }

  // ---- arayüz
  function guncelle() {
    kaydet(); if (!kok) return; ciz();
    const env = Object.entries(S.envanter).filter(e => e[1]).map(([t, a]) => `${CICEK[t].ad} ×${a}`).join(', ') || 'boş';
    hudEl.innerHTML = `<span><b>${S.gun}.</b> gün${S.yagmur ? ' · yağmurlu' : ''}</span><span>Altın <b>${S.altin}</b></span>
      <span class="en">Enerji <i style="--e:${S.enerji}%"></i></span><span>Su <b>${S.su}</b>/20</span><span>Sepet: ${env}</span>`;
    kok.querySelectorAll('[data-alet]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.alet === S.alet));
    kok.querySelector('#bh-tohum').innerHTML = Object.entries(CICEK).map(([t, c]) => `<option value="${t}" ${t === S.tohum ? 'selected' : ''}>${c.ad} (${S.tohumlar[t] || 0})</option>`).join('');
  }
  function baslat(el) {
    kok = el;
    el.innerHTML = `<div class="bh-ust"><div id="bh-hud" class="bh-hud"></div></div>
      <div class="bh-sahne"><canvas id="bh-cv" width="${W * T}" height="${H * T}" aria-label="Bahçe" tabindex="0"></canvas></div>
      <p class="bh-msg" id="bh-msg">${matchMedia('(pointer:coarse)').matches?'Oklarla yürü, "Kullan" ile alet kullan. Yanındaki kareye dokunarak da kullanabilirsin.':'Ok tuşları/WASD ile yürü, Boşluk ile kullan, 1–4 ile alet seç.'}</p>
      <div class="bh-kontrol">
        <div class="bh-aletler">${ALET.map((a, i) => `<button type="button" data-alet="${i}" aria-pressed="false"><b>${i + 1}</b> ${a[1]}</button>`).join('')}
          <label>Tohum <select id="bh-tohum"></select></label></div>
        <div class="bh-ped"><button type="button" data-y="0" aria-label="Yukarı">▲</button><button type="button" data-y="2" aria-label="Sol">◀</button><button type="button" class="bh-act" id="bh-act">Kullan</button><button type="button" data-y="3" aria-label="Sağ">▶</button><button type="button" data-y="1" aria-label="Aşağı">▼</button></div>
      </div>
      <div class="bh-alt">
        <div class="bh-magaza"><b>Tohum mağazası</b>${Object.entries(CICEK).map(([t, c]) => `<button type="button" data-al="${t}">${c.ad} · ${c.fiyat} altın <small>${c.gun} gün · ${c.satis} altına satılır</small></button>`).join('')}</div>
        <div class="bh-butonlar"><button type="button" class="btn ghost" id="bh-gun">🌙 Günü bitir</button><button type="button" class="btn ghost" id="bh-sifir">Bahçeyi sıfırla</button></div>
        <p class="note">İpucu: Çalışma odasında bitirdiğin her odak bloğu, odak süresi kadar altın kazandırır. Toprağı çapala, tohum ek, her gün sula; çiçek açınca topla ve evin yanındaki sandığa sat.</p>
      </div>`;
    cv = el.querySelector('#bh-cv'); cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    mesajEl = el.querySelector('#bh-msg'); hudEl = el.querySelector('#bh-hud');
    el.querySelectorAll('[data-alet]').forEach(b => b.onclick = () => { S.alet = +b.dataset.alet; guncelle(); });
    el.querySelectorAll('[data-y]').forEach(b => b.onclick = () => yuru(+b.dataset.y));
    el.querySelector('#bh-act').onclick = eylem;
    el.querySelectorAll('[data-al]').forEach(b => b.onclick = () => al(b.dataset.al));
    el.querySelector('#bh-tohum').onchange = e => { S.tohum = e.target.value; S.alet = 2; guncelle(); };
    el.querySelector('#bh-gun').onclick = gunBitir;
    let sifirOnay = false;
    el.querySelector('#bh-sifir').onclick = e => { if (!sifirOnay) { sifirOnay = true; e.target.textContent = 'Emin misin? Tekrar bas'; return; } S = yeni(); sifirOnay = false; e.target.textContent = 'Bahçeyi sıfırla'; msg('Yeni bir bahçe!'); guncelle(); };
    cv.addEventListener('pointerdown', e => {                      // dokunulan kareye doğru bir adım / komşuysa kullan
      const r = cv.getBoundingClientRect(), tx = Math.floor((e.clientX - r.left) / r.width * W), ty = Math.floor((e.clientY - r.top) / r.height * H);
      const dx = tx - S.x, dy = ty - S.y;
      if (Math.abs(dx) + Math.abs(dy) === 1) { S.yon = dy < 0 ? 0 : dy > 0 ? 1 : dx < 0 ? 2 : 3; eylem(); return; }
      if (dx === 0 && dy === 0) return;
      yuru(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 0 : 1));
    });
    guncelle(); cv.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', e => {
    if (!kok || !kok.offsetParent) return;                       // oyun görünür değilse dinleme
    const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    const m = { ArrowUp: 0, w: 0, W: 0, ArrowDown: 1, s: 1, S: 1, ArrowLeft: 2, a: 2, A: 2, ArrowRight: 3, d: 3, D: 3 };
    if (e.key in m) { e.preventDefault(); yuru(m[e.key]); }
    else if (e.key === ' ' || e.key === 'e' || e.key === 'E' || e.key === 'Enter') { e.preventDefault(); eylem(); }
    else if (/^[1-4]$/.test(e.key)) { S.alet = +e.key - 1; guncelle(); }
  });
  setInterval(() => { adim++; if (kok && kok.offsetParent && (S.yagmur || adim % 6 === 0)) ciz(); }, 120);

  window.OphelBahce = {
    baslat,
    odul(altin, neden) { S.altin += altin; S.odulGecmis = [{ t: Date.now(), altin, neden }, ...(S.odulGecmis || [])].slice(0, 20); kaydet(); if (kok) { msg(`+${altin} altın: ${neden}`); guncelle(); } },
    durum: () => ({ gun: S.gun, altin: S.altin })
  };
})();
