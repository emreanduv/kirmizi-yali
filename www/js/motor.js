/* Kırmızı Yalı — oyun motoru: çizim, karakterler, cep, defter, kayıt, akış */
'use strict';
const W = 320, H = 200;
const cv = document.getElementById('sahne'), ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
const $ = id => document.getElementById(id);
const simdi = () => performance.now() / 1000;

/* ================= ÇİZİM YARDIMCILARI ================= */
const HX = {};
function rgb(h) { if (HX[h]) return HX[h]; const n = parseInt(h.slice(1), 16); return HX[h] = [n >> 16, (n >> 8) & 255, n & 255]; }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function C(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function E(g, x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
function P(g, pts, c) { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
function L(g, x0, y0, x1, y1, c, w = 1) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + 0.5, y0 + 0.5); g.lineTo(x1 + 0.5, y1 + 0.5); g.stroke(); g.lineWidth = 1; }
function A(g, a) { g.globalAlpha = a; }
// Dikey, Bayer titreşimli renk geçişi (yalnız önceden çizilen katmanlarda kullan)
function vgrad(g, x, y, w, h, stops) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const id = g.getImageData(x, y, w, h), d = id.data, cols = stops.map(rgb), n = cols.length - 1;
  for (let j = 0; j < h; j++) {
    const f = (j / Math.max(1, h - 1)) * n, i = Math.min(n - 1, Math.floor(f)), fr = f - i;
    for (let k = 0; k < w; k++) {
      const c = fr > bay(x + k, y + j) ? cols[i + 1] : cols[i], o = (j * w + k) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
  }
  g.putImageData(id, x, y);
}
// Titreşimli ışık halesi: pikselleri renge doğru karıştırır
function hale(g, cx, cy, r, renk, guc = 1, kar = 0.45) {
  const x0 = Math.max(0, Math.floor(cx - r)), y0 = Math.max(0, Math.floor(cy - r)), x1 = Math.min(W, Math.ceil(cx + r)), y1 = Math.min(H, Math.ceil(cy + r));
  if (x1 <= x0 || y1 <= y0) return;
  const id = g.getImageData(x0, y0, x1 - x0, y1 - y0), d = id.data, c = rgb(renk);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const q = Math.hypot(x - cx, y - cy) / r; if (q >= 1) continue;
    const a = (1 - q) * (1 - q) * guc;
    if (a > bay(x, y)) { const o = ((y - y0) * (x1 - x0) + (x - x0)) * 4; d[o] += (c[0] - d[o]) * kar; d[o + 1] += (c[1] - d[o + 1]) * kar; d[o + 2] += (c[2] - d[o + 2]) * kar; }
  }
  g.putImageData(id, x0, y0);
}
// Titreşimli düz alan doku: iki renk arasında rastgele benek
function benek(g, x, y, w, h, c2, oran, tohum = 1) {
  let s = tohum * 9301 + 49297;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { s = (s * 16807) % 2147483647; if (s / 2147483647 < oran) R(g, x + i, y + j, 1, 1, c2); }
}
function katman(fn) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn(g); return c; }
let tohumS = 7; const rnd = () => { tohumS = (tohumS * 16807) % 2147483647; return tohumS / 2147483647; };
const YILDIZ = [...Array(70)].map(() => ({ x: rnd() * 320 | 0, y: rnd() * 64 | 0, p: rnd() * 6, b: rnd() > 0.75 }));
const KIYI = [...Array(48)].map(() => ({ x: rnd() * 320 | 0, y: rnd() * 5 | 0, p: rnd() * 9 }));

// Su yüzeyi: kayan parıltılar
function su(g, t, x, y, w, h, parilti, hiz = 6) {
  for (let yy = y + 2; yy < y + h; yy += 3) {
    const k = (yy * 7) % 5 + 3;
    for (let i = 0; i < k; i++) {
      const o = ((t * (hiz + (yy % 7)) + i * 71 + yy * 13) % (w + 40)) - 20;
      const a = Math.max(x, x + o), b = Math.min(x + w, x + o + 3 + (i % 3) * 3);
      if (b > a) R(g, a, yy, b - a, 1, parilti);
    }
  }
}
// Karanlık perdesi: düşük çözünürlükte, pixel pixel ışık
const kc = document.createElement('canvas'); kc.width = 160; kc.height = 100; const kg = kc.getContext('2d'); const kid = kg.createImageData(160, 100);
function karanlik(isiklar, taban = 0.93, renk = [3, 3, 12]) {
  const d = kid.data;
  for (let y = 0; y < 100; y++) for (let x = 0; x < 160; x++) {
    let a = taban;
    for (const l of isiklar) { const q = Math.hypot(x * 2 - l.x, y * 2 - l.y) / l.r; if (q < 1) a = Math.min(a, taban * Math.max(0, (q - 0.35) / 0.65)); }
    const lv = Math.min(4, Math.floor(a * 4 + bay(x, y))) / 4, o = (y * 160 + x) * 4;
    d[o] = renk[0]; d[o + 1] = renk[1]; d[o + 2] = renk[2]; d[o + 3] = lv * 255;
  }
  kg.putImageData(kid, 0, 0); ctx.drawImage(kc, 0, 0, 320, 200);
}

