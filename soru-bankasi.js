// ophel.ai — Anında soru motoru
// Yapay zekaya sormadan, cihazın kendisinde soru üretir. Sayılar her seferinde değişir;
// doğru cevap formülle hesaplandığı için her zaman doğrudur.
// Her üretici şunu döndürür: {soru, secenekler:[5], dogru:'A'..'E', cozum, taktik, konu}
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tr = n => (Number.isInteger(n) ? String(n) : String(+n.toFixed(4)).replace('.', ','));
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

  // Doğru cevap + çeldiriciler -> 5 farklı şık, karışık sıra
  function mc(correct, wrongs, fmt = tr, opt = {}) {
    const seen = new Set(), out = [];
    const add = v => {
      if (v === undefined || v === null || (typeof v === 'number' && !isFinite(v))) return;
      if (opt.pos && typeof v === 'number' && v <= 0) return;
      if (typeof v === 'number' && seen.size && Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) return; // çirkin ondalıklı çeldirici olmasın
      const f = fmt(v); if (seen.has(f)) return; seen.add(f); out.push(f);
    };
    add(correct);
    for (const w of wrongs) { if (out.length >= 5) break; add(w); }
    if (typeof correct === 'number') {
      const s = opt.step || Math.max(1, Math.round(Math.abs(correct) * 0.15));
      for (let k = 1; out.length < 5 && k < 40; k++) { add(correct + k * s); if (out.length < 5) add(correct - k * s); }
    }
    const cf = out[0];
    const opts = sh(out.slice(0, 5));
    return { secenekler: opts, dogru: 'ABCDE'[opts.indexOf(cf)] };
  }
  const Q = (konu, soru, m, cozum, taktik) => ({ konu, soru, ...m, cozum, taktik });

  // ---------------- TYT MATEMATİK ----------------
  const tytMat = [
    function yuzde() {
      let x, a, b, son;
      do { x = pick([200, 400, 500, 800, 1000, 1200, 1600, 2000, 2400]); a = pick([10, 20, 25, 50]); b = pick([10, 20, 25, 40]); son = x * (100 + a) * (100 - b) / 10000; } while (!Number.isInteger(son) || a === b);
      return Q('Yüzde problemleri',
        `Bir ürünün fiyatı önce %${a} artırılıyor, ardından yeni fiyat üzerinden %${b} indirim yapılıyor. Ürünün son fiyatı ${tr(son)} TL olduğuna göre ilk fiyatı kaç TL'dir?`,
        mc(x, [son, Math.round(son * 100 / (100 + a - b)), x + 100, x - 100]),
        `İlk fiyat $x$ olsun.\n1. %${a} artış: $x \\cdot ${tr((100 + a) / 100)}$\n2. %${b} indirim: $x \\cdot ${tr((100 + a) / 100)} \\cdot ${tr((100 - b) / 100)} = ${tr(son)}$\n3. $x = ${x}$`,
        'Art arda yüzde değişimlerinde yüzdeleri toplayıp çıkarma; çarpanları çarp. Şıklardan geri gitmek de çok hızlıdır.');
    },
    function denklem() {
      let a, b, c, d, x;
      do { x = R(-9, 12); a = R(2, 9); c = R(1, 8); } while (a === c);
      b = R(-15, 15); d = (a - c) * x + b;
      const s = (k, n) => (n === 0 ? '' : n > 0 ? ` + ${n}` : ` − ${-n}`);
      return Q('Birinci dereceden denklemler',
        `$${a}x${s(0, b)} = ${c}x${s(0, d)}$ olduğuna göre $x$ kaçtır?`,
        mc(x, [-x, x + 1, x - 2, (d + b) / (a - c), (d - b) / (a + c)]),
        `1. $x$'li terimleri bir tarafa topla: $${a}x − ${c}x = ${d} ${b >= 0 ? '−' : '+'} ${Math.abs(b)}$\n2. $${a - c}x = ${d - b}$\n3. $x = ${x}$`,
        'Bulduğun değeri denklemde yerine koyup iki tarafın eşit olduğunu 5 saniyede kontrol et.');
    },
    function uslu() {
      const t = pick([2, 3, 5]), n = t === 2 ? R(3, 7) : t === 3 ? R(2, 5) : R(2, 4), k = R(-2, 3), x = n - k;
      const v = t ** n;
      return Q('Üslü sayılar',
        `$${t}^{x ${k >= 0 ? '+' : '−'} ${Math.abs(k)}} = ${v}$ olduğuna göre $x$ kaçtır?`,
        mc(x, [n, n + k, x + 1, x - 1, v / t]),
        `1. $${v} = ${t}^{${n}}$ yaz.\n2. Tabanlar eşit olduğundan üsler eşit: $x ${k >= 0 ? '+' : '−'} ${Math.abs(k)} = ${n}$\n3. $x = ${x}$`,
        'Sayıyı aynı tabanın kuvveti olarak yaz; 2, 3 ve 5\'in ilk kuvvetlerini ezberlemek çok zaman kazandırır.');
    },
    function ardisik() {
      const n = pick([3, 5, 7]), tek = Math.random() < 0.5, ilk = tek ? 2 * R(2, 20) + 1 : 2 * R(2, 20);
      const sayilar = Array.from({ length: n }, (_, i) => ilk + 2 * i), top = sayilar.reduce((a, b) => a + b, 0), buyuk = sayilar[n - 1];
      return Q('Ardışık sayılar',
        `Ardışık ${n} ${tek ? 'tek' : 'çift'} sayının toplamı ${top} olduğuna göre en büyüğü kaçtır?`,
        mc(buyuk, [ilk, top / n, buyuk + 2, buyuk - 2, top / n + n]),
        `1. Tek sayıda ardışık terimde ortanca = ortalama: $${top} / ${n} = ${top / n}$\n2. Ortanca ${top / n}; en büyük ondan ${(n - 1) / 2} adım (her adım 2) büyük.\n3. $${top / n} + ${n - 1} = ${buyuk}$`,
        'Ardışık sayılarda toplamı terim sayısına bölünce ortadaki sayıyı bulursun; gerisi saymak.');
    },
    function havuz() {
      const [a, b] = pick([[6, 3], [12, 6], [10, 15], [20, 30], [4, 12], [12, 24], [18, 9], [6, 12], [15, 30], [12, 4], [20, 5], [28, 21]]), t = a * b / (a + b);
      return Q('İşçi-havuz problemleri',
        `Bir işi Ali tek başına ${a} günde, Berk tek başına ${b} günde bitirebiliyor. İkisi birlikte çalışırsa bu işi kaç günde bitirir?`,
        mc(t, [(a + b) / 2, a + b, Math.abs(a - b), a * b / Math.abs(a - b) || 1]),
        `1. Bir günde yaptıkları: $\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{${a + b}}{${a * b}}$\n2. Süre: $\\frac{${a * b}}{${a + b}} = ${tr(t)}$ gün`,
        'İki kişi için kısa yol: $\\frac{a \\cdot b}{a + b}$. Birlikte süre her zaman hızlı olanın süresinden kısadır; şıkları buna göre ele.');
    },
    function oran() {
      const p = R(2, 7); let q; do { q = R(2, 9); } while (gcd(p, q) !== 1 || p === q);
      const k = R(2, 8), a = p * k, b = q * k;
      return Q('Oran-orantı',
        `$\\frac{a}{b} = \\frac{${p}}{${q}}$ ve $a + b = ${a + b}$ olduğuna göre $a$ kaçtır?`,
        mc(a, [b, k, a + k, (a + b) / 2, p * (k + 1)]),
        `1. $a = ${p}k$, $b = ${q}k$ yaz.\n2. $${p}k + ${q}k = ${a + b} \\Rightarrow ${p + q}k = ${a + b} \\Rightarrow k = ${k}$\n3. $a = ${p} \\cdot ${k} = ${a}$`,
        'Oranı "k" ile yaz; toplam verilirse oranların toplamına böl.');
    },
    function mutlak() {
      const a = R(-8, 8), b = R(1, 12);
      return Q('Mutlak değer',
        `$|x ${a >= 0 ? '−' : '+'} ${Math.abs(a)}| = ${b}$ denklemini sağlayan $x$ değerlerinin toplamı kaçtır?`,
        mc(2 * a, [a, 2 * b, a + b, 0, -2 * a]),
        `1. $x ${a >= 0 ? '−' : '+'} ${Math.abs(a)} = ${b}$ veya $x ${a >= 0 ? '−' : '+'} ${Math.abs(a)} = −${b}$\n2. $x_1 = ${a + b}$, $x_2 = ${a - b}$\n3. Toplam $= ${2 * a}$`,
        '$|x − a| = b$ (b > 0) ise kökler $a$\'ya göre simetriktir; toplam her zaman $2a$\'dır.');
    },
    function ortalama() {
      const n = pick([5, 6, 8, 10]), m = R(10, 30), k = R(8, 32), cik = n * m - (n - 1) * k;
      if (cik <= 0) return ortalama();
      return Q('Ortalama',
        `${n} sayının aritmetik ortalaması ${m}'dir. Bu sayılardan biri çıkarılınca kalan sayıların ortalaması ${k} oluyor. Çıkarılan sayı kaçtır?`,
        mc(cik, [m - k, n * m, (n - 1) * k, m + k, cik + n]),
        `1. Toplam: $${n} \\cdot ${m} = ${n * m}$\n2. Kalan toplam: $${n - 1} \\cdot ${k} = ${(n - 1) * k}$\n3. Çıkarılan: $${n * m} − ${(n - 1) * k} = ${cik}$`,
        'Ortalama sorularında hep toplama geç: toplam = ortalama × adet.');
    },
    function hareket() {
      const v1 = pick([40, 50, 60, 70, 80, 90]), v2 = pick([30, 40, 50, 60, 70]), t = R(2, 6), d = (v1 + v2) * t;
      return Q('Hız problemleri',
        `Aralarında ${d} km bulunan A ve B kentlerinden iki araç aynı anda birbirine doğru hareket ediyor. Araçların hızları ${v1} km/sa ve ${v2} km/sa olduğuna göre kaç saat sonra karşılaşırlar?`,
        mc(t, [d / v1, d / Math.abs(v1 - v2) || 1, t + 1, t / 2, 2 * t]),
        `1. Karşılıklı harekette hızlar toplanır: $${v1} + ${v2} = ${v1 + v2}$ km/sa\n2. $t = \\frac{${d}}{${v1 + v2}} = ${t}$ saat`,
        'Zıt yönde yaklaşmada hızları topla, aynı yönde takipte farkını al.');
    },
    function fonksiyon() {
      const a = R(-5, 6) || 2, b = R(-10, 10), x1 = R(1, 4), x2 = x1 + R(1, 4), x3 = x2 + R(1, 5);
      const f = x => a * x + b;
      return Q('Fonksiyonlar',
        `$f(x) = ax + b$ doğrusal fonksiyonu için $f(${x1}) = ${f(x1)}$ ve $f(${x2}) = ${f(x2)}$ olduğuna göre $f(${x3})$ kaçtır?`,
        mc(f(x3), [f(x3) + a, f(x3) - a, a * x3, f(x2) + f(x1), b]),
        `1. Eğim: $a = \\frac{${f(x2)} − (${f(x1)})}{${x2} − ${x1}} = ${a}$\n2. $b = ${f(x1)} − ${a} \\cdot ${x1} = ${b}$\n3. $f(${x3}) = ${a} \\cdot ${x3} ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${f(x3)}$`,
        'Doğrusal fonksiyonda x her 1 arttığında f(x) hep aynı miktar (a) artar; adım adım sayabilirsin.');
    },
    function ekok() {
      const [a, b] = pick([[12, 18], [8, 12], [15, 20], [6, 10], [9, 12], [14, 21], [16, 24], [10, 25], [12, 30], [18, 24]]);
      const e = a * b / gcd(a, b);
      return Q('EBOB-EKOK',
        `Bir otobüs ${a} dakikada bir, diğeri ${b} dakikada bir duraktan kalkıyor. İkisi saat 08.00'de birlikte kalktıktan sonra en erken kaç dakika sonra yeniden birlikte kalkarlar?`,
        mc(e, [a * b, gcd(a, b), a + b, e / 2, 2 * e]),
        `1. Birlikte kalkma = ortak kat: EKOK$(${a}, ${b})$\n2. EBOB$(${a},${b}) = ${gcd(a, b)}$, EKOK $= \\frac{${a} \\cdot ${b}}{${gcd(a, b)}} = ${e}$`,
        '"Yeniden birlikte, aynı anda" geçiyorsa EKOK; "en büyük eşit parça" geçiyorsa EBOB.');
    },
    function yas() {
      for (let g = 0; g < 200; g++) {
        const y = R(4, 14), k = R(3, 6), t = R(2, 16), m = (k * y + t) / (y + t);
        if (Number.isInteger(m) && m >= 2 && m < k) {
          return Q('Yaş problemleri',
            `Bir annenin bugünkü yaşı kızının yaşının ${k} katıdır. ${t} yıl sonra annenin yaşı kızının yaşının ${m} katı olacaktır. Kızın bugünkü yaşı kaçtır?`,
            mc(y, [y + t, k * y, t, y + 1, y - 1]),
            `1. Kız $x$, anne $${k}x$.\n2. ${t} yıl sonra: $${k}x + ${t} = ${m}(x + ${t})$\n3. $${k - m}x = ${m * t - t}$, $x = ${y}$`,
            'Yaş sorularında şıkları denemek çoğu zaman en hızlı yoldur: şıktaki yaşı yerine koy, iki koşulu da kontrol et.');
        }
      }
      return yuzde();
    }
  ];

  // ---------------- AYT MATEMATİK ----------------
  const aytMat = [
    function turev() {
      const a = R(1, 4), b = R(-5, 5), c = R(-6, 6), k = R(-3, 3);
      const fp = 3 * a * k * k + 2 * b * k + c;
      const term = (co, p) => co === 0 ? '' : `${co > 0 ? ' + ' : ' − '}${Math.abs(co) === 1 && p ? '' : Math.abs(co)}${p ? (p === 1 ? 'x' : `x^{${p}}`) : ''}`;
      const f = `${a === 1 ? '' : a}x^{3}${term(b, 2)}${term(c, 1)}`;
      return Q('Türev',
        `$f(x) = ${f}$ olduğuna göre $f'(${k})$ kaçtır?`,
        mc(fp, [a * k ** 3 + b * k * k + c * k, 3 * a * k * k + b * k + c, a * k * k + 2 * b * k + c, fp + c, 6 * a * k + 2 * b]),
        `1. $f'(x) = ${3 * a}x^{2}${term(2 * b, 1)}${c ? (c > 0 ? ' + ' : ' − ') + Math.abs(c) : ''}$\n2. $f'(${k}) = ${3 * a}\\cdot(${k})^2 ${2 * b * k >= 0 ? '+' : '−'} ${Math.abs(2 * b * k)} ${c >= 0 ? '+' : '−'} ${Math.abs(c)} = ${fp}$`,
        'Kuvvet kuralı: $(x^n)\' = n x^{n-1}$. Önce türevi al, sonra yerine koy; tersini yapma.');
    },
    function limit() {
      const a = R(-6, 6) || 3, b = R(-7, 7);
      const B = b - a, C = -a * b;
      const pol = `x^{2}${B === 0 ? '' : (B > 0 ? ' + ' : ' − ') + (Math.abs(B) === 1 ? '' : Math.abs(B)) + 'x'}${C === 0 ? '' : (C > 0 ? ' + ' : ' − ') + Math.abs(C)}`;
      return Q('Limit',
        `$\\lim\\limits_{x \\to ${a}} \\dfrac{${pol}}{x ${a >= 0 ? '−' : '+'} ${Math.abs(a)}}$ limitinin değeri kaçtır?`,
        mc(a + b, [b, a, a * b, a - b, 0]),
        `1. $x = ${a}$ yazınca $\\frac{0}{0}$ belirsizliği çıkar.\n2. Pay çarpanlarına ayrılır: $(x ${a >= 0 ? '−' : '+'} ${Math.abs(a)})(x ${b >= 0 ? '+' : '−'} ${Math.abs(b)})$\n3. Sadeleşince $x ${b >= 0 ? '+' : '−'} ${Math.abs(b)}$ kalır: $${a} ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${a + b}$`,
        '0/0 çıkınca L\'Hospital de çok hızlıdır: payın türevi $2x + ' + `(${B})` + '$, $x = ' + a + '$ için ' + (a + b) + '.');
    },
    function integral() {
      let m, n, k, v;
      do { m = R(1, 6); n = R(-4, 6); k = R(1, 4); v = m * k * k / 2 + n * k; } while (!Number.isInteger(v));
      return Q('Belirli integral',
        `$\\displaystyle\\int_{0}^{${k}} (${m === 1 ? '' : m}x ${n >= 0 ? '+' : '−'} ${Math.abs(n)})\\,dx$ integralinin değeri kaçtır?`,
        mc(v, [m * k + n, m * k * k + n * k, m * k * k / 2, v + n, v - k]),
        `1. İlkel: $F(x) = \\frac{${m}x^2}{2} ${n >= 0 ? '+' : '−'} ${Math.abs(n)}x$\n2. $F(${k}) − F(0) = ${tr(m * k * k / 2)} ${n * k >= 0 ? '+' : '−'} ${Math.abs(n * k)} = ${v}$`,
        'Doğrusal fonksiyonun integrali bir yamuğun alanıdır: $\\frac{(f(0) + f(k)) \\cdot k}{2}$ ile de hızlıca bulursun.');
    },
    function logaritma() {
      const t = pick([2, 3]), p = R(1, t === 2 ? 4 : 2), q = R(1, t === 2 ? 4 : 2), a = t ** p, b = t ** q;
      return Q('Logaritma',
        `$\\log_{${t}} ${a} + \\log_{${t}} ${b}$ ifadesinin değeri kaçtır?`,
        mc(p + q, [p * q, a + b, p + q + 1, a * b, Math.abs(p - q)]),
        `1. $\\log_a x + \\log_a y = \\log_a (xy)$\n2. $\\log_{${t}} ${a * b} = ${p + q}$ çünkü $${t}^{${p + q}} = ${a * b}$`,
        'Toplam → çarpım, fark → bölüm. Sayıları tabanın kuvveti olarak görmek her şeyi kolaylaştırır.');
    },
    function dizi() {
      const a1 = R(-5, 10), d = R(-4, 6) || 3, n = R(8, 25), an = a1 + (n - 1) * d;
      return Q('Aritmetik dizi',
        `İlk terimi ${a1} ve ortak farkı ${d} olan aritmetik dizinin ${n}. terimi kaçtır?`,
        mc(an, [a1 + n * d, a1 * n + d, an - d, n * d, a1 + (n - 2) * d]),
        `1. $a_n = a_1 + (n − 1)d$\n2. $a_{${n}} = ${a1} + ${n - 1} \\cdot (${d}) = ${an}$`,
        '$n$. terim için $(n − 1)$ kez fark eklenir; "n kez" demek en sık yapılan hatadır.');
    },
    function kalan() {
      const p = R(-6, 6), q = R(-10, 10), r = R(-3, 3) || 2, P = r ** 3 + p * r + q;
      return Q('Polinomlar',
        `$P(x) = x^{3} ${p >= 0 ? '+' : '−'} ${Math.abs(p)}x ${q >= 0 ? '+' : '−'} ${Math.abs(q)}$ polinomunun $(x ${r >= 0 ? '−' : '+'} ${Math.abs(r)})$ ile bölümünden kalan kaçtır?`,
        mc(P, [(-r) ** 3 - p * r + q, q, P - q, r ** 3 + q, p * r + q]),
        `1. Kalan teoremi: $(x − a)$ ile bölümden kalan $P(a)$\n2. $P(${r}) = ${r ** 3} ${p * r >= 0 ? '+' : '−'} ${Math.abs(p * r)} ${q >= 0 ? '+' : '−'} ${Math.abs(q)} = ${P}$`,
        'Bölme yapma! Böleni sıfır yapan değeri polinomda yerine koy.');
    },
    function kokler() {
      const x1 = R(-6, 7), x2 = R(-6, 7), s = x1 + x2, p = x1 * x2, v = x1 * x1 + x2 * x2;
      return Q('İkinci dereceden denklemler',
        `$x^{2} ${-s >= 0 ? '+' : '−'} ${Math.abs(s)}x ${p >= 0 ? '+' : '−'} ${Math.abs(p)} = 0$ denkleminin kökleri $x_1$ ve $x_2$ olduğuna göre $x_1^2 + x_2^2$ kaçtır?`,
        mc(v, [s * s, s * s + 2 * p, s * s - p, p * p, v + 2]),
        `1. $x_1 + x_2 = ${s}$, $x_1 x_2 = ${p}$\n2. $x_1^2 + x_2^2 = (x_1 + x_2)^2 − 2x_1x_2 = ${s * s} − ${2 * p >= 0 ? 2 * p : '(' + 2 * p + ')'} = ${v}$`,
        'Kökleri bulmadan, toplam ve çarpım ile çalış: $ax^2 + bx + c$ için toplam $−b/a$, çarpım $c/a$.');
    },
    function kombinasyon() {
      const n = R(5, 12), r = pick([2, 3]);
      const C = r === 2 ? n * (n - 1) / 2 : n * (n - 1) * (n - 2) / 6, P = r === 2 ? n * (n - 1) : n * (n - 1) * (n - 2);
      return Q('Permütasyon-kombinasyon',
        `${n} kişilik bir sınıftan ${r} kişilik bir temsilci grubu kaç farklı şekilde seçilebilir?`,
        mc(C, [P, n ** r, n * r, C + n, C - n]),
        `1. Sıra önemli değil → kombinasyon\n2. $C(${n}, ${r}) = \\frac{${P}}{${r === 2 ? 2 : 6}} = ${C}$`,
        '"Seçme/grup" → kombinasyon; "sıralama/görev dağıtma" → permütasyon.');
    }
  ];

  // ---------------- GEOMETRİ ----------------
  const geo = [
    function pisagor() {
      const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 12, 15], [6, 8, 10], [12, 16, 20], [20, 21, 29]]);
      return Q('Pisagor',
        `Dik kenar uzunlukları ${a} cm ve ${b} cm olan dik üçgenin hipotenüsü kaç cm'dir?`,
        mc(c, [a + b, c + 1, c - 1, Math.abs(b - a), c + 2]),
        `$c^2 = ${a}^2 + ${b}^2 = ${a * a + b * b} \\Rightarrow c = ${c}$`,
        'Özel üçgenleri ezberle: 3-4-5, 5-12-13, 8-15-17, 7-24-25 ve katları.');
    },
    function aci() {
      let a, b; do { a = R(25, 95); b = R(20, 90); } while (a + b >= 165);
      return Q('Üçgende açılar',
        `Bir ABC üçgeninde A açısı ${a}° ve B açısı ${b}° ise C açısının dış açısı kaç derecedir?`,
        mc(a + b, [180 - a - b, 180 - a, 180 - b, 360 - a - b, a + b + 10]),
        `1. Dış açı, kendisine komşu olmayan iki iç açının toplamıdır.\n2. $${a}° + ${b}° = ${a + b}°$`,
        'Dış açı = komşu olmayan iki iç açının toplamı; C\'yi hesaplamana gerek yok.');
    },
    function dikdortgen() {
      const a = R(3, 15), b = R(2, 14);
      return Q('Dörtgenler',
        `Çevresi ${2 * (a + b)} cm ve bir kenarı ${a} cm olan dikdörtgenin alanı kaç cm²'dir?`,
        mc(a * b, [2 * (a + b) * a / 2, a * (2 * (a + b) - a), (a + b) * a, a * b + a, 2 * a * b]),
        `1. Diğer kenar: $\\frac{${2 * (a + b)}}{2} − ${a} = ${b}$\n2. Alan $= ${a} \\cdot ${b} = ${a * b}$`,
        'Çevreyi 2\'ye bölünce iki kenarın toplamını bulursun.');
    },
    function cember() {
      const r = R(2, 12);
      return Q('Çember ve daire',
        `Çevresi $${2 * r}\\pi$ cm olan dairenin alanı kaç $\\pi$ cm²'dir?`,
        mc(r * r, [2 * r, 4 * r * r, r, r * r * 2, (2 * r) ** 2 / 2]),
        `1. $2\\pi r = ${2 * r}\\pi \\Rightarrow r = ${r}$\n2. Alan $= \\pi r^2 = ${r * r}\\pi$`,
        'Çevre → yarıçap → alan. Önce r\'yi bul.');
    },
    function ikizkenar() {
      const t = 2 * R(10, 70);
      return Q('İkizkenar üçgen',
        `Tepe açısı ${t}° olan ikizkenar üçgenin taban açılarından biri kaç derecedir?`,
        mc((180 - t) / 2, [180 - t, t / 2, 90 - t, (180 + t) / 2, 60]),
        `$\\frac{180° − ${t}°}{2} = ${(180 - t) / 2}°$`,
        'İkizkenar üçgende taban açıları eşittir.');
    },
    function benzerlik() {
      for (let g = 0; g < 100; g++) {
        const ad = R(2, 9), db = R(1, 9), bc = R(4, 30), de = bc * ad / (ad + db);
        if (Number.isInteger(de)) return Q('Benzerlik (Thales)',
          `ABC üçgeninde D noktası [AB], E noktası [AC] üzerinde ve [DE] // [BC]'dir. |AD| = ${ad} cm, |DB| = ${db} cm, |BC| = ${bc} cm olduğuna göre |DE| kaç cm'dir?`,
          mc(de, [bc * ad / db, bc - db, bc * db / (ad + db), de + 1, de - 1]),
          `1. [DE] // [BC] ⇒ ADE ~ ABC (Thales)\n2. $\\frac{|DE|}{|BC|} = \\frac{|AD|}{|AB|} = \\frac{${ad}}{${ad + db}}$\n3. $|DE| = ${bc} \\cdot \\frac{${ad}}{${ad + db}} = ${de}$`,
          'Paralellik gördüğün an benzerlik ara; oran her zaman tepe noktasından ölçülen uzunluklarla kurulur.');
      }
      return pisagor();
    },
    function cokgen() {
      const n = R(5, 12);
      return Q('Çokgenler',
        `Düzgün bir ${n}-genin bir iç açısı kaç derecedir?`,
        mc(Math.round(((n - 2) * 180 / n) * 100) / 100, [360 / n, (n - 2) * 180, 180 - 360 / n + 10, n * 180 / (n - 2), 180 - 360 / n - 10]),
        `1. İç açılar toplamı: $(${n} − 2) \\cdot 180° = ${(n - 2) * 180}°$\n2. Bir iç açı: $${(n - 2) * 180} / ${n} = ${tr((n - 2) * 180 / n)}°$`,
        'Kısa yol: dış açı $360°/n$; iç açı $= 180° − $ dış açı.');
    }
  ];

  // ---------------- FİZİK ----------------
  const fiz = [
    function hiz() {
      const v = R(2, 30), t = R(2, 12);
      return Q('Hareket',
        `Sabit hızla giden bir cisim ${v * t} m yolu ${t} s'de alıyor. Cismin hızı kaç m/s'dir?`,
        mc(v, [v * t * t, t, v + t, v / 2, 2 * v]),
        `$v = \\frac{x}{t} = \\frac{${v * t}}{${t}} = ${v}$ m/s`,
        'Birim kontrolü: m/s istiyorsa metreyi saniyeye böl.');
    },
    function ivme() {
      const v0 = R(0, 10), a = R(1, 6), t = R(2, 8), v = v0 + a * t;
      return Q('İvmeli hareket',
        `${v0} m/s hızla giden bir araç ${t} s boyunca sabit ivmeyle hızlanarak hızını ${v} m/s'ye çıkarıyor. Aracın ivmesi kaç m/s²'dir?`,
        mc(a, [v / t, (v + v0) / t, a * t, v - v0, a + 1]),
        `$a = \\frac{\\Delta v}{\\Delta t} = \\frac{${v} − ${v0}}{${t}} = ${a}$ m/s²`,
        'İvme = hızdaki değişim / süre. Hız-zaman grafiğinde eğime karşılık gelir.');
    },
    function newton() {
      const m = R(2, 20), a = R(1, 8), f = R(0, 1) ? m * a : null;
      if (f !== null) return Q('Newton\'un 2. yasası',
        `Sürtünmesiz yatay düzlemde ${m} kg kütleli cisme ${f} N net kuvvet uygulanıyor. Cismin ivmesi kaç m/s²'dir?`,
        mc(a, [f * m, m, f - m, a + 2, a * 2]),
        `$a = \\frac{F_{net}}{m} = \\frac{${f}}{${m}} = ${a}$ m/s²`, '$F = m \\cdot a$; kuvvet N, kütle kg ise ivme m/s² çıkar.');
      return Q('Newton\'un 2. yasası',
        `${m} kg kütleli bir cisim ${a} m/s² ivmeyle hızlanıyor. Cisme etki eden net kuvvet kaç N'dur?`,
        mc(m * a, [m + a, m / a, m * a * 10, m * a / 2, m * a + m]),
        `$F = m \\cdot a = ${m} \\cdot ${a} = ${m * a}$ N`, '$F = m \\cdot a$ formülündeki üç büyüklükten ikisi verilir, üçüncüsü sorulur.');
    },
    function kinetik() {
      const m = 2 * R(1, 10), v = R(1, 10), e = m * v * v / 2;
      return Q('Enerji',
        `${m} kg kütleli bir cisim ${v} m/s hızla hareket ediyor. Cismin kinetik enerjisi kaç J'dür?`,
        mc(e, [m * v, m * v * v, m * v / 2, e * 2 + m, e / 2]),
        `$E_k = \\frac{1}{2}mv^2 = \\frac{1}{2} \\cdot ${m} \\cdot ${v * v} = ${e}$ J`,
        'Hız 2 katına çıkarsa kinetik enerji 4 katına çıkar; oran sorularında bunu kullan.');
    },
    function potansiyel() {
      const m = R(1, 20), h = R(2, 30), e = m * 10 * h;
      return Q('Enerji',
        `${m} kg kütleli bir cisim yerden ${h} m yüksekliğe çıkarılıyor. Cismin yere göre potansiyel enerjisi kaç J'dür? ($g = 10$ m/s²)`,
        mc(e, [m * h, e / 2, e * 2, m * 10 + h, e + 100]),
        `$E_p = mgh = ${m} \\cdot 10 \\cdot ${h} = ${e}$ J`, 'Potansiyel enerji yükseklikle doğru orantılıdır.');
    },
    function ohm() {
      const I = R(1, 6), r1 = R(2, 10), r2 = R(2, 10), V = I * (r1 + r2);
      return Q('Elektrik devreleri',
        `${r1} Ω ve ${r2} Ω'luk iki direnç seri bağlanıp ${V} V'luk bir üretece bağlanıyor. Devreden geçen akım kaç A'dir?`,
        mc(I, [V / r1, V / r2, V * (r1 + r2), I + 1, I * 2]),
        `1. Seri bağlamada $R_{eş} = ${r1} + ${r2} = ${r1 + r2}$ Ω\n2. $I = \\frac{V}{R_{eş}} = \\frac{${V}}{${r1 + r2}} = ${I}$ A`,
        'Seride akım her yerde aynıdır; paralelde gerilim aynıdır.');
    },
    function dusme() {
      const t = R(1, 6), h = 5 * t * t;
      return Q('Serbest düşme',
        `Yerden ${h} m yükseklikten serbest bırakılan bir cisim kaç saniyede yere düşer? (Hava direnci önemsiz, $g = 10$ m/s²)`,
        mc(t, [h / 10, Math.sqrt(h), 2 * t, t + 1, h / 5]),
        `$h = \\frac{1}{2}gt^2 \\Rightarrow ${h} = 5t^2 \\Rightarrow t^2 = ${t * t} \\Rightarrow t = ${t}$ s`,
        '$g = 10$ iken düşme yolları 1. saniye 5 m, 2. saniye 15 m, 3. saniye 25 m… (5\'in tek katları).');
    },
    function dalga() {
      const f = R(2, 20), l = R(1, 10);
      return Q('Dalgalar',
        `Frekansı ${f} Hz ve dalga boyu ${l} m olan bir dalganın yayılma hızı kaç m/s'dir?`,
        mc(f * l, [f / l, l / f, f + l, f * l * 2, f * l / 2]),
        `$v = \\lambda \\cdot f = ${l} \\cdot ${f} = ${f * l}$ m/s`,
        'Dalganın hızı ortama bağlıdır; frekans kaynağa bağlıdır. Ortam değişince frekans değişmez.');
    },
    function yogunluk() {
      const d = pick([0.8, 1, 2, 2.5, 3, 4, 5, 8]), V = pick([10, 20, 40, 50, 100, 200]), m = d * V;
      return Q('Madde ve özellikleri',
        `Kütlesi ${tr(m)} g ve hacmi ${V} cm³ olan bir maddenin özkütlesi kaç g/cm³'tür?`,
        mc(d, [V / m, m * V, d * 2, d + 1, d / 2], tr),
        `$d = \\frac{m}{V} = \\frac{${tr(m)}}{${V}} = ${tr(d)}$ g/cm³`,
        'Özkütle maddenin ayırt edici özelliğidir; parçaya bölmek özkütleyi değiştirmez.');
    },
    function momentum() {
      const m = R(2, 20), v = R(2, 15);
      return Q('Momentum',
        `${m} kg kütleli bir cisim ${v} m/s hızla hareket ediyor. Cismin momentumunun büyüklüğü kaç kg·m/s'dir?`,
        mc(m * v, [m * v * v / 2, m + v, m / v, m * v * 2, m * v + v]),
        `$p = m \\cdot v = ${m} \\cdot ${v} = ${m * v}$ kg·m/s`,
        'Momentum vektöreldir; çarpışmada toplam momentum korunur.');
    }
  ];

  // ---------------- KİMYA ----------------
  const BILESIK = [['H₂O', 18], ['CO₂', 44], ['NaOH', 40], ['CH₄', 16], ['O₂', 32], ['NH₃', 17], ['CaCO₃', 100], ['HCl', 36.5], ['N₂', 28], ['SO₃', 80]];
  const ATOM = [['C', 6, 12], ['O', 8, 16], ['Na', 11, 23], ['Mg', 12, 24], ['Al', 13, 27], ['P', 15, 31], ['S', 16, 32], ['Ca', 20, 40], ['Fe', 26, 56], ['K', 19, 39]];
  const kim = [
    function mol() {
      const [f, M] = pick(BILESIK), n = pick([0.5, 1, 1.5, 2, 2.5, 3, 4]), m = n * M;
      return Q('Mol kavramı',
        `${tr(m)} g ${f} kaç moldür? (${f}: ${tr(M)} g/mol)`,
        mc(n, [m * M, M / m, n * 2, n + 1, n / 2], tr, { pos: true, step: 0.5 }),
        `$n = \\frac{m}{M} = \\frac{${tr(m)}}{${tr(M)}} = ${tr(n)}$ mol`,
        'Mol her şeyin merkezi: kütle, tanecik sayısı ve gaz hacmi hep mol üzerinden birbirine çevrilir.');
    },
    function gazHacim() {
      const n = pick([0.25, 0.5, 1, 1.5, 2, 3]), V = n * 22.4;
      return Q('Gazlar',
        `Normal koşullarda ${tr(n)} mol ideal gaz kaç litre hacim kaplar?`,
        mc(V, [n * 24.5, 22.4 / n, n * 11.2, V * 2, V + 22.4], tr, { pos: true, step: 5.6 }),
        `NK'da 1 mol gaz 22,4 L: $${tr(n)} \\cdot 22,4 = ${tr(V)}$ L`,
        'Normal koşullar (0 °C, 1 atm) 22,4 L; oda koşulları (25 °C, 1 atm) 24,5 L. Soruda hangisi olduğuna dikkat et.');
    },
    function yuzde() {
      const tuz = pick([10, 20, 25, 30, 40, 50]), su = pick([40, 60, 75, 90, 150, 160, 200]);
      const p = tuz * 100 / (tuz + su);
      if (!Number.isInteger(p * 10)) return yuzde();
      return Q('Çözeltiler',
        `${tuz} g tuz ${su} g suda çözülerek hazırlanan çözeltinin kütlece yüzde derişimi kaçtır?`,
        mc(p, [tuz * 100 / su, tuz + su, p * 2, 100 - p, p + 5], tr, { pos: true }),
        `$\\%\\,= \\frac{m_{çözünen}}{m_{çözelti}} \\cdot 100 = \\frac{${tuz}}{${tuz + su}} \\cdot 100 = ${tr(p)}$`,
        'Paydada çözücü değil, ÇÖZELTİ (çözünen + çözücü) vardır.');
    },
    function molarite() {
      const n = pick([0.1, 0.2, 0.5, 1, 2]), V = pick([0.25, 0.5, 1, 2]), M = n / V;
      return Q('Derişim (molarite)',
        `${tr(n)} mol NaOH suda çözülerek ${tr(V * 1000)} mL çözelti hazırlanıyor. Çözeltinin molar derişimi kaç M'dir?`,
        mc(M, [n * V, n / (V * 1000), M * 2, M / 2, n], tr, { pos: true }),
        `1. Hacmi litreye çevir: ${tr(V * 1000)} mL = ${tr(V)} L\n2. $M = \\frac{n}{V} = \\frac{${tr(n)}}{${tr(V)}} = ${tr(M)}$ M`,
        'Molaritede hacim mutlaka LİTRE olmalı; mL veriliyorsa 1000\'e böl.');
    },
    function notron() {
      const [s, Z, A] = pick(ATOM);
      return Q('Atomun yapısı',
        `Atom numarası ${Z}, kütle numarası ${A} olan ${s} atomunun nötron sayısı kaçtır?`,
        mc(A - Z, [A + Z, Z, A, A - Z + 1, 2 * Z]),
        `Nötron = kütle no − atom no = $${A} − ${Z} = ${A - Z}$`,
        'Kütle numarası = proton + nötron; atom numarası = proton sayısı.');
    },
    function atomSayisi() {
      const [f, at] = pick([['H₂O', 3], ['CO₂', 3], ['CH₄', 5], ['NH₃', 4], ['C₂H₆', 8], ['H₂SO₄', 7], ['C₆H₁₂O₆', 24]]), n = pick([1, 2, 3, 0.5]);
      return Q('Mol kavramı',
        `${tr(n)} mol ${f} molekülünde toplam kaç mol atom bulunur?`,
        mc(n * at, [at, n, n * at * 2, n + at, n * (at - 1)], tr, { pos: true }),
        `Bir ${f} molekülünde ${at} atom var: $${tr(n)} \\cdot ${at} = ${tr(n * at)}$ mol atom`,
        'Formüldeki alt indisleri topla, mol sayısıyla çarp.');
    }
  ];

  // ---------------- BİYOLOJİ (kontrol edilmiş sabit sorular) ----------------
  const B = (soru, dogru, yanlis, cozum, konu) => () => Q(konu, soru, mc(dogru, yanlis, x => x), cozum, 'Bilgi sorularında önce kesin yanlış olanları ele; kalan iki şık arasında kökteki anahtar kelimeye dön.');
  const bio = [
    B('Hücrede protein sentezinin gerçekleştiği organel hangisidir?', 'Ribozom', ['Lizozom', 'Golgi cisimciği', 'Sentrozom', 'Koful'], 'Proteinler ribozomlarda, mRNA\'daki şifreye göre amino asitlerin birleşmesiyle sentezlenir.', 'Hücre'),
    B('Hücrede ATP\'nin büyük kısmının üretildiği organel hangisidir?', 'Mitokondri', ['Ribozom', 'Golgi cisimciği', 'Lizozom', 'Endoplazmik retikulum'], 'Oksijenli solunumun Krebs döngüsü ve elektron taşıma sistemi mitokondride gerçekleşir; ATP\'nin çoğu burada üretilir.', 'Hücre'),
    B('Fotosentezin gerçekleştiği organel hangisidir?', 'Kloroplast', ['Mitokondri', 'Ribozom', 'Lizozom', 'Sentrozom'], 'Klorofil içeren kloroplastlar ışık enerjisini kimyasal bağ enerjisine dönüştürür.', 'Hücre'),
    B('Aşağıdakilerden hangisi DNA\'da bulunup RNA\'da bulunmaz?', 'Timin', ['Urasil', 'Adenin', 'Guanin', 'Sitozin'], 'DNA\'da timin, RNA\'da timin yerine urasil bulunur. A, G ve C her ikisinde de vardır.', 'Nükleik asitler'),
    B('Bir DNA molekülünde adenin bazı hangi bazla eşleşir?', 'Timin', ['Guanin', 'Sitozin', 'Urasil', 'Adenin'], 'DNA\'da A–T (2 hidrojen bağı), G–C (3 hidrojen bağı) eşleşir.', 'Nükleik asitler'),
    B('2n = 46 kromozomlu bir insan hücresinden mayozla oluşan her bir gamette kaç kromozom bulunur?', '23', ['46', '92', '12', '22'], 'Mayozda kromozom sayısı yarıya iner: 2n = 46 → n = 23.', 'Hücre bölünmeleri'),
    B('2n = 46 kromozomlu bir hücre mitozla bölündüğünde oluşan yavru hücrelerin her birinde kaç kromozom bulunur?', '46', ['23', '92', '44', '48'], 'Mitozda kromozom sayısı korunur; yavru hücreler ana hücreyle aynı (2n = 46) kromozom sayısına sahiptir.', 'Hücre bölünmeleri'),
    B('Enzimler için aşağıdakilerden hangisi yanlıştır?', 'Tepkimeden değişerek çıkarlar', ['Protein yapıdadırlar', 'Aktivasyon enerjisini düşürürler', 'Substrata özgüdürler', 'Sıcaklık ve pH\'tan etkilenirler'], 'Enzimler tepkimeden değişmeden çıkar ve tekrar tekrar kullanılabilir.', 'Enzimler'),
    B('Aşağıdaki kan gruplarından hangisi genel verici olarak bilinir?', '0 Rh(−)', ['AB Rh(+)', 'A Rh(+)', 'B Rh(−)', 'AB Rh(−)'], '0 Rh(−) kanın alyuvarlarında A, B ve Rh antijeni bulunmadığından genel verici kabul edilir.', 'Dolaşım sistemi'),
    B('İnsanda oksijenli kanı vücuda pompalayan kalp odacığı hangisidir?', 'Sol karıncık', ['Sağ karıncık', 'Sol kulakçık', 'Sağ kulakçık', 'Aort'], 'Sol karıncık oksijenli kanı aort atardamarıyla tüm vücuda pompalar.', 'Dolaşım sistemi'),
    B('Aşağıdakilerden hangisi prokaryot bir canlıdır?', 'Bakteri', ['Maya mantarı', 'Amip', 'Öglena', 'Paramesyum'], 'Bakterilerde zarla çevrili çekirdek ve zarlı organel yoktur; prokaryottur. Diğerleri ökaryottur.', 'Canlıların sınıflandırılması'),
    B('Bitkilerde su ve minerallerin kökten yapraklara taşınmasını sağlayan doku hangisidir?', 'Odun borusu (ksilem)', ['Soymuk borusu (floem)', 'Epidermis', 'Kambiyum', 'Parankima'], 'Ksilem su ve mineralleri kökten yukarı taşır; floem ise fotosentez ürünlerini taşır.', 'Bitki biyolojisi'),
    B('Aşağıdakilerden hangisi insanda sindirime uğramadan kana geçebilir?', 'Glikoz', ['Nişasta', 'Protein', 'Yağ', 'Laktoz'], 'Glikoz bir monosakkarittir; yapı taşı olduğu için doğrudan emilir. Diğerleri önce sindirilmelidir.', 'Sindirim sistemi'),
    B('Ekosistemde üretici canlılara örnek hangisidir?', 'Yeşil bitkiler', ['Mantarlar', 'Otçul hayvanlar', 'Ayrıştırıcı bakteriler', 'Etçil hayvanlar'], 'Üreticiler fotosentez (ya da kemosentez) ile kendi besinini üretir; yeşil bitkiler bunun en yaygın örneğidir.', 'Ekoloji'),
    B('Aşağıdaki biyomoleküllerden hangisinin yapı birimi amino asittir?', 'Protein', ['Karbonhidrat', 'Yağ', 'DNA', 'Vitamin'], 'Proteinler, amino asitlerin peptit bağlarıyla birleşmesinden oluşur.', 'Biyomoleküller'),
    B('Hücre zarının temel yapısını oluşturan molekül hangisidir?', 'Fosfolipit', ['Selüloz', 'Nişasta', 'Kitin', 'Glikojen'], 'Hücre zarı, proteinlerin yerleştiği fosfolipit çift tabakadan oluşur (akıcı mozaik model).', 'Hücre'),
    B('Aşağıdakilerden hangisi kalıtsal bir hastalıktır?', 'Hemofili', ['Grip', 'Tüberküloz', 'Sıtma', 'Tetanoz'], 'Hemofili X kromozomuna bağlı çekinik kalıtılan bir hastalıktır; diğerleri mikroorganizmalarla bulaşır.', 'Kalıtım'),
    B('Mendel\'in bezelyelerle yaptığı çaprazlamada Aa × Aa sonucunda çekinik fenotipli bireylerin oranı nedir?', '1/4', ['1/2', '3/4', '0', '1'], 'Aa × Aa → AA, Aa, Aa, aa. Yalnızca aa çekinik fenotiplidir: 1/4.', 'Kalıtım')
  ];

  const BANK = {
    TYT: { Matematik: tytMat, Geometri: geo, Fizik: fiz, Kimya: kim, Biyoloji: bio },
    AYT: { Matematik: aytMat, Geometri: geo, Fizik: fiz, Kimya: kim, Biyoloji: bio }
  };

  // n adet soru üretir; aynı türün art arda gelmesini engeller
  function uret(sinav, ders, n) {
    const gens = (BANK[sinav] || BANK.TYT)[ders] || tytMat;
    const order = []; let pool = [];
    while (order.length < n) { if (!pool.length) pool = sh(gens.slice()); order.push(pool.pop()); }
    return order.map(g => g());
  }
  // Konu listesi (arayüzde göstermek için)
  window.OPHEL_BANK = { uret, BANK, mc };
})();

