/* Kırmızı Yalı — Birinci Gece ve üç gece boyunca kullanılan ortak odalar */
'use strict';

GECE[1] = {
  ad: 'Birinci Gece', maks: 50, bas: ['rihtim', 40, 172], cep: [],
  giris: 'Nermin dün gece rıhtımdaki kırmızı yalıya girdi ve bir daha çıkmadı. Mahallede "O yalıya gece girilmez" derler. Cemil son vapurdan indi, ceketinin yakasını kaldırdı ve rıhtıma yürüdü.',
  son: 'Horoz öttü, Karakoncolos gölgelere karıştı. Ama Nermin aynadan çıkamadı. Camın ardından fısıldadı: "Bu aynada benden önce biri var Cemil. Nur diye bir kız. Onu bul, yoksa ikimiz de burada kalırız." Akşam yine geleceksin.'
};

DEFTER.mektup1 = {
  baslik: 'Nur\'un mektubu',
  metin: 'Selim\'im,\n\nBabam bugün yine o hocayı çağırdı. Kapılar kapandıkça benim içimde bir pencere açılıyor, bilmiyor.\n\n"Erguvan açınca" demiştin. Bahçedeki erguvan tomurcuk verdi. Kayığının kıçına adımı yazmışsın. Rüstem Efendi gördü, gülümsedi; babama söylemez.\n\nYazdığın şarkıyı plağa basmışlar. Adını "Paşama" koymuşsun, babam kendine yazıldı sanıyor, akşamları dinliyor. Ben de dinliyorum, sana gidiyorum.\n\n— N.'
};

/* ---------- Ortak manzara parçaları ---------- */
const GECE_PAL = { gok: ['#02021a', '#060827', '#0d1038', '#1c1748', '#34205a'], tepe: '#141233', tepe2: '#1b1840', siluet: '#100e2a', su: ['#1a1d5a', '#0d1650', '#071040', '#040a2e'] };
function bogazArka(g, pal, ay = true) {
  vgrad(g, 0, 0, 320, 77, pal.gok);
  YILDIZ.forEach(s => { if (pal.yildiz !== false) R(g, s.x, s.y, 1, 1, s.b ? '#9a9ad8' : '#4a4a88'); });
  if (ay) { hale(g, 42, 22, 34, '#7a78c0', 0.9, 0.35); C(g, 42, 22, 9, '#fff2c0'); R(g, 38, 19, 2, 2, '#e4d898'); R(g, 44, 24, 3, 2, '#e4d898'); R(g, 41, 26, 2, 1, '#e4d898'); }
  // karşı kıyı tepeleri
  g.fillStyle = pal.tepe2; g.beginPath(); g.moveTo(0, 70); for (let x = 0; x <= 320; x += 6) g.lineTo(x, 64 + Math.sin(x * 0.03) * 3 + Math.sin(x * 0.11) * 1.5); g.lineTo(320, 77); g.lineTo(0, 77); g.fill();
  g.fillStyle = pal.tepe; g.beginPath(); g.moveTo(0, 74); for (let x = 0; x <= 320; x += 5) g.lineTo(x, 69 + Math.sin(x * 0.05 + 1) * 2); g.lineTo(320, 77); g.lineTo(0, 77); g.fill();
  // camiler
  [[34, 6, 1], [146, 8, 2], [262, 5, 1]].forEach(([x, r, m]) => {
    C(g, x, 66, r, pal.siluet); R(g, x - r, 66, r * 2, 5, pal.siluet); C(g, x - r - 3, 69, 3, pal.siluet); C(g, x + r + 3, 69, 3, pal.siluet);
    for (let i = 0; i < m * 2; i++) { const mx = i % 2 ? x + r + 6 + (i > 1 ? 4 : 0) : x - r - 7 - (i > 1 ? 4 : 0); R(g, mx, 52 - (i > 1 ? 0 : 4), 2, 22, pal.siluet); P(g, [mx - 1, 52 - (i > 1 ? 0 : 4), mx + 3, 52 - (i > 1 ? 0 : 4), mx + 1, 46 - (i > 1 ? 0 : 4)], pal.siluet); }
  });
  // köprü
  const kp = pal.kopru || '#1c2050';
  R(g, 60, 62, 180, 2, kp); R(g, 106, 34, 3, 32, kp); R(g, 190, 34, 3, 32, kp); R(g, 105, 33, 5, 2, kp); R(g, 189, 33, 5, 2, kp);
  for (let i = 0; i <= 40; i++) { const x = 108 + i * 2.05, u = (i - 20) / 20; R(g, x, 36 + (1 - u * u) * 24, 1, 1, '#2a3070'); }
  for (let i = 0; i <= 12; i++) { R(g, 62 + i * 3.6, 36 + i * 2.1, 1, 1, '#2a3070'); R(g, 236 - i * 3.6, 36 + i * 2.1, 1, 1, '#2a3070'); }
  vgrad(g, 0, 77, 320, 54, pal.su);
}
function bogazOn(g, t, pal, aySutun = true) {
  YILDIZ.forEach(s => { if (pal.yildiz !== false && (t * 1.5 + s.p) % 6 < 0.4) R(g, s.x, s.y, 1, 1, '#ffffff'); });
  KIYI.forEach(l => { if (Math.sin(t * 1.3 + l.p) > -0.7) R(g, l.x, 69 + l.y, 1, 1, pal.isik || '#ffd860'); });
  const renk = ['#ff5555', '#55ff55', '#5577ff', '#ffff55', '#ff55ff', '#55ffff'];
  for (let i = 0; i <= 24; i++) { const c = renk[(Math.floor(t * 1.2) + Math.floor(i / 4)) % 6]; R(g, 61 + i * 7.5, 61, 1, 1, c); if (i % 2 === 0) R(g, 61 + i * 7.5, 79 + ((t * 4 + i) % 8), 1, 2, c); }
  su(g, t, 0, 77, 320, 52, pal.parilti || '#1b2e88');
  if (aySutun) for (let y = 79; y < 128; y += 3) { const w = 5 + Math.sin(t * 2 + y) * 3; R(g, 42 - w / 2 + Math.sin(t + y * 0.3) * 2, y, w, 1, '#e4dc70'); }
}
function vapurCiz(g, t, y = 95) {
  const x = ((t * 9) % 620) - 140;
  R(g, x, y + 6, 66, 3, '#1c1c24'); R(g, x, y, 66, 6, '#e8e8ee'); R(g, x, y + 5, 66, 1, '#b8b8c8'); R(g, x + 8, y - 5, 48, 5, '#f4f4f4'); R(g, x + 31, y - 13, 5, 8, '#111'); R(g, x + 31, y - 11, 5, 2, '#d8b040');
  for (let i = 0; i < 9; i++) R(g, x + 4 + i * 7, y + 2, 3, 2, '#ffe070'); for (let i = 0; i < 6; i++) R(g, x + 11 + i * 7, y - 3, 3, 2, '#ffe070');
  for (let i = 0; i < 9; i++) R(g, x + 4 + i * 7 + Math.sin(t * 3 + i), y + 14 + (i % 2) * 3, 3, 1, '#a89030');
}
function rihtimZemin(g) {
  R(g, 0, 129, 320, 2, '#a4a4b2'); R(g, 0, 131, 320, 3, '#646472');
  vgrad(g, 0, 134, 320, 66, ['#3c3c4a', '#2e2e3a', '#22222c']);
  for (let row = 0, y = 137; y < 200; y += 8, row++) for (let x = (row % 2) * 9 - 9; x < 320; x += 18) {
    R(g, x + 1, y, 16, 6, row < 3 ? '#44445a' : '#383848'); R(g, x + 1, y, 16, 1, '#555568'); R(g, x + 1, y + 6, 16, 1, '#1a1a22');
  }
}
function yaliCephe(g, kapiAcik) {
  // çatı
  P(g, [190, 30, 324, 30, 324, 16, 210, 16], '#2a1408'); R(g, 190, 28, 134, 4, '#3a1c0c');
  for (let x = 196; x < 320; x += 10) { R(g, x, 32, 3, 4, '#2a1408'); }
  // gövde
  R(g, 198, 36, 122, 98, '#7e2516');
  for (let x = 200; x < 320; x += 5) R(g, x, 36, 1, 98, '#6a1d10');
  R(g, 198, 36, 3, 98, '#94301c');
  [[204, 60, 6, 4], [300, 110, 7, 5], [236, 120, 5, 3], [310, 50, 5, 6]].forEach(([x, y, w, h]) => R(g, x, y, w, h, '#a86c4c'));
  // cumba
  R(g, 216, 40, 74, 50, '#8e2e1c'); R(g, 216, 40, 74, 3, '#a84028'); R(g, 216, 40, 3, 50, '#a03a24'); R(g, 287, 40, 3, 50, '#6a1a0e');
  P(g, [216, 90, 290, 90, 282, 98, 224, 98], '#5a1608'); for (let i = 0; i < 6; i++) R(g, 226 + i * 11, 90, 2, 8, '#4a1006');
  for (let i = 0; i < 4; i++) { const x = 221 + i * 17; R(g, x - 1, 46, 14, 34, '#3a1206'); R(g, x, 47, 12, 32, '#0a0a18'); R(g, x + 5, 47, 1, 32, '#3a1206'); R(g, x, 62, 12, 1, '#3a1206'); }
  // alt kat pencereleri, yeşil kepenkler
  [[206, 102], [296, 102]].forEach(([x, y]) => { R(g, x, y, 14, 20, '#0a0a18'); R(g, x + 6, y, 1, 20, '#3a1206'); R(g, x - 5, y, 5, 20, '#2c4a2c'); R(g, x + 14, y, 5, 20, '#2c4a2c'); for (let j = 2; j < 20; j += 3) { R(g, x - 5, y + j, 5, 1, '#1e341e'); R(g, x + 14, y + j, 5, 1, '#1e341e'); } });
  R(g, 198, 92, 122, 3, '#4a1208');
  // kapı
  R(g, 246, 96, 30, 38, '#3a1206');
  if (kapiAcik) { R(g, 249, 99, 24, 35, '#050505'); hale(g, 261, 120, 18, '#c8a040', 0.6, 0.3); }
  else { R(g, 249, 99, 24, 35, '#3a1a0c'); R(g, 251, 101, 9, 14, '#2a1206'); R(g, 262, 101, 9, 14, '#2a1206'); R(g, 251, 118, 9, 14, '#2a1206'); R(g, 262, 118, 9, 14, '#2a1206'); R(g, 260, 116, 3, 4, '#d4a84a'); R(g, 260, 99, 1, 35, '#1a0a04'); }
  R(g, 242, 134, 38, 3, '#7a7a86'); R(g, 244, 137, 34, 2, '#5a5a66');
}
// Boğaz'daki hareketli şeyler yalının arkasında kalsın
function yaliArkasi(g, fn) { g.save(); g.beginPath(); g.rect(0, 0, 320, 16); g.rect(0, 16, 196, 114); g.clip(); fn(); g.restore(); }
function kafesCiz(g) {
  g.save(); g.beginPath(); g.rect(30, 18, 80, 92); g.clip(); g.strokeStyle = '#3a2414'; g.lineWidth = 2;
  for (let k = -100; k < 120; k += 9) { g.beginPath(); g.moveTo(30 + k, 18); g.lineTo(130 + k, 118); g.stroke(); g.beginPath(); g.moveTo(110 - k, 18); g.lineTo(10 - k, 118); g.stroke(); }
  g.restore(); g.lineWidth = 1;
}
function fener(g, x, zemin) {
  R(g, x - 1, zemin - 47, 3, 47, '#16161e'); R(g, x - 3, zemin - 3, 7, 3, '#16161e'); R(g, x - 5, zemin - 57, 11, 10, '#1e1e26'); R(g, x - 3, zemin - 55, 7, 6, '#ffe680'); R(g, x - 2, zemin - 61, 5, 4, '#1e1e26');
}