/* ================= KARAKTERLER ================= */
// Cemil: ayakları (0,0) noktasında, sağa bakar
function cizCemil(g, x, y, s, yon, adim, t) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(yon * s, s);
  const r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
  A(g, 0.35); E(g, 0, 0, 9, 2, '#000'); A(g, 1);
  const a1 = Math.sin(adim) * 3, a2 = -a1;
  // bacaklar
  r(-4 + a1 * 0.4, -15, 4, 14, '#2a2a40'); r(1 + a2 * 0.4, -15, 4, 14, '#34344e');
  r(-5 + a1 * 0.6, -2, 6, 2, '#141018'); r(1 + a2 * 0.6, -2, 6, 2, '#1c1620');
  // ceket
  r(-6, -30, 12, 16, '#6e4a2a'); r(-6, -30, 3, 16, '#56381e'); r(3, -30, 3, 16, '#7e5632');
  r(-1, -30, 3, 7, '#e8e2d0'); r(0, -29, 1, 5, '#8a1c2b'); r(-6, -17, 12, 2, '#4a2e18');
  // kollar
  r(-8, -29 + a1 * 0.5, 3, 12, '#5e3e22'); r(5, -29 + a2 * 0.5, 3, 12, '#7a5230');
  r(-8, -18 + a1 * 0.5, 3, 3, '#d8a878'); r(5, -18 + a2 * 0.5, 3, 3, '#e0b080');
  // baş
  r(-3, -38, 7, 8, '#e0b080'); r(-3, -38, 2, 8, '#c8945e'); r(3, -35, 1, 1, '#1a1008');
  r(1, -31, 4, 1, '#3a2010'); r(-3, -34, 1, 3, '#1a1008');
  // kasket
  r(-4, -41, 9, 4, '#3a3a46'); r(-4, -41, 9, 1, '#4c4c5a'); r(3, -38, 5, 1, '#2a2a34');
  g.restore();
}
function cizKedi(g, x, y, t, uyku) {
  if (uyku) { R(g, x, y - 5, 13, 5, '#8a6a40'); R(g, x + 10, y - 9, 6, 5, '#8a6a40'); R(g, x + 11, y - 10, 1, 1, '#8a6a40'); R(g, x + 15, y - 10, 1, 1, '#8a6a40'); R(g, x - 4, y - 3, 5, 2, '#8a6a40'); R(g, x + 2, y - 4, 1, 4, '#5a4220'); R(g, x + 6, y - 4, 1, 4, '#5a4220'); return; }
  const kirp = Math.sin(t * 1.1) > 0.97;
  R(g, x, y - 9, 9, 9, '#8a6a40'); R(g, x + 1, y - 7, 7, 1, '#5a4220'); R(g, x + 1, y - 4, 7, 1, '#5a4220');
  R(g, x + 6, y - 15, 7, 6, '#8a6a40'); R(g, x + 6, y - 16, 1, 2, '#8a6a40'); R(g, x + 11, y - 16, 1, 2, '#8a6a40');
  if (!kirp) { R(g, x + 7, y - 13, 1, 1, '#ffff55'); R(g, x + 10, y - 13, 1, 1, '#ffff55'); }
  R(g, x - 5, y - 2, 6, 2, '#8a6a40'); R(g, x - 5, y - 4 + Math.sin(t * 3), 2, 2, '#8a6a40');
}
function cizKahya(g, x, y, t, alfa = 0.75) {
  const b = Math.sin(t * 2) * 1.5; A(g, alfa + Math.sin(t * 3) * 0.06);
  R(g, x + 3, y - 16 + b, 3, 14, '#101018'); R(g, x + 9, y - 16 + b, 3, 14, '#101018');
  R(g, x, y - 40 + b, 15, 25, '#1a1a2c'); R(g, x + 5, y - 40 + b, 5, 9, '#e8e8e8'); R(g, x + 7, y - 39 + b, 1, 7, '#2a2a3c');
  R(g, x - 3, y - 38 + b, 3, 15, '#1a1a2c'); R(g, x + 15, y - 38 + b, 3, 15, '#1a1a2c');
  R(g, x + 2, y - 50 + b, 11, 11, '#cfe0e0'); R(g, x + 2, y - 44 + b, 11, 6, '#f4f4f4');
  R(g, x + 4, y - 47 + b, 2, 1, '#55ffff'); R(g, x + 9, y - 47 + b, 2, 1, '#55ffff');
  R(g, x + 3, y - 56 + b, 9, 6, '#a01818'); R(g, x + 11, y - 55 + b, 1, 5, '#111');
  A(g, 1);
}
function cizNerminAyna(g, x, y, t, a = 0.8, el = true) { // x,y: aynadaki ayak ortası
  const w = el ? Math.sin(t * 5) * 3 : 0; A(g, a);
  R(g, x - 6, y - 28, 12, 28, '#5aa0c8'); R(g, x - 6, y - 28, 3, 28, '#4a88b0');
  R(g, x - 4, y - 38, 8, 10, '#e8b88a'); R(g, x - 5, y - 40, 10, 4, '#2a1408'); R(g, x - 5, y - 38, 2, 12, '#2a1408'); R(g, x + 3, y - 38, 2, 12, '#2a1408');
  R(g, x - 10, y - 40 + w, 3, 12, '#e8b88a'); R(g, x + 7, y - 40 - w, 3, 12, '#e8b88a');
  R(g, x - 2, y - 34, 1, 1, '#000'); R(g, x + 2, y - 34, 1, 1, '#000');
  A(g, 1);
}
function cizNermin(g, x, y) { // aynadan çıkmış hâli
  R(g, x - 6, y - 26, 12, 24, '#5aa0c8'); R(g, x - 6, y - 26, 3, 24, '#4a88b0'); R(g, x - 4, y - 36, 8, 10, '#e8b88a'); R(g, x - 5, y - 38, 10, 4, '#2a1408'); R(g, x - 5, y - 36, 2, 12, '#2a1408'); R(g, x + 3, y - 36, 2, 12, '#2a1408'); R(g, x - 4, y - 2, 3, 2, '#e8b88a'); R(g, x + 1, y - 2, 3, 2, '#e8b88a');
}
function cizKarakoncolos(g, x, y, t, a = 1) {
  const sh = Math.sin(t * 8), cx = x + sh, cy = y; A(g, a);
  E(g, cx, cy, 28, 34, '#160e08'); E(g, cx - 6, cy - 6, 18, 22, '#22160c');
  for (let i = 0; i < 70; i++) { const an = i * 2.39996, r = 0.6 + (i % 7) / 16, l = 3 + (i % 5);
    const px = cx + Math.cos(an) * 28 * r, py = cy + Math.sin(an) * 34 * r; L(g, px, py, px + Math.cos(an) * l, py + Math.sin(an) * l + Math.sin(t * 3 + an), '#2e2014'); }
  P(g, [cx - 14, cy - 30, cx - 20, cy - 44, cx - 8, cy - 32], '#5a4a3a'); P(g, [cx + 14, cy - 30, cx + 20, cy - 44, cx + 8, cy - 32], '#5a4a3a');
  const kirp = Math.sin(t * 2) > 0.95 ? 0 : 1;
  R(g, cx - 10, cy - 18, 5, 3 * kirp, '#ff3030'); R(g, cx + 5, cy - 18, 5, 3 * kirp, '#ff3030');
  A(g, a * 0.3); C(g, cx - 8, cy - 17, 5, '#ff3030'); C(g, cx + 7, cy - 17, 5, '#ff3030'); A(g, a);
  R(g, cx - 9, cy - 4, 18, 4, '#000'); for (let i = 0; i < 5; i++) R(g, cx - 8 + i * 4, cy - 4, 2, 2, '#f0f0e0');
  R(g, cx - 32, cy + 8, 6, 3, '#160e08'); R(g, cx - 34, cy + 11, 2, 4, '#c8c0a0'); R(g, cx - 30, cy + 11, 2, 4, '#c8c0a0');
  R(g, cx - 14, cy + 30, 10, 6, '#160e08'); R(g, cx + 4, cy + 30, 10, 6, '#160e08'); A(g, 1);
}
function cizGulyabani(g, x, y, t, durum) { // durum: 'cömel' | 'kalk' | 'ye' | 'kole'
  const nef = Math.sin(t * 1.6) * 1.5;
  const kalk = durum === 'kalk' ? 1 : 0, ye = durum === 'ye';
  const h = durum === 'comel' || ye ? 44 : 62, top = y - h + nef;
  g.save(); g.translate(x, 0); if (ye) g.scale(-1, 1);
  // gövde
  P(g, [-12, y, -16, top + 18, -8, top + 6, 8, top + 4, 16, top + 16, 13, y], '#3a4232');
  P(g, [-12, y, -16, top + 18, -10, top + 10, -2, top + 14, -4, y], '#2c3426');
  for (let i = 0; i < 40; i++) { const px = -14 + (i * 7) % 28, py = top + 10 + (i * 13) % (h - 12); L(g, px, py, px + ((i % 3) - 1) * 2, py + 4, i % 2 ? '#4c5640' : '#262c20'); }
  // yaka (iğnenin batacağı yer)
  R(g, -9, top + 9, 18, 4, '#5a3a22'); R(g, -9, top + 9, 18, 1, '#7a5a32');
  if (durum === 'kole') { R(g, 2, top + 7, 1, 6, '#e8e8f0'); R(g, 1, top + 6, 3, 1, '#e8e8f0'); }
  // baş
  E(g, 0, top + 2, 9, 10, '#3e4836'); P(g, [-8, top - 4, -13, top - 14, -4, top - 6], '#3e4836'); P(g, [8, top - 4, 13, top - 14, 4, top - 6], '#3e4836');
  const goz = durum === 'kole' ? '#a0e0ff' : '#e8ff40';
  R(g, -6, top, 4, 2, goz); R(g, 2, top, 4, 2, goz); A(g, 0.3); C(g, -4, top + 1, 4, goz); C(g, 4, top + 1, 4, goz); A(g, 1);
  R(g, -5, top + 6, 10, 2, '#0a0a06'); R(g, -4, top + 6, 1, 2, '#e8e0c0'); R(g, 3, top + 6, 1, 2, '#e8e0c0');
  // kollar
  const k = kalk ? -18 : 0;
  P(g, [-12, top + 14, -22, top + 30 + k, -20, top + 46 + k, -16, top + 46 + k, -16, top + 30, -9, top + 18], '#343c2c');
  P(g, [12, top + 14, 22, top + 30 + k, 21, top + 46 + k, 17, top + 46 + k, 16, top + 30, 9, top + 18], '#3a4232');
  R(g, -22, top + 46 + k, 2, 4, '#c8c0a0'); R(g, -18, top + 46 + k, 2, 4, '#c8c0a0'); R(g, 18, top + 46 + k, 2, 4, '#c8c0a0'); R(g, 22, top + 46 + k, 2, 4, '#c8c0a0');
  if (ye) { R(g, -24, top + 40, 10, 4, '#e8d8a0'); R(g, -23, top + 39, 8, 2, '#c8a860'); }
  g.restore();
}
function cizPasa(g, x, y, t, a = 0.7, oturur = false) {
  const b = Math.sin(t * 1.7) * 1.2; A(g, a + Math.sin(t * 2.6) * 0.05);
  const yb = oturur ? 14 : 0;
  if (!oturur) { R(g, x - 5, y - 16 + b, 4, 15, '#0e0e1a'); R(g, x + 2, y - 16 + b, 4, 15, '#0e0e1a'); }
  R(g, x - 8, y - 42 + b + yb, 17, 28 - (oturur ? 4 : 0), '#14142a'); R(g, x - 8, y - 42 + b + yb, 4, 26, '#0e0e20');
  for (let i = 0; i < 5; i++) R(g, x - 1, y - 39 + i * 5 + b + yb, 3, 1, '#d8b040');
  R(g, x - 8, y - 42 + b + yb, 17, 2, '#d8b040');
  R(g, x - 11, y - 40 + b + yb, 3, 16, '#14142a'); R(g, x + 9, y - 40 + b + yb, 3, 16, '#14142a');
  R(g, x - 5, y - 53 + b + yb, 11, 11, '#d8e4e8'); R(g, x - 5, y - 47 + b + yb, 11, 9, '#f8f8f8'); R(g, x - 3, y - 39 + b + yb, 7, 3, '#f8f8f8');
  R(g, x - 3, y - 50 + b + yb, 2, 1, '#203040'); R(g, x + 2, y - 50 + b + yb, 2, 1, '#203040'); R(g, x - 3, y - 52 + b + yb, 3, 1, '#f8f8f8'); R(g, x + 2, y - 52 + b + yb, 3, 1, '#f8f8f8');
  R(g, x - 5, y - 60 + b + yb, 11, 7, '#b01818'); R(g, x - 5, y - 60 + b + yb, 3, 7, '#901010'); R(g, x + 3, y - 59 + b + yb, 1, 6, '#111');
  A(g, 1);
}
function cizNur(g, x, y, t, a = 0.7) {
  const b = Math.sin(t * 1.5) * 2; A(g, a * (0.85 + Math.sin(t * 2.2) * 0.1));
  P(g, [x - 9, y + b, x - 6, y - 26 + b, x + 6, y - 26 + b, x + 9, y + b], '#c8e0f0'); P(g, [x - 9, y + b, x - 6, y - 26 + b, x - 2, y - 26 + b, x - 4, y + b], '#a8c8e0');
  R(g, x - 4, y - 36 + b, 8, 10, '#f0e0d0'); R(g, x - 5, y - 38 + b, 10, 4, '#1a1010'); R(g, x - 6, y - 36 + b, 3, 20, '#1a1010'); R(g, x + 3, y - 36 + b, 3, 20, '#1a1010');
  R(g, x - 2, y - 33 + b, 1, 1, '#305070'); R(g, x + 2, y - 33 + b, 1, 1, '#305070');
  R(g, x - 9, y - 24 + b, 3, 10, '#f0e0d0'); R(g, x + 6, y - 24 + b, 3, 10, '#f0e0d0');
  A(g, a * 0.25); C(g, x, y - 20 + b, 22, '#c8e8ff'); A(g, 1);
}
function cizSelimKayik(g, x, y, t, a = 0.85) {
  const b = Math.sin(t * 1.4) * 1.2; A(g, a);
  P(g, [x - 30, y + b, x + 30, y + b, x + 24, y + 8 + b, x - 24, y + 8 + b], '#4a2a12'); R(g, x - 30, y - 1 + b, 60, 2, '#6a4222');
  R(g, x - 20, y + 2 + b, 10, 1, '#d8c8a0'); // "Nur"
  R(g, x - 3, y - 18 + b, 7, 17, '#2a3a4a'); R(g, x - 3, y - 26 + b, 7, 8, '#e0b080'); R(g, x - 4, y - 29 + b, 9, 4, '#3a3a46');
  const k = Math.sin(t * 1.4) * 6; L(g, x + 2, y - 12 + b, x + 18 + k, y + 8 + b, '#7a5a32', 2);
  R(g, x + 22, y - 14 + b, 2, 14, '#3a2a1a'); C(g, x + 23, y - 15 + b, 3, '#ffd870'); A(g, a * 0.3); C(g, x + 23, y - 15 + b, 9, '#ffd870'); A(g, 1);
}
function cizGuvercin(g, x, y, t, i, ucus) {
  if (ucus) { const k = Math.sin(t * 20 + i) > 0; R(g, x - 3, y, 7, 3, '#8a8a9a'); R(g, x - 6, y + (k ? -3 : 2), 4, 2, '#a0a0b0'); R(g, x + 3, y + (k ? -3 : 2), 4, 2, '#a0a0b0'); return; }
  const bas = Math.sin(t * 3 + i * 2) > 0.6 ? 1 : 0;
  R(g, x - 4, y - 5, 8, 5, '#8a8a9a'); R(g, x - 4, y - 5, 8, 2, '#a0a0b4'); R(g, x + 3, y - 8 + bas, 4, 4, '#7a7a8a'); R(g, x + 3, y - 6 + bas, 4, 1, '#4a8a6a');
  R(g, x + 6, y - 7 + bas, 2, 1, '#e0a040'); R(g, x + 4, y - 7 + bas, 1, 1, '#ff6020'); R(g, x - 6, y - 4, 3, 2, '#6a6a7a'); R(g, x - 1, y, 1, 1, '#d06040'); R(g, x + 1, y, 1, 1, '#d06040');
}

