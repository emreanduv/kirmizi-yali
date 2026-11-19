/* Kırmızı Yalı — piksel cilası (Çizim Planı H1, 1.4.0)
   Piksel kimliği korunur: bütün efektler 320×200 mantıksal tuvalde, Bayer titreşimiyle, tam piksel çizilir.
   1) Netlik: ekrandaki tuval cihaz pikselinde; sahne önce tamsayı katına keskin büyütülür, sonra ekrana yumuşak küçültülür
      ("keskin bilinear"): pikseller eşit boyda, titreşim desenleri hareli görünmez.
   2) Su yansıması: Boğaz ve sarnıç suyunda kıyı/sütun yansıması, satır satır dalgalanır.
   3) Fener ışığı: titrek, sıcak, titreşimli hale (sokak feneri, cumba, elindeki lamba); ay ışığı soğuk.
   4) Sis: yerde süzülen titreşimli sis şeritleri (üçüncü gece rıhtım yoğun).
   5) Yağmur: ikinci gece açık havada çisenti; taşta sıçrayan damla, suda halka.
   Oyun mantığı, oda ölçüleri ve dokunma alanları değişmez. */
'use strict';
(function () {
  const app = $('app');

  /* ---------- 1) Netlik ---------- */
  const ara = document.createElement('canvas'); const ag = ara.getContext('2d');
  let kat = 0, yatay = false;
  function yerlesim() {
    // Yan çevrilmiş kısa ekranda sahne solda, metin ve cep sağda (sahne ekrandan taşmasın)
    const kisa = innerWidth > innerHeight && innerHeight < 560;
    if (kisa !== yatay) { yatay = kisa; app.classList.toggle('yan', kisa); }
    if (kisa) {
      const bar = app.querySelector('.bar'), st = getComputedStyle(app);
      const h = app.clientHeight - bar.offsetHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom) - parseFloat(st.rowGap || 0) - 6;
      const w = Math.min(h * 1.6, app.clientWidth * 0.64);
      cv.style.width = Math.floor(w) + 'px'; cv.style.height = Math.floor(w / 1.6) + 'px';
    } else { cv.style.width = ''; cv.style.height = ''; }
  }
  function boyut() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(4, devicePixelRatio || 1);
    const w = Math.max(W, Math.round(r.width * dpr)), h = Math.max(H, Math.round(r.height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const k = Math.max(1, Math.ceil(w / W));
    if (k !== kat) { kat = k; ara.width = W * k; ara.height = H * k; }
  }
  let olcuBekle = true;
  function olcu() { olcuBekle = true; }
  addEventListener('resize', olcu); addEventListener('orientationchange', () => { olcu(); setTimeout(olcu, 250); setTimeout(olcu, 700); });
  if (window.ResizeObserver) new ResizeObserver(olcu).observe(app);
  function goster() {
    if (olcuBekle) { olcuBekle = false; yerlesim(); boyut(); }
    if (cv.width === W * kat && cv.height === H * kat) { ekran.imageSmoothingEnabled = false; ekran.drawImage(ek, 0, 0, cv.width, cv.height); return; }
    ag.imageSmoothingEnabled = false; ag.drawImage(ek, 0, 0, ara.width, ara.height);
    ekran.imageSmoothingEnabled = true; ekran.imageSmoothingQuality = 'high';
    ekran.drawImage(ara, 0, 0, cv.width, cv.height);
  }

  /* ---------- yardımcılar ---------- */
  const bayer = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
  // Titreşimli ışık lekesi: merkezden dışa sönen, 3 basamaklı piksel hale (önbellekli)
  const HALE = {};
  function haleDoku(r, renk) {
    const a = r + ':' + renk; if (HALE[a]) return HALE[a];
    const c = document.createElement('canvas'), n = r * 2 + 1; c.width = n; c.height = n;
    const g = c.getContext('2d'), id = g.createImageData(n, n), d = id.data, [cr, cg, cb] = rgb(renk);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const q = Math.hypot(x - r, y - r) / r; if (q >= 1) continue;
      const v = (1 - q) * (1 - q) * 3, lv = Math.min(3, Math.floor(v + bayer(x, y))) / 3; if (!lv) continue;
      const o = (y * n + x) * 4; d[o] = cr * lv; d[o + 1] = cg * lv; d[o + 2] = cb * lv; d[o + 3] = 255;
    }
    g.putImageData(id, 0, 0); return HALE[a] = c;
  }
  function isikHale(x, y, r, renk, guc) {
    r = Math.round(r); const c = haleDoku(r, renk);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(0, Math.min(1, guc));
    ctx.drawImage(c, Math.round(x) - r, Math.round(y) - r); ctx.restore();
  }
  const titrek = (t, p = 0) => 0.82 + Math.sin(t * 9.1 + p) * 0.08 + Math.sin(t * 23.7 + p * 2) * 0.05 + (Math.sin(t * 3.3 + p) > 0.97 ? -0.25 : 0);

  /* ---------- 2) Su yansıması ---------- */
  // kaynak: suyun hemen üstündeki satırlar; hedef: su (ayna gibi ters, satır satır dalgalı, derinde söner)
  const YANSIMA = {
    rihtim: { su: 77, boy: 34, x0: 0, x1: 196, guc: 0.42 },
    final: { su: 77, boy: 40, x0: 0, x1: 196, guc: 0.5 },
    kayikhane: { su: 77, boy: 36, x0: 92, x1: 248, guc: 0.4 },
    sarnic: { su: 118, boy: 50, x0: 0, x1: 320, guc: 0.34 }
  };
  const yb = document.createElement('canvas'), ybg = yb.getContext('2d');
  function yansima(o, t) {
    const y = YANSIMA[o.id]; if (!y) return;
    const kaynak = arkaPlan(o), w = y.x1 - y.x0, boy = y.boy;
    if (yb.width !== 320 || yb.height !== 64) { yb.width = 320; yb.height = 64; }
    ybg.clearRect(0, 0, 320, 64); ybg.drawImage(kaynak, 0, y.su - boy, 320, boy, 0, 0, 320, boy);
    ctx.save(); ctx.beginPath(); ctx.rect(y.x0, y.su, w, boy); ctx.clip();
    for (let d = 0; d < boy; d++) {
      const kaynakSatir = boy - 1 - Math.floor(d * 0.92); if (kaynakSatir < 0) break;
      const dalga = Math.round(Math.sin(t * 1.9 + d * 0.55) * (0.6 + d * 0.07) + Math.sin(t * 0.7 + d * 0.21));
      const a = y.guc * (1 - d / boy);
      // satır arası boşluk: suyun yatay çizgisi (ışık kırılması)
      if ((d + Math.floor(t * 3)) % 7 === 3) continue;
      ctx.globalAlpha = a; ctx.drawImage(yb, y.x0, kaynakSatir, w, 1, y.x0 + dalga, y.su + d, w, 1);
    }
    ctx.restore();
  }

  /* ---------- 3) Fener ve ay ışığı ---------- */
  const FENER = {
    rihtim: (t) => {
      if (G.gece === 3) isikHale(104, 92, 34, '#7a6a48', 0.55 * titrek(t)); // siste ışık dağılır
      isikHale(104, 92, 22, '#ffcf70', 0.42 * titrek(t)); isikHale(104, 146, 26, '#6a5020', 0.35 * titrek(t, 1));
      isikHale(261, 64, 18, '#a87830', 0.28 * titrek(t, 2)); // cumbadaki titrek ışık
      // fener camının etrafında pervane
      for (let i = 0; i < 2; i++) { const a = t * (3 + i) + i * 2; R(ctx, 104 + Math.cos(a) * (7 + i * 3), 90 + Math.sin(a * 1.3) * 5, 1, 1, '#fff4c8'); }
    },
    final: (t) => { const e = G.F.finalT ? simdi() - G.F.finalT : 0, gy = Math.max(46, 78 - e * 1.6); isikHale(150, gy, 46, '#ff9a50', 0.35); isikHale(150, gy, 24, '#ffe0a0', 0.4); },
    bahce: (t) => isikHale(196, 18, 30, '#3a3a78', 0.5),
    kuyu: (t) => isikHale(250, 26, 30, '#3a3a78', 0.5),
    hazire: (t) => isikHale(70, 30, 40, '#3a3a78', 0.55)
  };
  // karanlık odalarda: elindeki lamba sıcak, öteki (ay) ışıkları soğuk
  function isik(l, t) {
    l.isiklar.forEach((s, i) => {
      if (i === 0) { isikHale(s.x, s.y, s.r * 0.42, '#ffb050', 0.34 * titrek(t)); isikHale(s.x, s.y, s.r * 0.16, '#fff0b0', 0.3 * titrek(t, 3)); }
      else isikHale(s.x, s.y, Math.min(60, s.r * 0.5), '#4a5ab8', 0.3);
    });
  }

  /* ---------- 4) Sis ---------- */
  const SIS_W = 480, SIS_H = 40, SIS = {};
  function sisDoku(renk, yog) {
    const a = renk + yog; if (SIS[a]) return SIS[a];
    const c = document.createElement('canvas'); c.width = SIS_W; c.height = SIS_H;
    const g = c.getContext('2d'), id = g.createImageData(SIS_W, SIS_H), d = id.data, [cr, cg, cb] = rgb(renk), TP = Math.PI * 2 / SIS_W;
    for (let y = 0; y < SIS_H; y++) for (let x = 0; x < SIS_W; x++) {
      // dikişsiz (480'de dönen) yumuşak gürültü; şeridin üstü ve altı söner
      const n = 0.5 + 0.22 * Math.sin(x * TP * 2 + y * 0.09) + 0.16 * Math.sin(x * TP * 5 + 1.3 + y * 0.21) + 0.12 * Math.sin(x * TP * 11 + 2.1 - y * 0.3);
      const kenar = Math.sin(Math.PI * y / (SIS_H - 1));
      const v = n * kenar * yog * 3, lv = Math.min(3, Math.floor(v + bayer(x, y)));
      if (!lv) continue; const o = (y * SIS_W + x) * 4; d[o] = cr; d[o + 1] = cg; d[o + 2] = cb; d[o + 3] = [0, 70, 120, 160][lv];
    }
    g.putImageData(id, 0, 0); return SIS[a] = c;
  }
  function sisSerit(t, y, hiz, renk, yog, alfa, kay = 0) {
    const c = sisDoku(renk, yog), x = -(((t * hiz + kay) % SIS_W) + SIS_W) % SIS_W;
    ctx.globalAlpha = alfa; ctx.drawImage(c, Math.round(x), Math.round(y)); ctx.drawImage(c, Math.round(x) + SIS_W, Math.round(y)); ctx.globalAlpha = 1;
  }
  const SISLER = {
    rihtim: t => G.gece === 3
      ? (sisSerit(t, 98, 5, '#b8b8d8', 0.9, 0.7), sisSerit(t, 120, 8, '#c8c8e4', 1, 0.75, 200), sisSerit(t, 158, 11, '#a8a8c8', 0.7, 0.55, 90))
      : sisSerit(t, 108, 4, '#5a6aa8', 0.6, 0.45),
    final: t => { sisSerit(t, 100, 5, '#f8d8e8', 0.8, 0.55); sisSerit(t, 124, 8, '#f0d0d8', 0.6, 0.4, 160); },
    bahce: t => sisSerit(t, 150, 6, '#7a8ab0', 0.55, 0.45),
    kuyu: t => sisSerit(t, 160, 5, '#7a8ab0', 0.5, 0.4, 120),
    hazire: t => { sisSerit(t, 118, 4, '#8a9ac0', 0.8, 0.55); sisSerit(t, 166, 7, '#7a8ab0', 0.6, 0.45, 240); },
    sarnic: t => sisSerit(t, 140, 3, '#4a6a8a', 0.7, 0.5),
    hamam: t => sisSerit(t, 150, 2, '#c8c8d0', 0.5, G.F.buhar ? 0.5 : 0.25)
  };

  /* ---------- 5) Yağmur (ikinci gece, açık hava) ---------- */
  const YAGMUR_ODA = { rihtim: 1, bahce: 1, kuyu: 1, hazire: 1 };
  let ts = 91; const r2 = () => { ts = (ts * 16807) % 2147483647; return ts / 2147483647; };
  const DAMLA = [...Array(70)].map(() => ({ x: r2() * 360, p: r2(), h: 150 + r2() * 70, yer: 0.35 + r2() * 0.65, u: 2 + (r2() * 3 | 0) }));
  function yagmur(o, t) {
    if (G.gece !== 2 || !YAGMUR_ODA[o.id]) return;
    const al = o.alan, suUst = o.id === 'rihtim' ? 77 : -1, suAlt = 129;
    DAMLA.forEach(d => {
      const yerY = o.id === 'rihtim' && d.yer < 0.55 && d.x < 200 ? suUst + 4 + (d.yer - 0.35) * 230 : al[1] - 8 + d.yer * (al[3] - al[1] + 8);
      const dongu = (yerY + 20) / d.h, f = ((t / dongu + d.p) % 1), y = -20 + f * (yerY + 20) * 1.0, x = (d.x - f * 18 + 360) % 360 - 20;
      const son = yerY - y;
      if (son > 4) { ctx.globalAlpha = 0.5; R(ctx, x, y, 1, d.u, '#8a9ad0'); R(ctx, x - 1, y + d.u, 1, 1, '#6a7ab0'); ctx.globalAlpha = 1; }
      else { // yere değdi: sıçrama ya da suda halka
        const sx = Math.round(x), sy = Math.round(yerY);
        if (o.id === 'rihtim' && sy < suAlt) { ctx.globalAlpha = 0.6; R(ctx, sx - 2, sy, 1, 1, '#8aa0e0'); R(ctx, sx + 2, sy, 1, 1, '#8aa0e0'); R(ctx, sx - 1, sy - 1, 3, 1, '#5a70c0'); }
        else { ctx.globalAlpha = 0.7; R(ctx, sx - 1, sy - 1, 1, 1, '#b8c8f0'); R(ctx, sx + 1, sy - 1, 1, 1, '#b8c8f0'); R(ctx, sx, sy, 1, 1, '#8a9ad0'); }
        ctx.globalAlpha = 1;
      }
    });
    // yerde ıslak parıltı (taş ve çakılda ay ışığı)
    for (let i = 0; i < 14; i++) { const x = (i * 53 + 17) % 320, y = al[1] + 6 + (i * 29) % Math.max(8, al[3] - al[1] - 6); if (Math.sin(t * 1.7 + i * 2.1) > 0.2) R(ctx, x, y, 3 + (i % 3), 1, '#5a6a98'); }
  }

  window.CILA = {
    goster,
    alt(o, t) { yansima(o, t); },
    ust(o, t) { const s = SISLER[o.id]; if (s) s(t); const f = FENER[o.id]; if (f) f(t); yagmur(o, t); },
    isik
  };
})();