// Hızlı başla düğmelerinin hazır cevapları (yapay zekayı beklemeden anında gösterilir)
window.OPHEL_HAZIR = {
'TYT problemlerinde hızlanmak için taktikler ver': String.raw`### TYT problemlerinde hızlanmanın 6 yolu

1. **İki tur yöntemi:** İlk turda kısa ve bildiğin soruları topla. 1,5 dakikayı geçen soruyu işaretle, geç. İkinci turda geri dön.
2. **Şıklardan geri git:** Yaş, işçi, karışım problemlerinde şıkkı yerine koymak denklem kurmaktan hızlıdır. Ortadaki şıktan (C) başla; sonuç büyük çıktıysa küçük şıklara, küçük çıktıysa büyüklere git.
3. **Sayı ver:** "Her $x$ için" ya da harfli ifadelerde $x = 0, 1, 2$ gibi kolay sayılar ver, şıkları ele.
4. **Oranı $k$ ile yaz:** $\frac{a}{b} = \frac{3}{5}$ gördüğün an $a = 3k$, $b = 5k$ yaz.
5. **Yüzdelerde çarpan kullan:** %20 artış = $\times 1{,}2$, %25 indirim = $\times 0{,}75$. Art arda yüzdeleri toplama, çarp.
6. **Kökü işaretle:** "en az", "en çok", "kaç dakika", "kaç fazla" kelimelerinin altını çiz. TYT'de puan kaybının büyük kısmı soruyu yanlış okumaktan gelir.

### Kısa yollar
- İki kişi birlikte iş: $\frac{a \cdot b}{a + b}$
- Karşılıklı hareket: hızlar toplanır; aynı yönde takip: hızlar çıkarılır.
- Ortalama sorusu: hemen **toplama** geç (toplam = ortalama × adet).

👉 Denemek ister misin? **Soru üret → Anında** bölümünden TYT Matematik seç, 5 soruyu süre tutarak çöz.`,

'Türev konusunu sıfırdan anlat': String.raw`### Türev nedir?
Türev, bir fonksiyonun **o anda ne kadar hızlı değiştiğini** söyler. Grafikte bir noktadaki **teğetin eğimidir**.

$$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$

### Bilmen gereken kurallar
- Sabitin türevi $0$: $(5)' = 0$
- Kuvvet kuralı: $(x^n)' = n \cdot x^{n-1}$, örn. $(x^3)' = 3x^2$
- Sabitle çarpım: $(5x^2)' = 10x$
- Toplam: her terimin türevini ayrı al.
- Çarpım: $(f \cdot g)' = f'g + fg'$
- Bölüm: $\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^2}$
- Zincir: $(f(g(x)))' = f'(g(x)) \cdot g'(x)$

### Örnek
$f(x) = 2x^3 - 4x + 1$ için $f'(2)$?
1. $f'(x) = 6x^2 - 4$
2. $f'(2) = 6 \cdot 4 - 4 = 20$

### Türev ne işe yarar?
- $f'(x) > 0$ → fonksiyon **artan**, $f'(x) < 0$ → **azalan**
- $f'(x) = 0$ olan noktalar → **ekstremum adayları** (yerel max/min)
- Teğet denklemi: $y - f(a) = f'(a)(x - a)$

**Dikkat:** Önce türevi al, sonra sayıyı yerine koy. Tersini yaparsan sabitin türevini alıp 0 bulursun.

👉 Şimdi sen dene: $f(x) = x^3 - 3x^2 + 5$ fonksiyonunun $f'(x) = 0$ yaptığı $x$ değerlerini bul. Cevabını bana yaz.`,

'Mol kavramını örnekle anlat': String.raw`### Mol nedir?
Mol, kimyacının "düzinesi"dir: **1 mol = $6{,}02 \cdot 10^{23}$ tane** tanecik (Avogadro sayısı, $N_A$).

### Hepsini bağlayan formül
$$n = \frac{m}{M} = \frac{N}{N_A} = \frac{V}{22{,}4}\ \text{(NK'da gaz)}$$
- $n$: mol sayısı, $m$: kütle (g), $M$: mol kütlesi (g/mol)
- $N$: tanecik sayısı, $V$: gaz hacmi (L)

### Örnek
**88 g CO₂ için:** ($C = 12$, $O = 16$)
1. $M = 12 + 2 \cdot 16 = 44$ g/mol
2. $n = \frac{88}{44} = 2$ mol
3. Molekül sayısı: $2 \cdot N_A$
4. NK'da hacim: $2 \cdot 22{,}4 = 44{,}8$ L
5. Toplam atom: her CO₂'de 3 atom → $2 \cdot 3 = 6$ mol atom

### Sık yapılan hatalar
- NK (0 °C) 22,4 L; **oda koşulu (25 °C) 24,5 L**. Soruyu oku!
- "Atom sayısı" ile "molekül sayısı"nı karıştırma.

👉 Sen dene: 36 g H₂O kaç moldür, kaç mol atom içerir? ($H = 1$, $O = 16$)`,

'Geometride yardımcı çizgi nasıl çizilir?': String.raw`### Yardımcı çizgi için 6 altın kural

1. **Dik indir:** Bir noktadan kenara dik indirmek dik üçgen yaratır. Pisagor ve özel üçgenler devreye girer.
2. **Paralel çiz:** Bir doğruya paralel çizmek **benzer üçgenler** (Thales) ya da yöndeş/iç ters açılar verir.
3. **Eşit uzunlukları birleştir:** İki eşit kenarın uçlarını birleştirmek **ikizkenar üçgen** oluşturur.
4. **Orta noktaları birleştir:** İki kenarın orta noktalarını birleştiren doğru, üçüncü kenara paraleldir ve onun **yarısı** kadardır.
5. **Çemberde merkeze git:** Merkezden teğet noktasına çizilen yarıçap teğete **diktir**. Merkezden kirişe dik çizgi, kirişi **iki eşit** parçaya böler.
6. **Açıyı tamamla:** 30°, 45°, 60° görüyorsan o açıyı içeren **özel dik üçgeni** tamamla.

### Özel üçgenler
- 30-60-90 → kenarlar $1 : \sqrt{3} : 2$
- 45-45-90 → kenarlar $1 : 1 : \sqrt{2}$
- Pisagor üçlüleri: 3-4-5, 5-12-13, 8-15-17

**Taktik:** Şekli büyük ve kendin yeniden çiz. ÖSYM şekilleri ölçekli değildir; göze güvenme, verilenle çalış.`,

'Fizikte grafik sorularını nasıl okurum?': String.raw`### Grafik okumanın anahtarı: Eğim ve alan

| Grafik | Eğim (dikliği) | Altında kalan alan |
|---|---|---|
| Konum – zaman | **Hız** | — |
| Hız – zaman | **İvme** | **Yer değiştirme** |
| İvme – zaman | — | **Hız değişimi** |
| Kuvvet – yol | — | **İş** |
| Kuvvet – zaman | — | **İtme (momentum değişimi)** |

### Adım adım
1. Önce **eksenlere** bak: hangi büyüklük, hangi birim?
2. Soru eğimi mi soruyor, alanı mı? Tabloya göre karar ver.
3. Hız–zaman grafiğinde **eksenin altında kalan alan** ters yönde gidildiğini gösterir.
4. Doğru yatay ise: konum-zamanda **durgun**, hız-zamanda **sabit hız** demektir.

### Örnek
Hız–zaman grafiğinde hız 4 s içinde 0'dan 20 m/s'ye doğrusal artıyor.
- İvme $= \frac{20 - 0}{4} = 5$ m/s²
- Yol $= \frac{4 \cdot 20}{2} = 40$ m (üçgenin alanı)

**Taktik:** Grafik sorularında formül yazmadan önce "eğim mi, alan mı?" diye sor.`,

'Deneme sonrası yanlışlarımı nasıl analiz etmeliyim?': String.raw`### Deneme analizi: 20 dakikalık sistem

**1. Hemen sınıflandır.** Her yanlışı ve boşu 4 türden birine koy:
- 🧠 **Bilgi eksiği:** konuyu bilmiyorum
- ✏️ **İşlem hatası:** biliyordum, hesapta kaydım
- 👀 **Dikkat:** soruyu yanlış okudum ("değildir"i kaçırdım)
- ⏱️ **Süre:** zaman yetmedi

**2. Türüne göre ilaç uygula.**
- Bilgi eksiği → o konudan konu tekrarı + 20 soru
- İşlem hatası → bulduğun sonucu yerine koyup kontrol etmeyi alışkanlık yap
- Dikkat → kökteki olumsuz ifadeleri daire içine al
- Süre → iki tur yöntemi, uzun soruyu sona bırak

**3. Yanlış defterine yaz.** Soruyu, doğru çözümü ve "neden yanlış yaptım" cümlesini kaydet. ophel.ai'de **Notlar → Yanlış defteri** bunun için var. Soru üret'te yanlış yaptığın sorular oraya kendiliğinden düşer.

**4. 1 gün, 1 hafta, 1 ay sonra tekrar çöz.** Yanlış defterindeki soruları tekrar çözemiyorsan konu hâlâ oturmamış demektir.

**5. Netini değil, hata türlerini takip et.** "Bu hafta dikkat hatam 6'dan 2'ye indi" gibi bir hedef, net hedefinden daha kontrol edilebilirdir.`,

'Motivasyonum düştü, ne yapmalıyım?': String.raw`Bu çok normal ve sadece sana olmuyor. YKS uzun bir maraton; motivasyon dalgalanır. Önemli olan, motivasyon yokken de devam edebilecek küçük bir sistemin olması.

### Şimdi, bugün yapabileceklerin
1. **Çıtayı düşür:** "3 saat çalışacağım" deme. "Sadece 1 pomodoro (25 dk)" de. Başlamak en zor kısımdır; başlayınca devam etmek kolaylaşır.
2. **Telefonu başka odaya koy.** Odak çoğu zaman irade değil, ortam meselesidir.
3. **Kolay bir zafer al:** Sevdiğin bir dersten 10 kolay soru çöz. Başarma hissi motivasyon üretir.
4. **Nedenini hatırla:** Hangi bölümü, hangi şehri, nasıl bir hayatı istiyorsun? Bir kâğıda yaz, masana as.

### Bu hafta
- Uykunu düzenle (7–8 saat). Yorgun beyin her şeyi daha zor gösterir.
- Haftada bir gün tam dinlen; suçluluk duymadan.
- Kendini dünkü hâlinle kıyasla, sosyal medyadaki "günde 14 saat" paylaşımlarıyla değil.

> "Hiçbir büyük şey birdenbire oluşmaz." — Epiktetos

Uzun süredir her şeyden keyif alamıyorsan, uykun ya da iştahın belirgin şekilde bozulduysa bunu bir yakınınla, rehber öğretmeninle ya da bir uzmanla konuşmak çok iyi gelir. Bu bir zayıflık değil, kendine iyi bakmaktır.

👉 Hadi şimdi **Çalışma odası**'na geç ve tek bir 25 dakikalık blok başlat. Sadece bir tane.`
};