/* ================= EŞYALAR ================= */
const ESYA = {
  hamsi: { ad: 'Hamsi', d: 'Üç taze hamsi. Kokusu cebine sinmiş.' },
  anahtar: { ad: 'Paslı anahtar', d: 'Ağır, paslı bir kapı anahtarı.' },
  kibrit: { ad: 'Kibrit', d: 'Yarısı dolu bir kibrit kutusu.' },
  lamba: { ad: 'Gaz lambası', d: 'Haznesinde gaz var ama fitil sönük.' },
  lambaY: { ad: 'Yanan lamba', d: 'Sarı, titrek bir ışık saçıyor.' },
  sirik: { ad: 'Sırık', d: 'Ucu demir kancalı, uzun bir kayıkçı sırığı.' },
  kucukAnahtar: { ad: 'Küçük anahtar', d: 'Pirinçten, minicik bir sandık anahtarı.' },
  plak: { ad: 'Taş plak', d: 'Etiketinde el yazısıyla "Paşama" yazıyor.' },
  igne: { ad: 'İğne', d: 'Yarım kalmış oya işinden çektiğin uzun bir iğne.' },
  zeytinyagi: { ad: 'Zeytinyağı', d: 'Yarısına kadar dolu bir yağ şişesi.' },
  helva: { ad: 'İrmik helvası', d: 'Bir tabak irmik helvası. Hâlâ ılık. Kimin için kavrulmuş?' },
  dal: { ad: 'Kuru dallar', d: 'Bir kucak kuru limon dalı. Çıtır çıtır yanar.' },
  sandikcik: { ad: 'Sandıkçık', d: 'Sedefli küçük bir sandık. Kapağında üç çini düğme var.' },
  yuzuk: { ad: 'Nur\'un yüzüğü', d: 'İnce bir altın yüzük. İçinde "S." harfi kazılı.' },
  ekmek: { ad: 'Bayat ekmek', d: 'Dünden kalma, taş gibi bir ekmek.' },
  kurma: { ad: 'Kurma anahtarı', d: 'Pirinç bir saat kurma anahtarı.' },
  muska: { ad: 'Muska', d: 'Gümüş bir muskalık. İçinde katlanmış, sararmış bir kâğıt.' }
};
function cizIkon(c, k) {
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 16, 16);
  const r = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(a, b, w, h); };
  switch (k) {
    case 'hamsi': r(2, 6, 10, 3, '#c8d0dc'); r(3, 5, 8, 1, '#8a94a8'); r(12, 5, 3, 5, '#8a94a8'); r(3, 7, 1, 1, '#000'); r(2, 10, 9, 2, '#c8d0dc'); r(11, 9, 3, 4, '#8a94a8'); break;
    case 'anahtar': r(2, 5, 5, 5, '#a8642c'); r(3, 6, 3, 3, '#0d0b1a'); r(7, 7, 7, 2, '#a8642c'); r(11, 9, 1, 2, '#a8642c'); r(13, 9, 1, 3, '#a8642c'); break;
    case 'kibrit': r(3, 5, 10, 7, '#d8c070'); r(3, 5, 10, 2, '#a83020'); r(5, 8, 6, 2, '#fff'); r(12, 3, 1, 4, '#e8d8b0'); r(12, 2, 1, 1, '#c02020'); break;
    case 'lamba': case 'lambaY': r(5, 12, 6, 2, '#c89a3a'); r(6, 10, 4, 2, '#a87a2a'); r(5, 5, 6, 5, k === 'lambaY' ? '#ffe680' : '#8090a0'); r(6, 3, 4, 2, '#9aa8b4'); if (k === 'lambaY') r(7, 6, 2, 3, '#ff9a30'); break;
    case 'sirik': r(2, 13, 2, 2, '#6a4a2a'); for (let i = 0; i < 10; i++) r(3 + i, 12 - i, 2, 2, '#8a6a3a'); r(12, 1, 2, 3, '#8a8a96'); r(14, 3, 1, 2, '#8a8a96'); break;
    case 'kucukAnahtar': r(3, 6, 4, 4, '#e0b840'); r(4, 7, 2, 2, '#0d0b1a'); r(7, 7, 6, 2, '#e0b840'); r(11, 9, 1, 2, '#e0b840'); break;
    case 'plak': r(4, 2, 8, 12, '#111'); r(2, 4, 12, 8, '#111'); r(3, 3, 10, 10, '#111'); r(6, 6, 4, 4, '#c02020'); r(7, 7, 2, 2, '#e8d8b0'); r(4, 4, 2, 1, '#444'); break;
    case 'igne': for (let i = 0; i < 11; i++) r(3 + i, 13 - i, 1, 1, '#e8e8f0'); r(12, 2, 2, 2, '#e8e8f0'); r(12, 2, 1, 1, '#0d0b1a'); r(2, 13, 4, 1, '#c02060'); r(1, 12, 2, 1, '#c02060'); break;
    case 'zeytinyagi': r(6, 1, 4, 3, '#8a6a3a'); r(6, 4, 4, 2, '#3a6a2a'); r(4, 6, 8, 9, '#3a6a2a'); r(5, 9, 6, 5, '#a8a030'); r(5, 7, 1, 3, '#7aa060'); break;
    case 'helva': r(2, 10, 12, 3, '#d8d8e0'); r(1, 9, 14, 2, '#f0f0f4'); r(4, 6, 8, 4, '#d8a858'); r(5, 5, 6, 2, '#e8c070'); r(6, 6, 1, 1, '#a07030'); r(9, 7, 1, 1, '#a07030'); break;
    case 'dal': r(2, 9, 12, 2, '#8a6a3a'); r(4, 6, 2, 4, '#7a5a2a'); r(9, 5, 2, 5, '#7a5a2a'); r(3, 12, 10, 2, '#6a4a2a'); r(11, 4, 3, 1, '#9a7a4a'); break;
    case 'sandikcik': r(2, 6, 12, 8, '#6a3a1a'); r(2, 5, 12, 2, '#8a5a2a'); r(3, 8, 2, 2, '#e04050'); r(7, 8, 2, 2, '#2a5a2a'); r(11, 8, 2, 2, '#e080a0'); r(2, 13, 12, 1, '#3a1a0a'); break;
    case 'yuzuk': r(5, 6, 6, 6, '#e8c050'); r(6, 7, 4, 4, '#0d0b1a'); r(7, 4, 2, 2, '#c8f0ff'); break;
    case 'ekmek': r(2, 7, 12, 6, '#c08a40'); r(3, 6, 10, 2, '#d8a050'); r(4, 8, 1, 1, '#8a5a20'); r(8, 9, 1, 1, '#8a5a20'); r(11, 8, 1, 1, '#8a5a20'); break;
    case 'kurma': r(3, 4, 6, 6, '#d8b040'); r(5, 6, 2, 2, '#0d0b1a'); r(8, 6, 6, 2, '#d8b040'); r(12, 5, 2, 4, '#d8b040'); break;
    case 'muska': P(g, [8, 2, 14, 8, 8, 14, 2, 8], '#c8c8d4'); P(g, [8, 4, 12, 8, 8, 12, 4, 8], '#8a8a9a'); r(7, 0, 2, 3, '#a8a8b4'); r(7, 7, 2, 2, '#e8d8a0'); break;
  }
}
// Sandıkçık şifresi için çini simgeleri
function cizSimge(c, k) {
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 16, 16);
  const r = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(a, b, w, h); };
  r(0, 0, 16, 16, '#e8eef4'); r(0, 0, 16, 1, '#2a4aa8'); r(0, 15, 16, 1, '#2a4aa8'); r(0, 0, 1, 16, '#2a4aa8'); r(15, 0, 1, 16, '#2a4aa8');
  if (k === 'lale') { r(7, 8, 2, 6, '#2a7a3a'); r(4, 10, 3, 2, '#2a7a3a'); r(5, 3, 6, 6, '#d02030'); r(5, 2, 1, 2, '#d02030'); r(7, 2, 2, 2, '#d02030'); r(10, 2, 1, 2, '#d02030'); }
  if (k === 'servi') { P(g, [8, 2, 11, 9, 10, 13, 6, 13, 5, 9], '#1e5a2a'); r(7, 13, 2, 2, '#5a3a1a'); }
  if (k === 'karanfil') { r(7, 8, 2, 6, '#2a7a3a'); for (let i = 0; i < 5; i++) r(4 + i * 2, 3 + (i % 2), 2, 4, '#e05080'); r(5, 6, 6, 2, '#c03060'); }
  if (k === 'hilal') { C(g, 8, 8, 5, '#2a4aa8'); C(g, 10, 7, 4.2, '#e8eef4'); }
  if (k === 'nar') { C(g, 8, 9, 4.5, '#c02030'); r(7, 3, 3, 2, '#c02030'); r(6, 8, 1, 1, '#ff8080'); }
  if (k === 'gul') { C(g, 8, 7, 4, '#e04060'); C(g, 8, 7, 2, '#a02040'); r(7, 11, 2, 4, '#2a7a3a'); }
}