/* ---------- RIHTIM ---------- */
ODA.rihtim = {
  id: 'rihtim', ad: 'Rıhtım', profil: 'deniz', alan: [8, 142, 312, 194],
  gir() {
    if (G.gece === 1) soyle('Rıhtım. Boğaz\'dan serin bir rüzgâr esiyor. Karşıda kırmızı yalı karanlıkta bekliyor.');
    else if (G.gece === 2) soyle('Ertesi gece, aynı rıhtım. Yalının kapısı aralık; içeride bir ışık kıpırdıyor.');
    else soyle('Üçüncü gece. Rıhtımda sis var. Vapurların düdüğü bile boğuk geliyor.');
  },
  arka(g, n) {
    bogazArka(g, GECE_PAL);
    rihtimZemin(g);
    hale(g, 104, 92, 22, '#ffdd66', 1, 0.35); hale(g, 104, 150, 30, '#c8a040', 0.8, 0.3);
    fener(g, 104, 146);
    yaliCephe(g, n >= 2);
    // kova
    R(g, 76, 146, 12, 10, '#6a6a78'); R(g, 75, 145, 14, 2, '#9a9aa8'); R(g, 77, 147, 2, 8, '#7a7a88');
  },
  on(g, t) {
    yaliArkasi(g, () => { bogazOn(g, t, GECE_PAL); vapurCiz(g, t); });
    const b = Math.sin(t * 1.4) * 1.2;
    P(g, [14, 120 + b, 66, 120 + b, 60, 129 + b, 20, 129 + b], '#5a3216'); R(g, 14, 119 + b, 52, 2, '#7a4a26'); R(g, 36, 115 + b, 1, 5, '#3a200e');
    L(g, 62, 121 + b, 72, 131, '#8a7a5a'); R(g, 70, 129, 4, 4, '#222');
    if (G.gece === 1 && !G.F.hamsi) { R(g, 79, 142, 2, 3, '#c0c8d4'); R(g, 83, 143, 2, 2, '#c0c8d4'); }
    const titrek = 0.45 + Math.sin(t * 7) * 0.22 + Math.sin(t * 2.3) * 0.12;
    A(g, titrek); R(g, 255, 47, 12, 32, '#c8a040'); A(g, 1);
    A(g, 0.18 + Math.sin(t * 9) * 0.03); C(g, 104, 92, 14, '#ffdd66'); A(g, 1);
    if (G.gece === 1 && G.F.kapiAcik) { R(g, 249, 99, 24, 35, '#050505'); A(g, 0.25); R(g, 251, 108, 20, 26, '#c8a040'); A(g, 1); }
    if (G.gece === 1 && !G.F.kediDoydu) cizKedi(g, 231, 134, t);
    else cizKedi(g, 120, 160, t, true);
    if (G.gece === 3) { for (let i = 0; i < 6; i++) { const x = ((t * (5 + i) + i * 70) % 420) - 50; A(g, 0.12); E(g, x, 120 + i * 9, 50, 5, '#c8c8e0'); A(g, 1); } }
  },
  hs() {
    const F = G.F, L = [
      { n: 'Karşı kıyı', r: [0, 0, 196, 76], f() { soyle('Karşı kıyıda kubbeler, minareler. Köprünün ışıkları renk renk yanıp sönüyor. Son vapur iskeleye yanaşıyor.'); } },
      { n: 'Boğaz', r: [0, 77, 320, 52], w: 'kenar', f(e) { if (e) return olmaz(); olum('Gece Boğaz\'a girilmez! Akıntı seni Rumeli Feneri\'ne kadar sürükledi.'); } },
      { n: 'Sandal', r: [10, 108, 62, 24], w: [44, 146], f() { soyle('İskeleye bağlı bir sandal. Küreği yok. Zaten karşıya geçmeye değil, Nermin\'e geldin.'); } },
      { n: 'Sokak feneri', r: [96, 82, 18, 62], w: [114, 150], f() { soyle('Eski bir sokak feneri. Işığı taşlara sarı bir halka çiziyor.'); } },
      { n: 'Balıkçı kovası', r: [72, 138, 22, 20], w: [84, 164], f(e) {
        if (e) return olmaz();
        if (G.gece === 1 && !F.hamsi) { F.hamsi = 1; al('hamsi'); puan(5); soyle('Balıkçının unuttuğu kovada üç hamsi var. Cebine attın. Kokusu da seninle geldi.'); }
        else soyle('Kovada tuzlu sudan başka bir şey yok.'); } },
      { n: 'Kırmızı yalı', r: [198, 16, 122, 76], f() { soyle('Aşı boyası dökülmüş kırmızı bir yalı. Cumbada bir ışık titreşiyor. Nermin en son buraya girdi.'); } },
      { n: 'Yalının kapısı', r: [244, 94, 34, 42], w: [262, 150], f(e) {
        if (G.gece >= 2 || F.kapiAcik) return git('sofa', 24, 168);
        if (e === 'anahtar') { birak('anahtar'); F.kapiAcik = 1; puan(5); SES.efekt.kapi(); soyle('Anahtar gıcırdayarak döndü. Yalının kapısı aralandı. İçeriden eski bir tütsü kokusu geliyor.'); }
        else if (e) olmaz(); else soyle('Kapı kilitli. Tokmağı pirinçten bir el.'); } }
    ];
    if (G.gece === 1 && !F.kediDoydu) L.push({ n: 'Tekir kedi', r: [224, 116, 22, 20], w: [232, 150], f(e) {
      if (e === 'hamsi') { birak('hamsi'); F.kediDoydu = 1; SES.efekt.miyav(); al('anahtar'); puan(5); soyle('Tekir hamsiye atladı. Patisinin altından paslı bir anahtar çıktı. Aldın.'); }
      else if (e) { SES.efekt.miyav(); soyle('Tekir sana tepeden baktı. Bu onu hiç ilgilendirmiyor.'); }
      else { SES.efekt.miyav(); soyle('Kapının dibine kurulmuş bir sokak kedisi. Patisinin altında bir şey parlıyor. Yerinden kıpırdamaya hiç niyeti yok.'); } } });
    else L.push({ n: 'Tekir kedi', r: [114, 148, 22, 14], w: [130, 168], f() { soyle(G.gece === 1 ? 'Tekir hamsisini bitirmiş, bıyıklarını yalıyor.' : 'Tekir fenerin dibinde uyuyor. Bir gözünü açıp sana baktı, sonra kapadı.'); } });
    return L;
  }
};