/* ================= DURUM ================= */
const ODA = {}, GECE = {}, BIRLES = {}, DEFTER = {};
let G = null, sec = null, bekleyen = null, mesgul = false, oyunda = false, ani = null, sayac = null, zamanlar = [];
const KAYIT = 'kirmizi-yali-v1';
function meta() { try { return JSON.parse(localStorage.getItem(KAYIT)) || {}; } catch (e) { return {}; } }
let yerYok = false, oldu = false;   // yerYok: son kayıt cihaza yazılamadı (yer dolu); oldu: ölüm ekranı açık, G artık kaydedilecek durum değil
// Yazılamazsa false döner ve oyuncuya bir kez söylenir (sessiz: çağıran kendisi söyler)
function metaYaz(m, sessiz) {
  if (window.__silindi) return true;
  try { localStorage.setItem(KAYIT, JSON.stringify(m)); yerYok = false; return true; } catch (e) {
    if (!yerYok && !sessiz) window.REHBER?.tost('Cihazda yer kalmadı, oyun kaydedilemiyor. Biraz yer aç, sonra Menü\'den Kaydet\'e bas.', 7000);
    yerYok = true; return false;
  }
}
function yeniDurum(n) {
  const gc = GECE[n];
  return { gece: n, oda: gc.bas[0], cep: gc.cep.slice(), F: {}, puan: 0, kahraman: { x: gc.bas[1], y: gc.bas[2], tx: gc.bas[1], ty: gc.bas[2], yon: 1 }, safak: -1 };
}
const gunlukIz = x => x && JSON.stringify([x.gece, x.oda, x.cep, x.F, x.puan]);   // iki durum aynı ilerleme mi (yürünen yer sayılmaz)
// Odaya girdikten sonraki ilerleme "Devam et"e yazılır. '' yazıldı ya da yazacak bir şey yok | 'an' şu an kaydedilemez (tehlike, süren sahne) | 'yer' cihazda yer yok
function surenKaydet(sessiz) {
  if (!oyunda || oldu || !G) return '';
  const m = meta(); let k = null; try { k = JSON.parse(m.kayit); } catch (e) {}
  if (gunlukIz(k) === gunlukIz(G)) return '';
  if (kayitEngeli()) return 'an';
  m.kayit = JSON.stringify(G); return metaYaz(m, sessiz) ? '' : 'yer';
}
function kaydet() {
  ani = JSON.stringify(G);
  const m = meta(); m.kayit = ani; metaYaz(m);
}

/* ================= ARAYÜZ ================= */
let yaziHedef = '', yaziGoster = 0;
function soyle(html) { yaziHedef = window.DIL ? DIL.html(html) : html; yaziGoster = 0; }   // dil: yazı daktilo gibi akmadan önce çevrilir
function yaziAdim() {
  if (yaziGoster < yaziHedef.length) {
    yaziGoster = Math.min(yaziHedef.length, yaziGoster + 2);
    let s = yaziHedef.slice(0, yaziGoster); if (/<[^>]*$/.test(s)) s = s.replace(/<[^>]*$/, '');
    $('msg').innerHTML = s;
  }
}
$('msg').addEventListener('click', () => { yaziGoster = yaziHedef.length; $('msg').innerHTML = yaziHedef; });
const var_ = k => G.cep.includes(k);
function al(k, ses = true) { if (!var_(k)) G.cep.push(k); if (ses) SES.efekt.al(); cepCiz(); window.REHBER?.ipucu('cep'); }
function birak(k) { G.cep = G.cep.filter(x => x !== k); if (sec === k) sec = null; cepCiz(); }
function puan(n) { G.puan += n; puanCiz(); window.REHBER?.ipucu('puan'); }
function puanCiz() { $('puan').textContent = G ? `Puan ${G.puan}/${GECE[G.gece].maks}` : ''; }
const OLMAZ = ['Bunun burada işe yarayacağını sanmıyorum.', 'Olmaz, Cemil. Başka bir şey dene.', 'Hiçbir şey olmadı.', 'Bu ikisinin birbiriyle işi yok.'];
const olmaz = () => soyle(OLMAZ[Math.random() * OLMAZ.length | 0]);
function cepCiz() {
  const el = $('cep'); el.innerHTML = '';
  const n = Math.max(6, G ? G.cep.length : 6);
  for (let i = 0; i < n; i++) {
    const k = G && G.cep[i]; const b = document.createElement('button'); b.type = 'button';
    b.className = 'slot' + (k ? '' : ' bos') + (k && sec === k ? ' sec' : '');
    if (k) { const c = document.createElement('canvas'); c.width = 16; c.height = 16; cizIkon(c, k); b.appendChild(c); b.title = ESYA[k].ad; b.setAttribute('aria-label', ESYA[k].ad); b.onclick = () => cepDokun(k); }
    else { b.disabled = true; b.setAttribute('aria-label', 'Boş'); }
    el.appendChild(b);
  }
}
function cepDokun(k) {
  if (!oyunda || mesgul) return;
  if (sec === k) { sec = null; if (ESYA[k].ac) ESYA[k].ac(); else soyle(`<b>${ESYA[k].ad}:</b> ${ESYA[k].d}`); }
  else if (sec) { const a = sec; sec = null; birlestir(a, k); }
  else { sec = k; soyle(`<b>${ESYA[k].ad}</b> elinde. Neyle kullanacaksın?`); }
  cepCiz();
}
function birlestir(a, b) {
  const anahtar = [a, b].sort().join('+');
  const f = BIRLES[anahtar];
  if (f) f(); else soyle('Bu ikisi birbirine uymuyor.');
}
// Perde yardımcıları
const perdeler = ['baslik', 'kart', 'dlg', 'kagitP', 'olum'];
const perdeAcik = () => perdeler.some(p => !$(p).hidden);
function kart(baslik, metin, butonlar) {
  $('kartBaslik').textContent = baslik; $('kartMetin').innerHTML = metin;
  const s = $('kartSecim'); s.innerHTML = '';
  butonlar.forEach(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { $('kart').hidden = true; f && f(); }; s.appendChild(b); });
  $('kart').hidden = false;
}
function soru(baslik, metin, secenekler, ek) {
  $('dlgBaslik').textContent = baslik; $('dlgMetin').innerHTML = metin;
  const e = $('dlgEk'); e.innerHTML = ''; if (ek) e.appendChild(ek);
  const s = $('dlgSecim'); s.innerHTML = '';
  secenekler.forEach(([t, f, kapatma]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { if (!kapatma) $('dlg').hidden = true; f && f(); }; s.appendChild(b); });
  $('dlg').hidden = false;
}
function kagit(id) {
  const d = DEFTER[id]; if (!d) return;
  $('kagitBaslik').textContent = d.baslik;
  $('kagitMetin').innerHTML = d.metin.split('\n\n').map(p => `<p>${p}</p>`).join('');
  $('kagitP').hidden = false; SES.efekt.sayfa();
}
$('kagitKapat').onclick = () => { $('kagitP').hidden = true; const f = kagitSonra; kagitSonra = null; f && f(); };
let kagitSonra = null;
function deftereEkle(id, ac = true, sonra) {
  const m = meta(); m.defter = m.defter || []; if (!m.defter.includes(id)) m.defter.push(id); metaYaz(m);
  if (ac) { kagitSonra = sonra || null; kagit(id); }
  window.REHBER?.ipucu('defter');
}
$('defterBtn').onclick = () => {
  if (mesgul && oyunda) return;
  const m = meta(), liste = (m.defter || []).filter(id => DEFTER[id]);
  const d = document.createElement('div'); d.className = 'defter-liste';
  if (!liste.length) { const p = document.createElement('p'); p.textContent = 'Defterin henüz boş. Yalıda bulduğun mektuplar burada birikir.'; d.appendChild(p); }
  liste.forEach(id => { const b = document.createElement('button'); b.type = 'button'; b.textContent = DEFTER[id].baslik; b.onclick = () => { $('dlg').hidden = true; kagitSonra = null; kagit(id); }; d.appendChild(b); });
  soru('Defter', '', [['Kapat']], d);
};
$('menuBtn').onclick = () => {
  soru('Menü', '', [
    ['Kaydet', () => { kaydetMenu(); }],
    ['Kayıt yükle', () => { yukleMenu(); }],
    [SES.acikMi() ? 'Sesi kapat' : 'Sesi aç', () => { SES.ac(!SES.acikMi()); }],
    ['Nasıl Oynanır', () => { window.REHBER?.nasil(); }],
    ['Ayarlar', () => { window.REHBER?.ayarlar(); }],
    ['Ana menüye dön', menudenCik],
    ['Devam et']
  ]);
};
// Ana menüye dönerken bu odada yapılanlar kaydedilir; kaydedilemiyorsa neyin gideceği söylenip sorulur
function menudenCik() {
  const neden = surenKaydet(true); if (!neden || !window.REHBER) return anaMenu();
  REHBER.cikisSor(neden, anaMenu, () => { $('menuBtn').onclick(); [...$('dlgSecim').querySelectorAll('button')].slice(-2)[0].focus(); });
}
/* Arka plana geçince oyun kendiliğinden menüye (molaya) girer (G128) */
document.addEventListener('visibilitychange', () => { if (document.hidden) surenKaydet(); if (document.hidden && oyunda && !perdeAcik()) $('menuBtn').onclick(); });
function olum(metin) {
  bekleyen = null; sayacDur(); mesgul = false; oldu = true; SES.efekt.olum();
  $('olumMetin').textContent = metin; $('olumYukle').hidden = !yuvalar().some(Boolean); $('olum').hidden = false;
}
$('olumYukle').onclick = () => { $('olum').hidden = true; yukleMenu(() => { $('olum').hidden = false; }); };
$('tekrar').onclick = () => {
  $('olum').hidden = true; zamanlariTemizle(); oldu = false; G = JSON.parse(ani); sec = null; puanCiz(); cepCiz();
  tehlikeKur();
  soyle('Bir daha dene, Cemil. Nermin bekliyor.');
  window.REHBER?.ipucu('olum'); window.REHBER?.ipucu('kayit');
};
// Zamanlı tehlike odaları (çatı arası, sarnıç) ölümden ya da kayıt yüklemeden sonra yeniden kurulur.
function tehlikeKur() { const o = G && ODA[G.oda]; if (o && o.tehlike) o.tehlike(); }