/* ---------- SOFA ---------- */
function sofaPencere(g, x) {
  R(g, x - 3, 11, 46, 64, '#2a1608'); R(g, x, 14, 40, 58, '#05082a');
  vgrad(g, x, 14, 40, 26, ['#05062a', '#141448', '#2a1e58']);
  R(g, x, 40, 40, 4, '#14173a'); vgrad(g, x, 44, 40, 28, ['#0a1c5a', '#040c34']);
  R(g, x + 19, 14, 2, 58, '#2a1608'); R(g, x, 38, 40, 2, '#2a1608');
  R(g, x - 7, 8, 7, 70, '#7a1424'); R(g, x + 40, 8, 7, 70, '#7a1424'); R(g, x - 7, 8, 2, 70, '#5a0e1a'); R(g, x + 45, 8, 2, 70, '#5a0e1a');
}
ODA.sofa = {
  id: 'sofa', ad: 'Sofa', profil: 'ic', alan: [14, 150, 268, 194],
  gir() {
    if (G.gece === 1) soyle(G.F.kahyaGitti ? 'Sofa. Gramofonun cızırtısı hâlâ kulağında.' : 'Yalının sofası. Merdivenin başında yarı saydam biri duruyor. Gözleri parlıyor.');
    else if (G.gece === 2) soyle('Sofa. Rüstem Efendi bu gece bahçe kapısının önünde, camdan dışarı bakıyor.');
    else soyle(G.F.saatKuruldu ? 'Sofa. Saat yeniden işliyor; tık tak sesi bütün yalıya yayılmış.' : 'Sofa. Rüstem Efendi duvar saatinin önünde bekliyor.');
  },
  anahtar() { return G.gece === 1 ? '' : 'x'; },
  arka(g, n) {
    vgrad(g, 0, 0, 320, 104, ['#3a2214', '#4a2c18', '#5a3420']);
    for (let y = 14; y < 100; y += 10) for (let x = (y / 10 % 2) * 8; x < 320; x += 16) { R(g, x, y, 2, 2, '#6a4026'); R(g, x + 1, y - 1, 1, 1, '#6a4026'); }
    R(g, 0, 0, 320, 7, '#2a1608'); for (let x = 0; x < 320; x += 8) R(g, x, 6, 4, 2, '#a8842c');
    R(g, 0, 100, 320, 46, '#3a200e'); R(g, 0, 100, 320, 2, '#5a3418');
    for (let x = 2; x < 320; x += 30) { R(g, x, 106, 26, 36, '#2e1a0a'); R(g, x, 106, 26, 1, '#1e1006'); R(g, x, 141, 26, 1, '#5a3418'); }
    vgrad(g, 0, 146, 320, 54, ['#4a2c14', '#3a2210', '#2a180a']);
    for (let y = 151; y < 200; y += 7) R(g, 0, y, 320, 1, '#22140a');
    for (let y = 146, k = 0; y < 200; y += 7, k++) for (let x = (k % 3) * 40; x < 320; x += 120) R(g, x, y, 1, 7, '#22140a');
    // halı
    R(g, 64, 158, 190, 32, '#6a1420'); L(g, 67, 161, 251, 161, '#a8842c'); L(g, 67, 187, 251, 187, '#a8842c'); L(g, 67, 161, 67, 187, '#a8842c'); L(g, 251, 161, 251, 187, '#a8842c');
    for (let x = 80; x < 240; x += 24) { P(g, [x, 174, x + 6, 168, x + 12, 174, x + 6, 180], '#a8842c'); P(g, [x + 3, 174, x + 6, 171, x + 9, 174, x + 6, 177], '#2a3a6a'); }
    for (let x = 66; x < 252; x += 4) { R(g, x, 156, 1, 2, '#c8b890'); R(g, x, 190, 1, 2, '#c8b890'); }
    // rıhtım kapısı
    R(g, 4, 72, 30, 74, '#5a3418'); R(g, 7, 75, 24, 71, '#2a1608'); R(g, 9, 78, 9, 30, '#3a200e'); R(g, 20, 78, 9, 30, '#3a200e'); R(g, 9, 112, 9, 30, '#3a200e'); R(g, 20, 112, 9, 30, '#3a200e'); R(g, 25, 108, 3, 3, '#d4a84a');
    // mutfak kapısı (kemerli, aralık)
    R(g, 39, 88, 28, 58, '#5a3418'); C(g, 53, 90, 14, '#5a3418'); R(g, 42, 90, 22, 56, '#120a04'); C(g, 53, 91, 11, '#120a04');
    hale(g, 53, 130, 16, '#c86a30', 0.6, 0.3); R(g, 58, 92, 6, 54, '#3a200e');
    // konsol, ayna
    R(g, 72, 62, 30, 38, '#a8842c'); R(g, 74, 64, 26, 34, '#1c2232'); R(g, 76, 66, 6, 12, '#2a3448'); R(g, 73, 60, 28, 3, '#c8a040');
    R(g, 70, 108, 34, 4, '#5a3216'); R(g, 73, 112, 28, 34, '#4a2a12'); R(g, 75, 116, 24, 1, '#3a200e'); R(g, 75, 128, 24, 1, '#3a200e'); R(g, 85, 121, 4, 2, '#c8a040'); R(g, 85, 133, 4, 2, '#c8a040');
    sofaPencere(g, 106); sofaPencere(g, 154);
    // sedir
    R(g, 104, 122, 92, 22, '#3a1a0c'); R(g, 106, 114, 88, 10, '#8a1c2b'); R(g, 106, 114, 88, 2, '#a83040');
    for (let i = 0; i < 4; i++) { R(g, 108 + i * 22, 102, 19, 13, '#9e2a38'); R(g, 108 + i * 22, 102, 19, 2, '#b84050'); R(g, 116 + i * 22, 107, 3, 3, '#d8b040'); }
    // sehpa ve semaver
    R(g, 112, 140, 24, 3, '#5a3216'); R(g, 114, 143, 3, 8, '#3a200e'); R(g, 131, 143, 3, 8, '#3a200e');
    R(g, 117, 120, 13, 20, '#c89a3a'); R(g, 118, 122, 2, 16, '#e8c060'); R(g, 119, 116, 9, 4, '#a87a2a'); R(g, 120, 110, 7, 6, '#d8aa4a'); R(g, 130, 129, 4, 2, '#a87a2a'); R(g, 116, 138, 15, 2, '#a87a2a');
    // duvar saati
    R(g, 196, 62, 16, 84, '#4a2a12'); R(g, 196, 62, 16, 3, '#6a4020'); C(g, 204, 73, 6, '#e8dcc0'); C(g, 204, 73, 6.5, '#a8842c'); C(g, 204, 73, 5.5, '#e8dcc0');
    R(g, 199, 84, 10, 50, '#1a0c04'); R(g, 197, 142, 14, 4, '#3a200e');
    // bahçe kapısı (camlı)
    R(g, 212, 42, 36, 104, '#5a3418'); R(g, 215, 45, 30, 101, '#0a1a14');
    vgrad(g, 215, 45, 30, 50, ['#060a20', '#0e1a30', '#14281e']); R(g, 215, 95, 30, 51, '#0e1e12');
    P(g, [222, 120, 228, 70, 236, 120], '#0a1a0c'); C(g, 236, 80, 11, '#5a2a4a'); C(g, 232, 76, 7, '#7a3a60'); R(g, 235, 86, 2, 34, '#2a1a0e');
    R(g, 229, 45, 2, 101, '#5a3418'); R(g, 215, 80, 30, 2, '#5a3418'); R(g, 215, 112, 30, 2, '#5a3418');
    if (n === 1 || n === 3) { R(g, 225, 100, 10, 3, '#6a4a3a'); R(g, 224, 99, 3, 5, '#8a5a3a'); }
    // gramofon masası
    R(g, 246, 124, 26, 22, '#3a1a0c'); R(g, 248, 118, 22, 6, '#5a3216');
    R(g, 262, 98, 2, 20, '#a87a2a'); P(g, [262, 98, 252, 78, 276, 82], '#c89a3a'); P(g, [262, 98, 257, 84, 272, 86], '#8a6a20');
    // merdiven
    for (let i = 0; i < 11; i++) { const x = 272 + i * 6, y = 140 - i * 10; R(g, x, y, 320 - x, 4, '#5a3216'); R(g, x, y + 4, 320 - x, 6, '#3a200e'); }
    L(g, 270, 114, 320, 52, '#2a1608', 2);
    for (let i = 0; i < 8; i++) R(g, 274 + i * 6, 111 - i * 7.5, 1, 24, '#2a1608');
    // merdiven altı kapı (kayıkhane)
    R(g, 276, 118, 24, 28, '#2a1608'); R(g, 278, 120, 20, 26, '#1c0f06'); for (let y = 124; y < 146; y += 6) R(g, 278, y, 20, 1, '#2a1608'); R(g, 294, 132, 2, 3, '#d4a84a');
    // avize
    R(g, 159, 0, 2, 12, '#6a5020'); E(g, 160, 16, 16, 4, '#a8842c'); for (let i = -12; i <= 12; i += 6) R(g, 160 + i, 8, 2, 6, '#d8d0b8');
  },
  on(g, t) {
    const F = G.F;
    for (const x of [106, 154]) { for (let i = 0; i < 5; i++) R(g, x + 3 + i * 8, 42 + (i % 2), 1, 1, Math.sin(t * 1.3 + i + x) > -0.6 ? '#ffd860' : '#05082a'); su(g, t, x, 46, 40, 26, '#1b2e88', 5); }
    for (let i = -12; i <= 12; i += 6) { A(g, 0.5 + Math.sin(t * 8 + i) * 0.2); R(g, 160 + i, 6, 2, 2, '#ffe680'); A(g, 1); }
    if (!F.lambaAlindi) { R(g, 80, 104, 12, 4, '#c89a3a'); R(g, 82, 102, 8, 2, '#a87a2a'); A(g, 0.6); R(g, 81, 92, 10, 10, '#a0b0b8'); A(g, 1); R(g, 83, 88, 6, 4, '#9aa8b4'); }
    if (G.gece === 2 && !F.igne) { R(g, 160, 113, 16, 4, '#f0ece0'); for (let i = 0; i < 4; i++) R(g, 161 + i * 4, 116, 2, 2, '#f0ece0'); }
    else if (G.gece === 1) { R(g, 160, 113, 16, 4, '#f0ece0'); for (let i = 0; i < 4; i++) R(g, 161 + i * 4, 116, 2, 2, '#f0ece0'); }
    // saat
    if (G.gece === 3 && F.saatKuruldu) { const a = Math.sin(t * 3) * 0.5; L(g, 204, 86, 204 + Math.sin(a) * 14, 86 + Math.cos(a) * 30, '#c89a3a'); C(g, 204 + Math.sin(a) * 14, 86 + Math.cos(a) * 30, 3, '#d8b040'); const m = t * 0.4; L(g, 204, 73, 204 + Math.sin(m) * 4, 73 - Math.cos(m) * 4, '#111'); L(g, 204, 73, 204, 69, '#111'); }
    else { L(g, 204, 86, 204, 116, '#8a6a20'); C(g, 204, 116, 3, '#a8842c'); L(g, 204, 73, 204, 69, '#111'); L(g, 204, 73, 204, 69, '#111'); }
    if (G.gece === 2 && F.bahceAcik) { R(g, 215, 45, 30, 101, '#0e1e12'); A(g, 0.4); R(g, 215, 45, 30, 101, '#2a4a3a'); A(g, 1); P(g, [222, 120, 228, 70, 236, 120], '#0a1a0c'); C(g, 236, 80, 11, '#c86a9a'); R(g, 235, 86, 2, 34, '#3a2a1e'); }
    if (F.plakCaliyor || SES.sarkiCaliyor()) { if (G.gece === 1 && F.plakCaliyor) { C(g, 259, 115, 8, '#111'); C(g, 259, 115, 2, '#c02020'); } for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; A(g, 1 - p); R(g, 264 + Math.sin(p * 9 + i) * 8, 80 - p * 40, 2, 2, '#e8dcc0'); R(g, 266 + Math.sin(p * 9 + i) * 8, 74 - p * 40, 1, 6, '#e8dcc0'); A(g, 1); } }
    else if (G.gece === 1) R(g, 251, 115, 16, 2, '#222');
  },
  ust(g, t) {
    if (G.gece === 1 && !G.F.kahyaGitti) cizKahya(g, 292, 144, t);
    if (G.gece === 2) cizKahya(g, 222, 150, t, 0.6);
    if (G.gece === 3 && !G.F.saatKuruldu) cizKahya(g, 180, 152, t, 0.6);
  },
  hs() {
    const F = G.F, n = G.gece, L = [
      { n: 'Rıhtıma çık', r: [4, 72, 30, 74], w: [24, 162], f() { git('rihtim', 262, 150); } },
      { n: 'Mutfak', r: [39, 82, 28, 64], w: [54, 156], f() { git('mutfak', 286, 172); } },
      { n: 'Ayna', r: [72, 60, 30, 40], w: [88, 156], f() { soyle(n === 1 ? 'Buğulu bir ayna. İçinde kendi yüzünü zor seçiyorsun.' : 'Bu yalının aynalarına artık bakamıyorsun. Başını çevirdin.'); } },
      { n: 'Konsol', r: [70, 106, 34, 40], w: [88, 156], f() { soyle('Ceviz bir konsol. Çekmecelerinde sararmış kartpostallar, bir de kurumuş bir erguvan dalı.'); } },
      { n: 'Pencereler', r: [104, 10, 92, 64], f() { soyle('Pencereden Boğaz görünüyor. Karşı kıyının ışıkları suya dökülmüş.'); } },
      { n: 'Sedir', r: [104, 100, 92, 24], w: [150, 152], f() { soyle('Kadife bir sedir. Üstünde yarım kalmış bir oya işi duruyor.'); } },
      { n: 'Semaver', r: [112, 108, 24, 42], w: [124, 156], f() { soyle('Pirinç semaver. Son çayı kim bilir kaç yıl önce demlendi.'); } },
      { n: 'Duvar saati', r: [196, 60, 16, 86], w: [204, 154], f(e) {
        if (n === 3 && !F.saatKuruldu) {
          if (e === 'kurma') { birak('kurma'); F.saatKuruldu = 1; puan(10); SES.efekt.kurma();
            sahne([[700, () => { SES.efekt.cark(); soyle('Saat derin bir nefes aldı, sarkaç sallanmaya başladı. Ardından on iki kez çaldı...'); }],
              [5600, () => soyle('Üst kattan ağır ayak sesleri. Bir kapı açıldı, kapandı. Rüstem Efendi fısıldadı: <b>"Paşam kütüphaneye indi beyim. Odası boş, ama çabuk olun."</b>')]]); return; }
          if (e) return olmaz();
          return soyle('Saat on ikide durmuş. Kurma deliği tozla dolmuş. Bir kurma anahtarı lazım.'); }
        if (e) return olmaz();
        soyle(n === 3 ? 'Saat işliyor. Sarkaç her sallandığında yalının tahtaları da biraz gıcırdıyor.' : 'Saat on ikide durmuş. Sarkacı kıpırdamıyor.'); } },
      { n: 'Bahçe kapısı', r: [212, 42, 36, 104], w: [230, 154], f(e) {
        if (n === 2 && F.bahceAcik) return git('bahce', 40, 176);
        if (n === 2 && e === 'zeytinyagi') { birak('zeytinyagi'); F.bahceAcik = 1; puan(5); SES.efekt.kapi(); return soyle('Paslı sürgüye zeytinyağını döktün. Biraz zorladın; sürgü ağır ağır kaydı. Bahçenin serin, ıslak toprak kokusu içeri doldu.'); }
        if (e) return olmaz();
        soyle(n === 2 ? 'Camlı bahçe kapısı. Sürgüsü pas tutmuş, yerinden oynamıyor. Biraz yağlamak lazım.' : n === 3 ? 'Bahçe kapısı yine sürgülenmiş. Bu gece işin bahçede değil.' : 'Camlı bir bahçe kapısı. Ardında, ay ışığında pembe pembe açmış bir ağaç. Sürgüsü pas tutmuş.'); } },
      { n: 'Gramofon', r: [244, 76, 30, 70], w: [258, 156], f(e) {
        if (n !== 1) { if (e) return olmaz(); return soyle('Gramofon sessiz. Plağı kim bilir nereye kaldırdılar.'); }
        if (F.plakCaliyor) return soyle('Plak dönüyor, iğne cızırdıyor.');
        if (e === 'plak') { birak('plak'); F.plakCaliyor = 1; puan(5); SES.sarki();
          sahne([[200, () => soyle('İğneyi plağa bıraktın. Cızırtının arasından eski bir şarkı yükseldi...')],
            [6500, () => { F.kahyaGitti = 1; SES.efekt.hayalet(); soyle('Rüstem Efendi gözlerini sildi: <b>"Bu şarkıyı Nur hanım dinlerdi... Buyurun beyim, yukarısı açık."</b> Kâhya bir sis gibi dağılıp gitti.'); }]]); return; }
        if (e) return olmaz(); soyle('Boru kulaklı bir gramofon. Üstünde plak yok.'); } },
      { n: 'Merdiven', r: [270, 30, 50, 88], w: [266, 156], f() {
        if (n === 1 && !F.kahyaGitti) return soyle('Rüstem Efendi önünü kesti: <b>"Paşam uyurken yukarı çıkılmaz beyim."</b>');
        git('harem', 32, 172); } },
      { n: 'Kayıkhaneye inen kapı', r: [276, 118, 24, 28], w: [272, 160], f(e) {
        if (var_('lambaY')) return git('kayikhane', 34, 176);
        if (e === 'lamba') return soyle('Lamba sönük. Önce yakmak lazım.');
        if (e) return olmaz();
        soyle('Merdiven altındaki kapı aşağıya, kayıkhaneye iniyor. Zifiri karanlık. Işıksız inmem.'); } }
    ];
    if (!F.lambaAlindi) L.push({ n: 'Gaz lambası', r: [78, 84, 16, 26], w: [88, 156], f(e) {
      F.lambaAlindi = 1;
      if (e === 'kibrit') { birak('kibrit'); lambaYak(); return; }
      if (e) { F.lambaAlindi = 0; return olmaz(); }
      al('lamba'); soyle('Gaz lambasını aldın. Haznesinde gaz var ama fitil sönük.'); } });
    if (n === 2 && !F.igne) L.push({ n: 'Oya işi', r: [158, 110, 20, 10], w: [168, 152], f() { F.igne = 1; al('igne'); puan(5); soyle('Yarım kalmış bir oya. İğnesi hâlâ ipliğin ucunda bekliyor. İğneyi çektin, yakana iliştirdin.'); } });
    if (n === 1 && !F.kahyaGitti) L.push({ n: 'Kâhya', r: [286, 82, 26, 64], w: [266, 156], f(e) {
      if (e === 'plak') return soyle('<b>"Bana değil beyim, gramofona."</b>');
      if (e) return soyle('Kâhya elindekine bakıp başını iki yana salladı.');
      soyle('<b>"Ben Rüstem, bu yalının kâhyası. Paşam uyuyor; onun plağı çalınmadan kimse yukarı çıkamaz. Plak mı? Kayıkhanedeki sandıkta olacak, Nur hanım oraya saklardı."</b>'); } });
    if (n === 2) L.push({ n: 'Rüstem Efendi', r: [214, 92, 18, 58], w: [204, 158], f(e) {
      if (e === 'igne') return soyle('<b>"İğne mi? Gulyabaninin yakasına iğne batıran onu kendine köle edermiş derler beyim. Ama önce sırtını dönmesi gerek."</b>');
      if (e === 'helva') return soyle('<b>"Helva... Hazirede helva kokusu duyan Gulyabani her şeyi unutur."</b>');
      if (e) return soyle('Kâhya başını salladı, bir şey demedi.');
      soyle('<b>"Nur hanım bu bahçeyi çok severdi beyim. Gittiği günden beri bu kapı açılmadı. Bahçenin dibindeki hazireye sakın yalnız gitmeyin; orada bir Gulyabani dolanır."</b>'); } });
    if (n === 3 && !F.saatKuruldu) L.push({ n: 'Rüstem Efendi', r: [172, 96, 18, 56], w: [160, 160], f(e) {
      if (e === 'yuzuk') return soyle('<b>"Nur hanımın yüzüğü! Saklayın beyim, ona kendi elinizle verin."</b>');
      if (e) return soyle('Kâhya başını salladı.');
      soyle('<b>"Paşam her gece odasında oturur, saat on ikiyi vurunca kütüphaneye iner. Ama bu saat yıllardır durmuş. Kurma anahtarı? Güvercinler çatı arasına çekip götürdü, yuvalarına."</b>'); } });
    return L;
  }
};
function lambaYak() {
  if (G.F.lambaYandi) { al('lambaY', false); return; }
  G.F.lambaYandi = 1; SES.efekt.kibrit(); al('lambaY'); if (G.gece !== 2) puan(5);
  soyle('Kibriti çaktın, fitili tutuşturdun. Lamba sarı, titrek bir ışık saçıyor.');
}
BIRLES['kibrit+lamba'] = () => { birak('kibrit'); birak('lamba'); lambaYak(); };

/* ---------- MUTFAK ---------- */
ODA.mutfak = {
  id: 'mutfak', ad: 'Mutfak', profil: 'ic', alan: [18, 150, 300, 194],
  gir() { soyle(G.gece === 2 ? 'Mutfak. Masada bir tabak helva duruyor, hâlâ ılık. Bu yalıda kim helva kavurur?' : 'Mutfak. Ocakta küller hâlâ hafif kızıl. Bakır tencereler ay ışığında parlıyor.'); },
  arka(g, n) {
    vgrad(g, 0, 0, 320, 146, ['#3a3630', '#4a4438', '#56503f']);
    for (let i = 0; i < 26; i++) R(g, (i * 37) % 300 + 10, (i * 53) % 120 + 10, 6, 3, '#4e483c');
    R(g, 0, 0, 320, 8, '#2a2016'); for (let x = 10; x < 320; x += 40) R(g, x, 0, 6, 12, '#2a2016');
    // zemin, karo
    for (let y = 146, k = 0; y < 200; y += 9, k++) for (let x = (k % 2) * 12 - 12; x < 320; x += 24) { R(g, x, y, 12, 9, '#4a3e30'); R(g, x + 12, y, 12, 9, '#36302a'); }
    for (let y = 146; y < 200; y += 9) R(g, 0, y, 320, 1, '#241e18');
    // ocak
    R(g, 14, 50, 82, 96, '#5a5248'); R(g, 14, 50, 82, 4, '#6e665a'); P(g, [10, 50, 100, 50, 88, 26, 22, 26], '#4a4238'); R(g, 40, 0, 30, 26, '#4a4238');
    R(g, 30, 96, 50, 50, '#1a1410'); C(g, 55, 98, 25, '#1a1410'); R(g, 30, 96, 50, 1, '#1a1410');
    for (let i = 0; i < 6; i++) R(g, 34 + i * 8, 136, 6, 4, '#2a201a');
    R(g, 70, 66, 18, 16, '#2a241c'); R(g, 70, 66, 18, 2, '#3a3228');
    // tencereler
    R(g, 104, 36, 80, 2, '#3a3026');
    [[110, 9], [128, 11], [150, 8], [168, 10]].forEach(([x, r]) => { R(g, x - 1, 38, 2, 6, '#3a3026'); C(g, x, 44 + r, r, '#b8622e'); C(g, x - r / 3, 42 + r, r / 2.5, '#d88a4a'); R(g, x - r, 44 + r, r * 2, 2, '#8a4220'); });
    // pencere
    R(g, 194, 28, 52, 54, '#2a2016'); vgrad(g, 197, 31, 46, 48, ['#0a0e30', '#1a1a4a', '#2a2458']); R(g, 219, 31, 2, 48, '#2a2016'); R(g, 197, 54, 46, 2, '#2a2016');
    C(g, 232, 42, 5, '#fff2c0');
    hale(g, 220, 160, 40, '#8a90c8', 0.7, 0.25);
    // masa
    R(g, 108, 128, 96, 5, '#6a4a2a'); R(g, 108, 128, 96, 1, '#8a6a3a'); R(g, 112, 133, 4, 26, '#4a3018'); R(g, 196, 133, 4, 26, '#4a3018');
    // raf
    R(g, 250, 60, 50, 3, '#5a4028'); R(g, 250, 92, 50, 3, '#5a4028');
    [[254, 48, '#7a8a5a'], [266, 50, '#a85a3a'], [288, 46, '#5a6a8a']].forEach(([x, y, c]) => { R(g, x, y, 9, 12, c); R(g, x + 1, y - 2, 7, 2, '#c8b890'); });
    R(g, 256, 80, 10, 12, '#6a5a3a'); R(g, 284, 82, 12, 10, '#8a6a4a');
    // kapı (sofaya)
    R(g, 290, 74, 28, 72, '#4a3018'); R(g, 293, 77, 22, 69, '#1a0f06'); hale(g, 304, 130, 14, '#c8a040', 0.5, 0.3);
  },
  on(g, t) {
    const F = G.F, n = G.gece;
    for (let i = 0; i < 7; i++) { const k = 0.5 + Math.sin(t * 3 + i * 1.7) * 0.5; A(g, 0.4 + k * 0.5); R(g, 36 + i * 6, 134 - k * 2, 3, 2, k > 0.6 ? '#ff7030' : '#a03010'); A(g, 1); }
    if (!F.kibrit) { R(g, 74, 76, 9, 6, '#d8c070'); R(g, 74, 76, 9, 2, '#a83020'); }
    if (n === 2 && !F.helva) { R(g, 140, 125, 18, 3, '#e8e8f0'); R(g, 143, 121, 12, 4, '#d8a858'); A(g, 0.4); for (let i = 0; i < 3; i++) R(g, 146 + i * 3, 116 - ((t * 6 + i * 4) % 8), 1, 3, '#e8e8f0'); A(g, 1); }
    if (n === 2 && !F.yag) { R(g, 274, 78, 8, 14, '#3a6a2a'); R(g, 276, 74, 4, 4, '#8a6a3a'); R(g, 275, 84, 6, 6, '#a8a030'); }
    if (n === 3 && !F.ekmek) { R(g, 166, 122, 20, 7, '#c08a40'); R(g, 167, 121, 18, 2, '#d8a050'); }
    A(g, 0.06 + Math.sin(t * 0.8) * 0.02); P(g, [197, 31, 243, 31, 270, 194, 160, 194], '#c8d0ff'); A(g, 1);
  },
  hs() {
    const F = G.F, n = G.gece, L = [
      { n: 'Sofaya dön', r: [290, 74, 28, 72], w: [290, 172], f() { git('sofa', 54, 158); } },
      { n: 'Ocak', r: [14, 26, 82, 70], w: [56, 160], f() { soyle('Taş bir ocak. Küllerin altında hâlâ bir kıvılcım var. Biri bu yalıda hâlâ ateş yakıyor.'); } },
      { n: 'Ocak nişi', r: [68, 64, 22, 20], w: [78, 160], f(e) { if (e) return olmaz(); if (!F.kibrit) { F.kibrit = 1; al('kibrit'); if (n === 1) puan(5); soyle('Ocak nişinde bir kibrit kutusu. Aldın.'); } else soyle('Nişte kurum ve örümcek ağından başka bir şey yok.'); } },
      { n: 'Bakır tencereler', r: [98, 36, 86, 30], w: [140, 158], f() { soyle('Kalaylı bakır tencereler. Birinin dibinde kazıyla yazılmış: "N. 1923". Nur\'un çeyizinden kalmış olmalı.'); } },
      { n: 'Pencere', r: [194, 28, 52, 54], f() { soyle('Mutfak penceresinden bahçe görünüyor. Bir servinin arkasında taşlar beyaz beyaz parlıyor.'); } },
      { n: 'Masa', r: [108, 120, 96, 40], w: [150, 164], f() { soyle('Bıçak izleriyle dolu, eski bir ceviz masa.'); } },
      { n: 'Raf', r: [248, 40, 54, 56], w: [274, 160], f() { soyle('Kavanozlar: tuz, pekmez, kurumuş nane. Etiketleri eski harflerle yazılmış.'); } }
    ];
    if (n === 2 && !F.helva) L.push({ n: 'Helva tabağı', r: [138, 114, 22, 16], w: [148, 162], f() { F.helva = 1; al('helva'); soyle('Bir tabak irmik helvası. Ölü evlerinde kavrulur, kırkında dağıtılır. Kimin için kavrulmuş acaba? Tabağı aldın.'); } });
    if (n === 2 && !F.yag) L.push({ n: 'Zeytinyağı şişesi', r: [270, 70, 16, 24], w: [276, 162], f() { F.yag = 1; al('zeytinyagi'); soyle('Yarısına kadar dolu bir zeytinyağı şişesi. Aldın.'); } });
    if (n === 3 && !F.ekmek) L.push({ n: 'Bayat ekmek', r: [162, 116, 28, 14], w: [176, 162], f() { F.ekmek = 1; al('ekmek'); soyle('Dünden kalma, taş gibi bir ekmek. Belki birinin işine yarar.'); } });
    return L;
  }
};