/* ---- Elle kaydet / yükle: Hugo'daki gibi oyunun her anında, 3 yuva ---- */
const YUVA = 3;
function yuvalar() { const m = meta(); const y = Array.isArray(m.yuva) ? m.yuva : []; return [...Array(YUVA)].map((_, i) => y[i] || null); }
function yuvaEtiket(y) {
  // İngilizcede ay rakamla: çevrilmemiş harf (Ara, Dec) kalırsa dil.js bütün satırı Türkçe bırakır
  const en = window.DIL && DIL.kod === 'en', d = new Date(y.t), saat = d.toLocaleString(en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: en ? '2-digit' : 'short', hour: '2-digit', minute: '2-digit' });
  return `${GECE[y.gece] ? GECE[y.gece].ad : ''} · ${ODA[y.oda] ? ODA[y.oda].ad : ''} · ${y.puan} puan · ${saat}`;
}
function kayitEngeli() {
  if (!G || !oyunda) return 'Önce bir geceye başla.';
  const o = ODA[G.oda];
  if (sayac || (o && o.tehlikeVar && o.tehlikeVar())) return 'Şimdi olmaz! Önce şu tehlikeyi atlat.';
  if (mesgul || G.safak >= 0) return 'Şimdi olmaz. Sahne bitsin, sonra kaydet.';
  return '';
}
function yuvaListesi(fn, bosGoster) {
  const d = document.createElement('div'); d.className = 'defter-liste';
  yuvalar().forEach((y, i) => {
    if (!y && !bosGoster) return;
    const b = document.createElement('button'); b.type = 'button';
    b.textContent = y ? `${i + 1}. ${yuvaEtiket(y)}` : `${i + 1}. Boş yuva`;
    b.onclick = e => fn(i, y, b, e); d.appendChild(b);
  });
  return d;
}
function kaydetMenu() {
  const engel = kayitEngeli(); if (engel) return soru('Kaydet', engel, [['Tamam']]);
  soru('Kaydet', 'Hangi yuvaya kaydedeyim? Dolu bir yuva seçersen eski kaydın yerine yazılır.', [['Vazgeç']], yuvaListesi((i) => {
    const m = meta(); m.yuva = yuvalar();
    m.yuva[i] = { t: Date.now(), gece: G.gece, oda: G.oda, puan: G.puan, kayit: JSON.stringify(G) };
    m.kayit = m.yuva[i].kayit;   // "Devam et" de bu andan sürer
    if (!metaYaz(m, true)) return soru('Kaydedilemedi', 'Cihazda yer kalmadı. Eski kayıtların duruyor, ama şu anki oyunun kaydedilmedi. Oyunu kapatma: cihazında biraz yer aç (kullanmadığın bir uygulamayı ya da videoyu sil), dönüp yeniden dene.', [['Yeniden dene', kaydetMenu], ['Tamam']]);
    $('dlg').hidden = true; SES.efekt.sayfa(); soyle(`Oyun ${i + 1}. yuvaya kaydedildi.`);
  }, true));
}
function yukleMenu(vazgec) {
  const dolu = yuvalar().some(Boolean);
  soru('Kayıt yükle', dolu ? 'Hangi kaydı açayım?' : 'Henüz kaydedilmiş bir oyun yok. Oyun sırasında Menü → Kaydet ile istediğin an kaydedebilirsin.', [['Vazgeç', vazgec]],
    dolu ? yuvaListesi((i, y, b, e) => {
      const ac = () => { $('dlg').hidden = true; $('olum').hidden = true; SES.baslat(); geceBasla(y.gece, y.kayit); };
      const g = oyunda && !vazgec ? G : null;   // vazgec: ölüm ekranından gelindi, süren gece odaya girişteki kayıttır
      if (window.REHBER && surenGece(g)) REHBER.uzerineYaz(b, e, ac, g, true); else ac();
    }) : null);
}
function sayacBasla(sn, bitince) { sayac = { bas: simdi(), sn, bitince }; $('sayac').hidden = false; window.REHBER?.ipucu('sayac'); }
function sayacDur() { sayac = null; $('sayac').hidden = true; }
function sahne(adimlar, son) { // [[ms, fn], ...] mutlak zamanlar
  mesgul = true; let enSon = 0;
  adimlar.forEach(([ms, fn]) => { enSon = Math.max(enSon, ms); zamanlar.push(setTimeout(fn, ms)); });
  zamanlar.push(setTimeout(() => { mesgul = false; son && son(); }, enSon + 50));
}
function zamanlariTemizle() { zamanlar.forEach(clearTimeout); zamanlar = []; mesgul = false; }