/* ---------- KAYIKHANE ---------- */
ODA.kayikhane = {
  id: 'kayikhane', ad: 'Kayıkhane', profil: 'kayik', alan: [30, 162, 300, 194],
  gir() { soyle('Kayıkhane. Lambanın ışığı taş duvarlarda titriyor. Su, kayığın altında usulca şapırdıyor.'); },
  arka(g) {
    vgrad(g, 0, 0, 320, 160, ['#1a1a24', '#24242e', '#2c2c38']);
    for (let y = 0; y < 116; y += 10) for (let x = (y / 10 % 2) * 10 - 10; x < 320; x += 20) { R(g, x, y, 19, 9, '#30303c'); R(g, x, y, 19, 1, '#3a3a48'); }
    g.save(); g.beginPath(); g.ellipse(170, 66, 80, 48, 0, Math.PI, 0); g.lineTo(250, 116); g.lineTo(90, 116); g.closePath(); g.clip();
    bogazArka(g, GECE_PAL, false); C(g, 226, 34, 6, '#fff2c0');
    g.restore();
    g.strokeStyle = '#4a4a5a'; g.lineWidth = 5; g.beginPath(); g.ellipse(170, 66, 82, 50, 0, Math.PI, 0); g.stroke(); g.lineWidth = 1;
    for (let i = 0; i < 13; i++) { const a = Math.PI + (i / 12) * Math.PI; R(g, 170 + Math.cos(a) * 86 - 3, 66 + Math.sin(a) * 54 - 2, 6, 4, '#5a5a6a'); }
    vgrad(g, 0, 116, 320, 42, ['#06143e', '#030c2c']);
    R(g, 0, 156, 320, 44, '#3a2612'); R(g, 0, 156, 320, 2, '#5a3a1c'); for (let y = 162; y < 200; y += 8) R(g, 0, y, 320, 1, '#2a1a0a');
    for (let x = 0; x < 320; x += 26) R(g, x, 158, 2, 42, '#2a1a0a');
    // merdiven
    for (let i = 0; i < 6; i++) R(g, 0, 98 + i * 10, 40 - i * 6, 10, i % 2 ? '#3a3a46' : '#42424e');
    // ağlar
    for (let i = 0; i < 6; i++) L(g, 50 + i * 6, 38, 48 + i * 6, 92, '#6a6a50');
    for (let j = 0; j < 6; j++) L(g, 48, 44 + j * 9, 84, 46 + j * 9, '#6a6a50');
    // sandık
    R(g, 252, 150, 38, 18, '#5a3216'); R(g, 252, 155, 38, 2, '#8a8a90'); R(g, 269, 150, 4, 18, '#8a8a90');
  },
  on(g, t) {
    const F = G.F, cekildi = F.kayikCekildi || G.gece >= 2;
    su(g, t, 90, 84, 160, 30, '#4a66c0', 5); for (let y = 86; y < 114; y += 3) R(g, 224 + Math.sin(t + y * 0.3) * 2, y, 4, 1, '#e4dc70');
    su(g, t, 0, 116, 320, 40, '#18307a', 4);
    const b = Math.sin(t * 1.4) * 1.2, kx = cekildi ? 150 : 176, ky = cekildi ? 138 : 122;
    P(g, [kx - 48, ky + b, kx + 48, ky + b, kx + 40, ky + 14 + b, kx - 40, ky + 14 + b], '#5a3216'); R(g, kx - 48, ky - 2 + b, 96, 3, '#7a4a26'); R(g, kx - 2, ky - 8 + b, 2, 7, '#3a200e');
    R(g, kx + 30, ky + 4 + b, 10, 1, '#c8b890'); R(g, kx + 32, ky + 6 + b, 4, 1, '#c8b890');
    if (!F.sirik) { L(g, 96, 30, 112, 108, '#8a6a3a', 2); R(g, 94, 26, 3, 5, '#8a8a96'); }
    if (G.gece === 1 && !F.sandikAcik) { R(g, 250, 146, 42, 5, '#6a3a1a'); R(g, 268, 148, 6, 4, '#c8a040'); }
    else { R(g, 250, 132, 42, 6, '#6a3a1a'); R(g, 250, 132, 42, 1, '#8a8a90'); R(g, 254, 150, 34, 4, '#1a0f06'); }
  },
  isik(t) { const h = G.kahraman; return { isiklar: [{ x: h.x, y: h.y - 22, r: 96 + Math.sin(t * 11) * 4 + Math.sin(t * 7) * 3 }, { x: 170, y: 64, r: 110 }], taban: 0.9 }; },
  hs() {
    const F = G.F, cekildi = F.kayikCekildi || G.gece >= 2, L = [
      { n: 'Taş kemer', r: [92, 18, 156, 96], f() { soyle('Taş kemerin ardında ay ışığında Boğaz. Bir balıkçı motoru pır pır geçip gidiyor.'); } },
      { n: 'Su', r: [40, 116, 280, 40], w: 'kenar', f(e) { if (e) return olmaz(); olum('Kayıkhanenin buz gibi suyuna düştün. Lamba cızırdayıp söndü; gerisini kimse hatırlamıyor.'); } },
      { n: 'Paşa\'nın kayığı', r: cekildi ? [100, 128, 100, 26] : [126, 112, 100, 26], w: [150, 166], f(e) {
        if (!cekildi) {
          if (e === 'sirik') { F.kayikCekildi = 1; puan(5); SES.efekt.su(); al('kucukAnahtar'); return soyle('Sırığın kancasını kayığın burnuna taktın, yavaşça kendine çektin. Kayık iskeleye yanaştı. Kıç tahtasının altında pirinç bir anahtar parlıyor. Aldın.'); }
          if (e) return olmaz();
          return soyle('Paşa\'nın kayığı suyun ortasında, uzanamayacağın kadar uzakta. Kıçında yarısı silinmiş bir isim: "...ur".'); }
        if (e) return olmaz();
        soyle('Kayık iskeleye yanaşmış. Kıçındaki yazı şimdi okunuyor: "Nur".'); } },
      { n: 'Balık ağları', r: [44, 34, 44, 62], w: [66, 168], f() { soyle('Duvarda kurumuş balık ağları. Arasında bir yengeç kabuğu sallanıyor.'); } },
      { n: 'Merdiven', r: [0, 90, 42, 70], w: [34, 176], f() { git('sofa', 266, 160); } },
      { n: 'Sandık', r: [246, 128, 48, 42], w: [262, 178], f(e) {
        if (G.gece >= 2 || F.sandikAcik) { if (e) return olmaz(); return soyle('Sandık açık. İçinde sararmış mektuplardan başka bir şey kalmamış.'); }
        if (e === 'kucukAnahtar') { birak('kucukAnahtar'); F.sandikAcik = 1; SES.efekt.kapi(); al('plak'); puan(5);
          soyle('Küçük anahtar sandığın kilidine tam oturdu. Sararmış mektupların altında bir taş plak. Mektuplardan biri ötekilerden yeni.');
          zamanlar.push(setTimeout(() => deftereEkle('mektup1'), 900)); return; }
        if (e) return olmaz(); soyle('Pirinç kilitli bir sandık. Küçük bir anahtar ister.'); } }
    ];
    if (!F.sirik) L.push({ n: 'Sırık', r: [90, 24, 26, 88], w: [104, 168], f() { F.sirik = 1; al('sirik'); soyle('Duvardan ucu kancalı uzun bir sırık indirdin.'); } });
    return L;
  }
};

/* ---------- HAREM (üst kat) ---------- */
let HAREM_SAFAK = null;
const BILMECE = [
  { q: '"İki yakayı el ele tutturur. Altından gemi geçer, üstünden araba. Bil bakalım nedir?"', o: ['Martı', 'Köprü', 'Vapur'], a: 1 },
  { q: '"Sabah akşam iki yaka arasında gider gelir. İskeleye yanaşırken düdüğüyle selam verir."', o: ['Vapur', 'Tramvay', 'Kayık'], a: 0 },
  { q: '"Halka halka, susamlı. Sabahın ilk lokması, çayın en yakın dostu."', o: ['Poğaça', 'Lokum', 'Simit'], a: 2 },
  { q: '"Denizin ortasında tek başına bir kız. Ne karaya çıkar ne kimseye varır."', o: ['Kız Kulesi', 'Deniz feneri', 'Şamandıra'], a: 0 },
  { q: '"Vapurun ardından uçar, simit ister, vermezsen bağırır."', o: ['Karga', 'Martı', 'Güvercin'], a: 1 }
];
ODA.harem = {
  id: 'harem', ad: 'Harem', profil: 'ic', alan: [22, 150, 282, 192],
  gir() {
    if (G.gece === 1) { if (G.safak < 0) soyle('Üst kat. Kafesli pencereden ay ışığı süzülüyor. Yaldızlı aynanın yanında kocaman, kıllı bir şey kıpırdıyor: Karakoncolos! <b>"Hoo! Gece yarısı kim gezer burada?"</b>'); }
    else if (G.gece === 2) soyle('Harem. Aynanın içinde Nermin sana el sallıyor.');
    else soyle(G.F.finalBasladi ? '' : 'Harem. Tavandaki kapak bu gece açık, bir merdiven sarkıyor. Sağdaki kapının altından soğuk bir ışık sızıyor.');
  },
  arka(g, n) {
    vgrad(g, 0, 0, 320, 92, ['#1a1024', '#22162e', '#2a1c38']);
    for (let y = 6; y < 90; y += 12) for (let x = (y / 12 % 2) * 6; x < 320; x += 12) { R(g, x, y, 1, 1, '#3a2a4a'); R(g, x + 1, y + 1, 1, 1, '#2e2040'); }
    for (let x = 0; x < 320; x += 10) { R(g, x, 92, 10, 10, '#dfe6f2'); R(g, x + 3, 95, 4, 4, '#2a4aa8'); R(g, x, 92, 10, 1, '#9aa8c8'); R(g, x + 1, 101, 8, 1, '#c8d0e0'); }
    vgrad(g, 0, 102, 320, 40, ['#2a1c38', '#20162c']);
    // kafesli pencere
    R(g, 26, 14, 88, 100, '#3a2414');
    g.save(); g.beginPath(); g.rect(30, 18, 80, 92); g.clip();
    vgrad(g, 30, 18, 80, 50, ['#03041c', '#0a0c30', '#181848']); C(g, 92, 30, 4, '#fff2c0');
    R(g, 30, 66, 80, 8, '#14173a'); vgrad(g, 30, 74, 80, 36, ['#0a1650', '#030a30']);
    g.strokeStyle = '#3a2414'; g.lineWidth = 2;
    for (let k = -100; k < 120; k += 9) { g.beginPath(); g.moveTo(30 + k, 18); g.lineTo(130 + k, 118); g.stroke(); g.beginPath(); g.moveTo(110 - k, 18); g.lineTo(10 - k, 118); g.stroke(); }
    g.restore(); g.lineWidth = 1;
    R(g, 22, 116, 96, 26, '#5a1a2a'); R(g, 22, 116, 96, 4, '#7a2a3a'); for (let i = 0; i < 4; i++) { R(g, 26 + i * 23, 106, 20, 11, '#6a2236'); R(g, 26 + i * 23, 106, 20, 2, '#8a3a4e'); }
    // halı
    R(g, 0, 142, 320, 58, '#4a1020'); vgrad(g, 0, 142, 320, 58, ['#4a1020', '#3a0c1a']);
    L(g, 30, 150, 280, 150, '#a8842c'); L(g, 30, 190, 280, 190, '#a8842c'); L(g, 30, 150, 30, 190, '#a8842c'); L(g, 280, 150, 280, 190, '#a8842c');
    for (let x = 50; x < 270; x += 30) { P(g, [x, 170, x + 8, 162, x + 16, 170, x + 8, 178], '#a8842c'); P(g, [x + 4, 170, x + 8, 166, x + 12, 170, x + 8, 174], '#2a3a6a'); }
    // merdiven başı
    R(g, 0, 118, 24, 26, '#0a0610'); for (let i = 0; i < 4; i++) R(g, 0, 128 + i * 4, 20 - i * 4, 2, '#3a2414');
    // ayna
    R(g, 164, 22, 72, 112, '#a8842c'); P(g, [184, 22, 200, 8, 216, 22], '#a8842c'); C(g, 200, 18, 3, '#c02020'); R(g, 166, 24, 68, 108, '#c8a040');
    R(g, 170, 28, 60, 102, '#1a2a3a'); R(g, 166, 24, 4, 108, '#d8b850'); R(g, 230, 24, 4, 108, '#8a6420');
    for (let i = 0; i < 6; i++) { R(g, 164, 30 + i * 18, 3, 3, '#e8d070'); R(g, 233, 30 + i * 18, 3, 3, '#e8d070'); }
    if (n === 3) {
      // tavan kapağı ve merdiven
      R(g, 124, 0, 30, 6, '#0a0610'); R(g, 122, 4, 34, 3, '#3a2414');
      R(g, 128, 4, 3, 140, '#5a3a1c'); R(g, 146, 4, 3, 140, '#5a3a1c'); for (let y = 12; y < 142; y += 11) R(g, 128, y, 21, 2, '#6a4a2a');
      // Paşa'nın odasına kapı
      R(g, 284, 64, 34, 80, '#4a2a14'); R(g, 287, 67, 28, 77, '#2a1608'); R(g, 290, 70, 22, 32, '#3a200e'); R(g, 290, 106, 22, 34, '#3a200e'); R(g, 307, 104, 3, 3, '#d4a84a');
      hale(g, 300, 142, 20, '#80a0e0', 0.8, 0.3);
    }
  },
  on(g, t) {
    for (let i = 0; i < 4; i++) { const o = ((t * 14 + i * 40) % 140) - 20; A(g, 0.22); P(g, [170 + o, 28, 178 + o, 28, 170 + o - 20, 130, 162 + o - 20, 130], '#4a6a8a'); A(g, 1); }
  },
  ust(g, t) {
    const n = G.gece, F = G.F;
    const d = n === 1 ? safakOran() : 0;
    if (n === 1 && d > 0) { if (!HAREM_SAFAK) HAREM_SAFAK = katman(k => { vgrad(k, 30, 18, 80, 50, ['#f0a050', '#f8c878', '#ffe0a0']); vgrad(k, 30, 68, 80, 42, ['#c89080', '#f0c080']); }); A(g, d * 0.85); g.drawImage(HAREM_SAFAK, 30, 18, 80, 92, 30, 18, 80, 92); A(g, 1); kafesCiz(g); }
    if (!F.nerminCikti) cizNerminAyna(g, 200, 124, t, 0.75, n === 1 && G.safak < 0);
    if (n === 1 && d < 1) cizKarakoncolos(g, 268, 112, t, 1 - d);
    if (n === 1 && d > 0) { ctx.fillStyle = `rgba(255,170,90,${d * 0.12})`; ctx.fillRect(0, 0, 320, 200); }
    if (F.aynaKirik) { L(g, 200, 40, 186, 70, '#e8f0f8'); L(g, 186, 70, 194, 110, '#e8f0f8'); L(g, 200, 40, 216, 76, '#e8f0f8'); L(g, 216, 76, 210, 120, '#e8f0f8'); }
    if (F.nerminCikti) cizNermin(g, 150, 176);
    if (F.nurGorundu && !F.nurGitti) cizNur(g, 200, 140, t, 0.75);
  },
  hs() {
    const n = G.gece, F = G.F, L = [
      { n: 'Kafesli pencere', r: [26, 14, 88, 100], w: [70, 158], f() { soyle(n === 1 && G.safak >= 0 ? 'Gün ağarıyor. Boğaz pembe bir ışığa bürünmüş.' : 'Ahşap kafesin arasından Boğaz. Gökyüzü hâlâ simsiyah. Sabaha daha çok var.'); } },
      { n: 'Aşağı in', r: [0, 116, 26, 30], w: [28, 172], f() { if (G.safak < 0) git('sofa', 260, 156); } },
      { n: 'Yaldızlı ayna', r: [162, 8, 76, 128], w: [200, 156], f(e) {
        if (G.safak >= 0 || F.aynaKirik) return;
        if (n === 1) { if (e === 'lambaY') return soyle('Lambayı aynaya tuttun. Nermin gözlerini kıstı: <b>"Işık işe yaramıyor Cemil! Sabahı bekle, bu yaratığı oyala!"</b>');
          return soyle('Aynanın içinde Nermin! Camın ardından sesleniyor: <b>"Cemil! Bu yaratık beni aynaya hapsetti! Sabah olana kadar onu oyala!"</b>'); }
        if (n === 2) { if (e) return soyle('<b>"Onu bana değil, Nur\'a göster Cemil. O burada, benim yanımda; ama ben onu göremiyorum, yalnız duyuyorum."</b>');
          return soyle('<b>"Cemil! Nur bahçeyi sayıklıyor: erguvan, kuyu, hamam... Bir de sürekli bir yüzükten bahsediyor. Bahçe kapısını aç, git bak."</b>'); }
        // 3. gece
        if (e === 'muska') return soyle('<b>"Muskayı buldun! Yak onu Cemil, burada, aynanın önünde! Lambanın ateşiyle!"</b>');
        if (e === 'yuzuk') return soyle('<b>"Yüzük Nur\'un. Önce muskayı yak, sonra kendi eline ver."</b>');
        if (e) return olmaz();
        soyle('<b>"Yalıyı bağlayan bir muska var Cemil. Nur fısıldıyor: babası onu suya gömmüş. Paşa\'nın odasına bak; ama Paşa odadayken girme!"</b>'); } }
    ];
    if (n === 1 && G.safak < 0) L.push({ n: 'Karakoncolos', r: [236, 64, 70, 82], w: [224, 168], f(e) {
      if (e === 'lambaY') return soyle('Karakoncolos güldü: <b>"Ateşinden korkmam! Ama bilmeceden hiç sıkılmam..."</b>');
      if (e) return soyle('<b>"Onu kendine sakla. Bana bilmece lazım!"</b>');
      bilmeceler(); } });
    if (n === 3) {
      L.push({ n: 'Çatı arası merdiveni', r: [124, 0, 30, 146], w: [138, 160], f() { if (F.finalBasladi) return; if (!var_('lambaY')) return soyle('Merdiven karanlık bir deliğe çıkıyor. Bir şey görmeden çıkmam; önce ışık lazım.'); git('cati', 160, 176); } });
      L.push({ n: 'Paşa\'nın odası', r: [284, 64, 34, 80], w: [278, 160], f() { if (F.finalBasladi) return; git('pasa', 30, 176, true); pasaGir(); } });
      if (F.nurGorundu && !F.nurGitti) L.push({ n: 'Nur', r: [184, 94, 32, 52], w: [178, 160], f(e) { if (e === 'yuzuk') return finalYuzuk(); if (e) return olmaz(); soyle('Nur sana bakıyor. Dudakları kıpırdıyor ama ses gelmiyor. Gözleri cebine kayıyor.'); } });
    }
    return L;
  }
};
function bilmeceler() {
  const sira = BILMECE.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  let i = 0;
  const goster = () => {
    const b = sira[i];
    soru(`Karakoncolos'un ${i + 1}. bilmecesi`, b.q, b.o.map((o, k) => [o, () => {
      if (k !== b.a) { olum('Yanlış cevap! Karakoncolos seni lafa tuttu, gün doğmadan seni de aynaya kattı.'); return; }
      SES.efekt.al(); i++;
      if (i >= sira.length) safak1(); else goster();
    }]));
  };
  goster();
}
function safak1() {
  puan(10); G.safak = simdi();
  soyle('Karakoncolos kahkahayı bastı: <b>"Hepsini bildin! Hadi bir tane daha..."</b> Tam o sırada uzaktan bir horoz öttü.');
  sahne([[800, () => SES.efekt.horoz()], [3500, () => soyle('Gün ağarıyor! Karakoncolos çığlık atıp gölgelere karıştı.')],
    [7000, () => { SES.efekt.marti(); soyle('Nermin camın ardından elini cama dayadı: <b>"Çıkamıyorum Cemil. Bu ayna beni bırakmıyor..."</b>'); }],
    [11500, () => geceBitti()]]);
}