/* ================= ODA AKIŞI ================= */
const KAT = {};
function arkaPlan(o) {
  const key = o.id + ':' + G.gece + ':' + (o.anahtar ? o.anahtar() : '');
  if (!KAT[key]) KAT[key] = katman(g => o.arka(g, G.gece));
  return KAT[key];
}
function git(oda, x, y, sessiz) {
  G.oda = oda; Object.assign(G.kahraman, { x, y, tx: x, ty: y }); bekleyen = null; sec = null; sayacDur(); cepCiz();
  kaydet();
  if (!sessiz && ODA[oda].gir) ODA[oda].gir();
}
function safakOran() { return G.safak < 0 ? 0 : Math.min(1, (simdi() - G.safak) / 5); }

/* Tam Sürüm (G70, 1,99 $) ve 38 kuralı (G146): bölüm sırası üç gece + Yalının Sandıkları; ilk 38 bölüm ücretsiz,
   yani üç gecenin hepsi açık. Kilit bölüm başlarken, ortasında değil. Ortak: ../tam-surum.js */
function geceBasla(n, devam) {
  const gn = devam ? (() => { try { return JSON.parse(devam).gece; } catch (e) { return n; } })() : n;
  const ilerleme = 3 + (meta().sandik || 0);
  if (window.TamSurum && TamSurum.kilitVar(gn, ilerleme)) { TamSurum.ac(() => geceBasla(n, devam), () => anaMenu(), TamSurum.sinir(ilerleme)); return; }
  const rehber = window.REHBER?.durum();   // yeni mi eski oyuncu mu: aşağıda kayıt yazılmadan önce karara bağlanır
  zamanlariTemizle(); sayacDur();
  oldu = false;
  if (devam) { G = JSON.parse(devam); } else G = yeniDurum(n);
  if (G.safak >= 0) G.safak = -1;
  sec = null; oyunda = true; $('baslik').hidden = true;
  $('geceAd').textContent = GECE[G.gece].ad; puanCiz(); cepCiz();
  const m = meta(); m.acik = Math.max(m.acik || 1, G.gece); if (rehber?.yeni) m.yeni = 1; metaYaz(m);
  kaydet();
  if (devam) { tehlikeKur(); soyle(`${GECE[G.gece].ad}. Kaldığın yerden devam ediyorsun.`); window.REHBER?.ipucu('oyun'); }
  else {
    oyunda = false;
    kart(GECE[n].ad, GECE[n].giris, [['Başla', () => { oyunda = true; SES.baslat(); ODA[G.oda].gir && ODA[G.oda].gir(); window.REHBER?.ipucu('oyun'); }]]);
  }
}
function geceBitti() {
  const n = G.gece, m = meta();
  m.puan = m.puan || {}; m.puan[n] = Math.max(m.puan[n] || 0, G.puan);
  if (n < 3) { m.acik = Math.max(m.acik || 1, n + 1); m.kayit = null; m.sonraki = n + 1; } else { m.kayit = null; m.sonraki = null; m.bitti = true; }
  metaYaz(m); oyunda = false;
  const gc = GECE[n], gp = G.puan;
  // Başarı anı: paylaş; 1. ve 3. gecenin sonunda nazik puan sorusu (yalnız telefonda, en çok iki kez)
  const goster = () => {
    if (n < 3) kart('Sabah oldu', `${gc.son}<br><br>Bu gecenin puanı: <b>${gp}/${gc.maks}</b>`, [[`${GECE[n + 1].ad}`, () => geceBasla(n + 1)], ['Ana menü', anaMenu],
      ['Paylaş', () => { window.REHBER?.paylas(`Kırmızı Yalı'da ${gc.ad} bitti: ${gp}/${gc.maks} puan! Boğaz'daki yalının sırrını sen de çöz:`); goster(); }]]);
    else {
      const top = [1, 2, 3].reduce((s, k) => s + (m.puan[k] || 0), 0);
      kart('Son', `${gc.son}<br><br>Üç gecenin puanı: <b>${top}/150</b><br><br><span class="imza">Bir Mr. Anduv! yapımıdır.</span>`, [['Ana menü', anaMenu],
        ['Paylaş', () => { window.REHBER?.paylas(`Kırmızı Yalı'nın sırrını çözdüm: üç gecede ${top}/150 puan! Sen de dene:`); goster(); }]]);
    }
  };
  if (window.BildirimOrtak) (BildirimOrtak.basari(), window.Titresim && Titresim.basari());
  if ((n === 1 || n === 3) && window.REHBER) REHBER.puanSor('gece' + n, goster); else goster();
}
// Süren gecede (oyun içinde g, yoksa "Devam et"teki kayıt) kaybolacak bir şey var mı: ilerleme olacak ve elle kaydedilmiş hiçbir yuvada bulunmayacak. Yoksa null
function surenGece(g) {
  try {
    const k = g || JSON.parse(meta().kayit), b = k && GECE[k.gece]; if (!b) return null;
    if (!(k.puan > 0 || k.oda !== b.bas[0] || JSON.stringify(k.cep) !== JSON.stringify(b.cep) || Object.keys(k.F || {}).length)) return null;
    return yuvalar().some(y => { try { return gunlukIz(JSON.parse(y.kayit)) === gunlukIz(k); } catch (e) { return false; } }) ? null : k;
  } catch (e) { return null; }
}
function anaMenu() {
  zamanlariTemizle(); sayacDur(); oyunda = false; ['kart', 'dlg', 'kagitP', 'olum'].forEach(p => $(p).hidden = true);
  const m = meta(), s = $('baslikSecim'); s.innerHTML = '';
  const btn = (t, f, sag, ezer) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gecebtn'; b.innerHTML = `${t}${sag ? `<span>${sag}</span>` : ''}`; const basla = () => { SES.baslat(); SES.acilis(); f(); }; b.onclick = e => { if (ezer && window.REHBER && surenGece()) REHBER.uzerineYaz(b, e, basla); else basla(); }; s.appendChild(b); };   // ezer: süren gecenin yerine yazar, önce sorulur
  if (m.kayit) { try { const k = JSON.parse(m.kayit); btn('Devam et', () => geceBasla(k.gece, m.kayit), GECE[k.gece].ad); } catch (e) {} }
  else if (m.sonraki) btn('Devam et', () => geceBasla(m.sonraki), GECE[m.sonraki].ad);
  btn('Yeni oyun', () => geceBasla(1), '', true);
  if (yuvalar().some(Boolean)) btn('Kayıt yükle', () => yukleMenu());
  const acik = m.acik || 1;
  for (let n = 2; n <= Math.min(3, acik); n++) btn(GECE[n].ad, () => geceBasla(n), m.puan && m.puan[n] ? `${m.puan[n]}/50` : '', true);
  $('baslik').hidden = false; $('geceAd').textContent = 'Kırmızı Yalı'; $('puan').textContent = '';
}

/* ================= GİRDİ ================= */
function mantiksal(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
function noktaBul(x, y) { const ls = ODA[G.oda].hs(); for (let i = ls.length - 1; i >= 0; i--) { const h = ls[i]; if (h.gizli) continue; const [a, b, w, hh] = h.r; if (x >= a && x < a + w && y >= b && y < b + hh) return h; } return null; }
const sinirla = (x, y) => { const w = ODA[G.oda].alan; return [Math.max(w[0], Math.min(w[2], x)), Math.max(w[1], Math.min(w[3], y))]; };
cv.addEventListener('pointerdown', e => {
  if (!oyunda || mesgul || perdeAcik() || !G) return;
  const [x, y] = mantiksal(e), h = noktaBul(x, y), es = sec;
  if (h) {
    if (!h.w) { sec = null; cepCiz(); h.f(es); return; }
    const [tx, ty] = h.w === 'kenar' ? sinirla(x, ODA[G.oda].alan[1]) : sinirla(h.w[0], h.w[1]);
    G.kahraman.tx = tx; G.kahraman.ty = ty; bekleyen = () => { sec = null; cepCiz(); h.f(es); };
  } else { const [tx, ty] = sinirla(x, y); G.kahraman.tx = tx; G.kahraman.ty = ty; bekleyen = null; }
});
cv.addEventListener('pointermove', e => {
  if (!oyunda || !G) return; const [x, y] = mantiksal(e), h = noktaBul(x, y), l = $('etiket');
  if (h) { l.hidden = false; l.textContent = sec ? `${ESYA[sec].ad} → ${h.n}` : h.n; } else l.hidden = true;
});
cv.addEventListener('pointerleave', () => $('etiket').hidden = true);

/* Klavye (WASD + oklar): yürü, E/Boşluk/Enter ile en yakın şeye dokun. FIFA alışkanlığı: WASD her oyunda ok tuşlarıyla aynı işi yapar. */
const KY = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const kyBasili = new Set();
function yakinNokta() {
  if (!G || !ODA[G.oda]) return null; const k = G.kahraman; let en = null, ed = 34;
  for (const h of ODA[G.oda].hs()) { if (h.gizli) continue; const [a, b, w, hh] = h.r;
    const px = Math.max(a, Math.min(a + w, k.x)), py = Math.max(b, Math.min(b + hh, k.y)), d = Math.hypot(px - k.x, (py - k.y) * 0.45);
    if (d < ed) { ed = d; en = h; } }
  return en;
}
function kyEtiket() { const h = yakinNokta(), l = $('etiket'); if (h) { l.hidden = false; l.textContent = sec ? `${ESYA[sec].ad} → ${h.n}` : h.n; const t = document.createElement('b'); t.textContent = window.KUMANDA && KUMANDA.kol() ? ' [A]' : ' [E]'; l.appendChild(t); } else l.hidden = true; }
function kyDokun() {
  if (!oyunda || mesgul || perdeAcik() || !G) return false; const h = yakinNokta(); if (!h) return false;
  const es = sec; sec = null; cepCiz(); bekleyen = null; G.kahraman.tx = G.kahraman.x; G.kahraman.ty = G.kahraman.y; h.f(es); return true;
}
addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const dlg = $('dlg');
  if (dlg && !dlg.hidden && /^Digit[1-9]$/.test(e.code)) { if (e.repeat) return; const b = dlg.querySelectorAll('button')[+e.code.slice(5) - 1]; if (b) { e.preventDefault(); b.click(); } return; }
  if (KY[e.code] && oyunda && !perdeAcik()) { kyBasili.add(e.code); bekleyen = null; e.preventDefault(); return; }
  if (e.repeat && /Enter$/.test(e.code) && perdeAcik()) e.preventDefault();   // basılı tutulan Enter pencereleri açıp kapatmaz
  if (e.repeat) return;   // basılı tutulan tuş yalnız yürütür: kartı kapatan Enter / E arkadaki sahneye dokunmasın
  if (e.code === 'KeyE' || ((e.code === 'Space' || e.code === 'Enter') && !(document.activeElement && document.activeElement.tagName === 'BUTTON'))) {
    if (yaziGoster < yaziHedef.length) { yaziGoster = yaziHedef.length; $('msg').innerHTML = yaziHedef; e.preventDefault(); return; }
    if (kyDokun()) e.preventDefault();
  }
});
addEventListener('keyup', e => { kyBasili.delete(e.code); });
addEventListener('blur', () => kyBasili.clear());
function kyYuru(dt) {
  if (!kyBasili.size || !G) return; let dx = 0, dy = 0; kyBasili.forEach(c => { dx += KY[c][0]; dy += KY[c][1]; });
  if (!dx && !dy) return; const d = Math.hypot(dx, dy), k = G.kahraman;
  const [tx, ty] = sinirla(k.x + dx / d * 6, k.y + dy / d * 6); k.tx = tx; k.ty = ty; kyEtiket();
}

/* ================= DÖNGÜ ================= */
function kahramanGuncelle(dt) {
  const h = G.kahraman, dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy), v = 62 * dt;
  if (d > v) { h.x += dx / d * v; h.y += dy / d * v; if (Math.abs(dx) > 1) h.yon = dx > 0 ? 1 : -1; h.adim = (h.adim || 0) + dt * 11; }
  else { h.x = h.tx; h.y = h.ty; h.adim = 0; if (bekleyen && !mesgul) { const p = bekleyen; bekleyen = null; p(); } }
}
function kahramanCiz(t) {
  const o = ODA[G.oda]; if (o.kahramanYok && o.kahramanYok()) return;
  const h = G.kahraman, w = o.alan, s = (o.olcek || 0.82) + (h.y - w[1]) / Math.max(1, w[3] - w[1]) * 0.36;
  cizCemil(ctx, h.x, h.y, s, h.yon, h.adim || 0, t);
}
let son = performance.now();
function kare(now) {
  const t = now / 1000, dt = Math.min(0.05, (now - son) / 1000); son = now;
  if (G && ODA[G.oda]) {
    const o = ODA[G.oda];
    if (oyunda && !perdeAcik()) { kyYuru(dt); kahramanGuncelle(dt); }
    ctx.drawImage(arkaPlan(o), 0, 0);
    o.on && o.on(ctx, t);
    if (oyunda || $('baslik').hidden) kahramanCiz(t);
    o.ust && o.ust(ctx, t);
    if (o.isik) { const l = o.isik(t); if (l) karanlik(l.isiklar, l.taban); }
    o.son && o.son(ctx, t);
    if (oyunda) SES.ortam(t, o.profil, G.safak >= 0);
    if (sayac) { /* menü ya da perde açıkken sayaç durur (G128) */
      const n = simdi(); if (perdeAcik() && sayac.son) sayac.bas += n - sayac.son; sayac.son = n;
    }
    if (sayac && !perdeAcik()) {
      const kalan = 1 - (simdi() - sayac.bas) / sayac.sn; $('sayacI').style.width = Math.max(0, kalan * 100) + '%';
      if (kalan <= 0) { const f = sayac.bitince; sayacDur(); f(); }
    }
  } else if (BASLIK_SAHNE) BASLIK_SAHNE(ctx, t);
  yaziAdim();
  requestAnimationFrame(kare);
}
let BASLIK_SAHNE = null;
