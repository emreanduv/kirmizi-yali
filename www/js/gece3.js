/* Kırmızı Yalı — Üçüncü Gece: Paşa */
'use strict';

GECE[3] = {
  ad: 'Üçüncü Gece', maks: 50, bas: ['rihtim', 40, 172], cep: ['yuzuk'],
  giris: 'Üçüncü gece. Rıhtıma sis çökmüş. Cebinde Nur\'un yüzüğü, kulağında Nermin\'in sesi: "Muska..." Rüstem Efendi seni kapıda karşıladı ve bu sefer yolunu kesmedi.',
  son: 'Selim\'in kayığı sise karıştı. Cumbadan son bir kez yaşlı bir ses duyuldu: "Affet beni kızım." Güneş karşı kıyının tepelerinden yükseldi, ilk vapur düdüğünü çaldı. Nermin elini tuttu: "Hadi Cemil, simit alalım." Kırmızı yalının kapısı arkanızdan kendiliğinden, usulca kapandı.'
};

DEFTER.gunluk = {
  baslik: 'Paşa\'nın günlüğü',
  metin: 'Plağın adı "Paşama"ydı. Ben kendime yazıldı sandım, her akşam dinledim. Meğer o kayıkçı kızıma "paşam" dermiş.\n\nHocaya muskayı yazdırdım. Nur bu yalıdan çıkmayacak. Muskayı gümüşe sardırıp sarnıca indirdim. Kütüphanede Leyla ile Mecnun\'un ardındaki yoldan inilir; ikinci sütunun zincirine bağladım. Su bilir saklamayı.\n\nO gece kayıkçı geldi. Nur kapıya kadar yürüdü, eşikte durdu. Sabah onu aynanın önünde bulduk. Aynaya bakıyordu.\n\nHâlâ bakıyor. Ben ne ettim.'
};

/* ---------- PAŞA'NIN ODASI ---------- */
function pasaGir() {
  const F = G.F;
  if (F.saatKuruldu) return soyle('Paşa\'nın odası. Masa boş, hokka açık kalmış. Sandalyenin üstünde hâlâ bir soğukluk var.');
  sahne([[100, () => soyle('Paşa\'nın odası. Masada yarı saydam, fesli bir ihtiyar oturuyor, bir şeyler yazıyor...')],
    [2600, () => { SES.efekt.hayalet(); soyle('Paşa başını kaldırdı: <b>"Kim o! Benim odama kim girer! Çık dışarı!"</b>'); }],
    [4600, () => { SES.efekt.ruzgar(); git('harem', 268, 162, true); soyle('Buz gibi bir rüzgâr seni kapıdan dışarı savurdu. Paşa odasındayken oraya girilmez.'); }]]);
}
ODA.pasa = {
  id: 'pasa', ad: 'Paşa\'nın odası', profil: 'ic', alan: [24, 158, 296, 194],
  gir: pasaGir,
  arka(g) {
    vgrad(g, 0, 0, 320, 104, ['#141e18', '#1c2a22', '#22322a']);
    for (let y = 8; y < 100; y += 12) for (let x = (y / 12 % 2) * 8; x < 320; x += 16) { R(g, x, y, 3, 3, '#2a3a30'); R(g, x + 1, y - 1, 1, 1, '#2a3a30'); }
    R(g, 0, 0, 320, 6, '#1a120a'); for (let x = 0; x < 320; x += 8) R(g, x, 5, 4, 2, '#a8842c');
    R(g, 0, 104, 320, 44, '#2a1a0e'); for (let x = 4; x < 320; x += 32) { R(g, x, 110, 28, 32, '#22140a'); R(g, x, 141, 28, 1, '#3a2414'); }
    vgrad(g, 0, 148, 320, 52, ['#3a2410', '#2a1a0a']); for (let y = 153; y < 200; y += 7) R(g, 0, y, 320, 1, '#1e1206');
    R(g, 60, 160, 200, 30, '#2a3a5a'); L(g, 63, 163, 257, 163, '#a8842c'); L(g, 63, 187, 257, 187, '#a8842c'); for (let x = 76; x < 250; x += 22) P(g, [x, 175, x + 6, 169, x + 12, 175, x + 6, 181], '#8a1c2b');
    // portre
    R(g, 38, 18, 44, 54, '#a8842c'); R(g, 41, 21, 38, 48, '#2a2018'); vgrad(g, 41, 21, 38, 48, ['#3a3020', '#1e1810']);
    R(g, 52, 44, 16, 25, '#14142a'); R(g, 53, 30, 14, 14, '#d8b890'); R(g, 53, 38, 14, 7, '#e8e8e8'); R(g, 53, 25, 14, 6, '#b01818'); R(g, 55, 34, 3, 1, '#000'); R(g, 62, 34, 3, 1, '#000'); R(g, 55, 32, 3, 1, '#4a3a2a'); R(g, 62, 32, 3, 1, '#4a3a2a');
    for (let i = 0; i < 4; i++) R(g, 58, 48 + i * 5, 4, 1, '#d8b040');
    // ters çevrilmiş çerçeve
    R(g, 92, 30, 28, 38, '#5a4028'); L(g, 92, 30, 120, 68, '#3a2814'); L(g, 120, 30, 92, 68, '#3a2814'); R(g, 104, 46, 4, 4, '#2a1a0a');
    // kitaplık
    R(g, 4, 30, 30, 118, '#3a2210'); for (let y = 36; y < 146; y += 22) { R(g, 6, y + 18, 26, 2, '#2a180a'); for (let x = 7; x < 31; x += 3) R(g, x, y + 4 + (x % 5), 2, 14 - (x % 5), ['#6a1a1a', '#1a3a5a', '#3a5a2a', '#8a6a2a'][x % 4]); }
    // pencere
    R(g, 228, 16, 64, 78, '#2a1a0e'); vgrad(g, 232, 20, 56, 38, ['#03041c', '#0a0e30', '#181848']); vgrad(g, 232, 58, 56, 32, ['#0a1650', '#030a30']);
    R(g, 259, 20, 2, 70, '#2a1a0e'); R(g, 232, 56, 56, 2, '#2a1a0e'); R(g, 224, 12, 6, 84, '#3a4a2a'); R(g, 290, 12, 6, 84, '#3a4a2a');
    // masa
    R(g, 106, 120, 108, 6, '#5a3216'); R(g, 106, 120, 108, 1, '#7a4a26'); R(g, 110, 126, 100, 22, '#4a2a12'); R(g, 110, 126, 100, 1, '#2a1608');
    for (let i = 0; i < 3; i++) { R(g, 116 + i * 32, 130, 26, 14, '#3a200e'); R(g, 127 + i * 32, 136, 4, 2, '#c8a040'); }
    R(g, 196, 112, 8, 8, '#1a1a2a'); R(g, 197, 110, 6, 2, '#c8a040'); L(g, 204, 104, 198, 112, '#e8e0d0');
    // sandalye
    R(g, 150, 98, 22, 4, '#3a1a0c'); R(g, 152, 102, 3, 20, '#3a1a0c'); R(g, 167, 102, 3, 20, '#3a1a0c'); R(g, 150, 92, 22, 7, '#6a1420');
    // kapılar
    R(g, 0, 150, 1, 1, '#000');
    R(g, 296, 76, 24, 74, '#4a2a14'); R(g, 299, 79, 18, 71, '#1a0e06'); hale(g, 306, 120, 14, '#c8a040', 0.5, 0.3);
  },
  on(g, t) {
    const F = G.F;
    if (!F.gunlukOkundu) { R(g, 140, 115, 22, 5, '#5a1a10'); R(g, 141, 114, 20, 2, '#e8dcc0'); }
    else { R(g, 132, 115, 36, 4, '#e8dcc0'); R(g, 149, 114, 2, 5, '#5a1a10'); }
    C(g, 186, 114, 2, '#e8e0c0'); R(g, 185, 108, 3, 6, '#f0ece0'); A(g, 0.7 + Math.sin(t * 9) * 0.2); R(g, 185, 104, 3, 4, '#ffb040'); A(g, 0.15); C(g, 186, 106, 10, '#ffd070'); A(g, 1);
    if (F.cerceve) { R(g, 92, 30, 28, 38, '#a8842c'); R(g, 95, 33, 22, 32, '#2a3040'); R(g, 102, 50, 9, 15, '#c8e0f0'); R(g, 102, 40, 9, 10, '#f0e0d0'); R(g, 101, 38, 11, 4, '#1a1010'); R(g, 101, 40, 2, 12, '#1a1010'); R(g, 110, 40, 2, 12, '#1a1010'); C(g, 113, 52, 3, '#c85a9a'); }
    su(g, t, 232, 60, 56, 30, '#1b2e88', 5);
  },
  ust(g, t) { if (!G.F.saatKuruldu) cizPasa(g, 161, 134, t, 0.72, true); },
  hs() {
    const F = G.F, L = [
      { n: 'Harem\'e dön', r: [0, 120, 22, 40], w: [26, 176], f() { git('harem', 270, 162); } },
      { n: 'Kitaplık', r: [4, 30, 30, 118], w: [36, 176], f() { soyle('Hukuk kitapları, kanunnameler. Paşa okuduğu her şeyin kenarına not düşmüş.'); } },
      { n: 'Paşa\'nın portresi', r: [38, 18, 44, 54], w: [62, 172], f() { soyle('Fesli, beyaz sakallı, nişanları göğsünde bir paşa. Gözleri ressamın elinden bile sert çıkmış.'); } },
      { n: 'Ters duran çerçeve', r: [90, 28, 32, 42], w: [106, 172], f() { if (!F.cerceve) { F.cerceve = 1; return soyle('Çerçeveyi duvarda çevirdin. Genç bir kız, elinde bir erguvan dalı. Alt köşede: "Nur, on yedi yaşında."'); } soyle('Nur. Gülümsemeye hazırlanırken çekilmiş gibi.'); } },
      { n: 'Pencere', r: [228, 16, 64, 78], f() { soyle('Pencereden rıhtım görünüyor. Sisin içinde bir fener ışığı kıpırdıyor, sonra kayboluyor.'); } },
      { n: 'Yazı masası', r: [106, 118, 108, 30], w: [160, 168], f() { soyle('Masada hokka, divit, mühür. Bir de deri kaplı, kalın bir defter.'); } },
      { n: 'Günlük', r: [130, 110, 38, 12], w: [150, 168], f(e) {
        if (e) return olmaz();
        if (!F.gunlukOkundu) { F.gunlukOkundu = 1; puan(5); deftereEkle('gunluk'); return; }
        kagitSonra = null; kagit('gunluk'); } },
      { n: 'Kütüphane', r: [296, 76, 24, 74], w: [292, 176], f() { git('kutuphane', 30, 178); } }
    ];
    if (!F.saatKuruldu) return L.map(h => h.n === 'Harem\'e dön' ? h : Object.assign({}, h, { f() {} }));
    return L;
  }
};

/* ---------- KÜTÜPHANE ---------- */
const KITAP_RENK = ['#6a1a1a', '#1a3a5a', '#3a5a2a', '#8a6a2a', '#4a2a4a', '#2a2a2a', '#7a3a1a'];
ODA.kutuphane = {
  id: 'kutuphane', ad: 'Kütüphane', profil: 'ic', alan: [24, 160, 296, 194],
  gir() { soyle(G.F.saatKuruldu ? 'Kütüphane. Paşa rahlenin başında, sırtı sana dönük, bir kitabı yüksek sesle okuyor. Seni fark etmiyor.' : 'Kütüphane. Tavana kadar kitap. Rahle boş; mum yanıyor ama kimse yok.'); },
  arka(g) {
    vgrad(g, 0, 0, 320, 160, ['#1a120c', '#24180e', '#2a1c10']);
    const raf = (x, w) => {
      R(g, x, 10, w, 146, '#3a2210'); R(g, x, 10, w, 3, '#5a3418');
      for (let y = 16; y < 150; y += 26) {
        R(g, x + 2, y + 22, w - 4, 3, '#2a180a');
        for (let k = x + 3, i = 0; k < x + w - 4; i++) { const bw = 3 + ((k * 7 + y) % 3), bh = 16 + ((k * 13 + y) % 6); R(g, k, y + 22 - bh, bw, bh, KITAP_RENK[(k + y + i) % 7]); R(g, k, y + 22 - bh + 3, bw, 1, '#c8a040'); k += bw + 1; }
      }
    };
    raf(4, 76); raf(232, 84);
    // pencere (orta)
    R(g, 112, 20, 96, 92, '#2a1a0e'); vgrad(g, 116, 24, 88, 50, ['#03041c', '#0a0e30', '#181848']); vgrad(g, 116, 74, 88, 34, ['#0a1650', '#030a30']);
    R(g, 159, 24, 2, 84, '#2a1a0e'); R(g, 116, 64, 88, 2, '#2a1a0e'); C(g, 186, 40, 5, '#fff2c0');
    vgrad(g, 0, 156, 320, 44, ['#3a2410', '#2a1a0a']); for (let y = 160; y < 200; y += 7) R(g, 0, y, 320, 1, '#1e1206');
    // rahle
    P(g, [140, 138, 180, 138, 172, 152, 148, 152], '#5a3216'); P(g, [144, 124, 160, 132, 176, 124, 160, 140], '#6a4020'); R(g, 158, 122, 4, 18, '#3a200e');
    R(g, 146, 120, 28, 6, '#e8dcc0'); R(g, 159, 119, 2, 8, '#8a1c2b');
    // küre
    R(g, 92, 132, 4, 22, '#3a2210'); C(g, 94, 124, 10, '#2a4a6a'); C(g, 92, 122, 4, '#3a6a3a'); C(g, 98, 127, 3, '#3a6a3a'); g.strokeStyle = '#a8842c'; g.beginPath(); g.arc(94, 124, 11, -2, 1.2); g.stroke();
    R(g, 0, 150, 1, 1, '#000');
  },
  on(g, t) {
    const F = G.F;
    C(g, 186, 136, 2, '#e8e0c0'); R(g, 185, 128, 3, 8, '#f0ece0'); R(g, 182, 136, 9, 3, '#a8842c'); A(g, 0.7 + Math.sin(t * 9) * 0.2); R(g, 185, 124, 3, 4, '#ffb040'); A(g, 0.15); C(g, 186, 126, 12, '#ffd070'); A(g, 1);
    // Leyla ile Mecnun
    if (!F.gecit) { R(g, 262, 98, 5, 18, '#a01818'); R(g, 262, 100, 5, 1, '#e8c060'); R(g, 262, 112, 5, 1, '#e8c060'); }
    else { R(g, 262, 104, 5, 12, '#a01818'); R(g, 236, 70, 76, 86, '#060404'); R(g, 236, 70, 76, 3, '#3a2210'); for (let i = 0; i < 6; i++) R(g, 246 + i * 6, 120 + i * 6, 40 - i * 6, 3, '#2a2420'); A(g, 0.25); R(g, 240, 90, 68, 60, '#2a3a6a'); A(g, 1); }
    su(g, t, 116, 76, 88, 32, '#1b2e88', 5);
  },
  ust(g, t) { if (G.F.saatKuruldu) cizPasa(g, 160, 162, t, 0.7); },
  hs() {
    const F = G.F, L = [
      { n: 'Paşa\'nın odasına dön', r: [0, 150, 22, 50], w: [26, 180], f() { git('pasa', 290, 178); } },
      { n: 'Kitaplar', r: [4, 10, 76, 146], w: [60, 180], f() { soyle('Divanlar, tarihler, ciltli gazete koleksiyonları. Hepsinin sırtı aynı ustanın elinden çıkmış.'); } },
      { n: 'Kitaplar', r: [232, 10, 84, 146], w: [262, 180], f() { soyle('Bu raflarda şiir kitapları. Fuzuli, Nedim, Şeyh Galib. Birinin sırtı ötekilerden çok daha aşınmış.'); } },
      { n: 'Pencere', r: [112, 20, 96, 92], f() { soyle('Pencereden Boğaz. Sis yükseliyor, karşı kıyının ışıkları birer birer kayboluyor.'); } },
      { n: 'Küre', r: [82, 112, 24, 42], w: [96, 180], f() { soyle('Eski bir yerküre. Haritada sınırlar bugünküler değil.'); } },
      { n: 'Rahle', r: [140, 118, 40, 34], w: [150, 182], f() { soyle(F.saatKuruldu ? 'Rahlenin başında Paşa okuyor. Yaklaşmaya cesaret edemiyorsun.' : 'Rahlede açık bir kitap: Leyla ile Mecnun. Bir sayfanın kenarı kıvrılmış.'); } },
      { n: F.gecit ? 'Gizli geçit' : 'Leyla ile Mecnun', r: F.gecit ? [236, 70, 76, 86] : [258, 94, 14, 24], w: [254, 180], f(e) {
        if (!F.gecit) { if (e) return olmaz(); F.gecit = 1; puan(5); SES.efekt.tas(); return soyle('Aşınmış kırmızı cildi çektin. Kitap yarıya kadar çıktı, tık! Raf bir kapı gibi içeri döndü. Ardında aşağıya inen nemli taş basamaklar.'); }
        if (!var_('lambaY')) return soyle('Basamaklar zifiri karanlığa iniyor. Işıksız inmem.');
        git('sarnic', 40, 184); } }
    ];
    if (F.saatKuruldu) L.push({ n: 'Paşa', r: [148, 100, 26, 64], w: [130, 184], f(e) {
      if (e === 'yuzuk') return soyle('Paşa yüzüğe bakmadı bile. Gözleri kitapta, dudakları kıpırdıyor: <b>"...Leyla, Leyla..."</b>');
      if (e) return soyle('Paşa seni duymuyor bile.');
      soyle('Paşa kendi kendine mırıldanıyor: <b>"Kapıyı ben kapadım... Su bilir saklamayı... Su bilir..."</b>'); } });
    return L;
  }
};

/* ---------- ÇATI ARASI ---------- */
/* Zamanlı tehlike (Hugo'daki yarasalar gibi): lambanın ışığı yarasaları uyandırır, süre bitmeden ışığı saklamak gerekir. */
let yarasa = null; // { durum: 'asili' | 'ucus' | 'gidis', t }
function yarasaKur() {
  yarasa = null;
  if (!G || G.gece !== 3 || G.F.yarasaGitti) return;
  yarasa = { durum: 'asili', t: simdi() };
  zamanlar.push(setTimeout(yarasaUyan, 1600));
}
function yarasaUyan() {
  if (!yarasa || yarasa.durum !== 'asili' || !G || G.oda !== 'cati' || !oyunda) return;
  yarasa.durum = 'ucus'; yarasa.t = simdi(); SES.efekt.kanat();
  soyle('Lambanın ışığı kirişteki yarasaları uyandırdı! Kanat kanat üstüne sana doğru geliyorlar. <b>Işığı sakla!</b>');
  sayacBasla(7, () => {
    yarasa = null; SES.efekt.kanat();
    olum('Yarasalar lambanın ışığına üşüştü. Kanatların arasında merdiveni ıskaladın ve kendini haremin halısında buldun. Yarasalar yukarıda hâlâ kıkırdıyor.');
  });
}
function yarasaSaklan() {
  sayacDur(); yarasa.durum = 'gidis'; yarasa.t = simdi(); G.F.yarasaGitti = 1; SES.efekt.kanat();
  soyle('Lambayı sandığın içine sokup kapağı aralık bıraktın, kendin de arkasına çömeldin. Işığı kaybeden yarasalar yuvarlak pencereden gecenin içine döküldü.');
}
function yarasaKonum(i, t) {
  const h = G.kahraman, a = t * 4 + i * 0.63, r = 26 + (i % 3) * 12;
  return [h.x + Math.cos(a) * r, h.y - 44 + Math.sin(a * 1.3) * 16];
}
function yarasaTek(g, x, y, t, i) {
  const k = Math.sin(t * 28 + i * 2) > 0 ? -3 : 2;
  R(g, x - 1, y - 1, 3, 3, '#0a0608');
  P(g, [x - 1, y, x - 7, y + k, x - 4, y + 2], '#140c10');
  P(g, [x + 1, y, x + 7, y + k, x + 4, y + 2], '#140c10');
}
function yarasaCiz(g, t) {
  if (!yarasa) return;
  if (yarasa.durum === 'asili') {
    for (let i = 0; i < 8; i++) { const x = 60 + i * 10 + (i % 2) * 3, y = 68 + Math.sin(t * 1.5 + i) * 0.5; R(g, x, y, 3, 6, '#0c080a'); R(g, x - 1, y, 5, 1, '#0c080a'); }
    return;
  }
  const n = 10;
  if (yarasa.durum === 'ucus') { for (let i = 0; i < n; i++) { const [x, y] = yarasaKonum(i, t); yarasaTek(g, x, y, t, i); } return; }
  const u = (simdi() - yarasa.t) / 1.8;
  if (u >= 1) { yarasa = null; return; }
  for (let i = 0; i < n; i++) { const [x0, y0] = yarasaKonum(i, yarasa.t); const v = Math.min(1, u * (1 + i * 0.08)); A(g, 1 - v * 0.6); yarasaTek(g, x0 + (160 - x0) * v, y0 + (30 - y0) * v - Math.sin(v * Math.PI) * 18, t, i); A(g, 1); }
}
function yarasaGoz(g, t) { // karanlığın üstünde kırmızı gözler
  if (!yarasa || yarasa.durum !== 'ucus') return;
  for (let i = 0; i < 10; i++) { const [x, y] = yarasaKonum(i, t); R(g, x - 1, y - 1, 1, 1, '#ff3a2a'); R(g, x + 1, y - 1, 1, 1, '#ff3a2a'); }
}
ODA.cati = {
  id: 'cati', ad: 'Çatı arası', profil: 'cati', alan: [40, 160, 290, 194],
  gir() { yarasaKur(); soyle(G.F.yem ? 'Çatı arası. Güvercinler aşağıda ekmek kırıntılarıyla meşgul.' : 'Çatı arası. Kirişlerden ay ışığı sızıyor. Bir kirişin üstünde güvercinler uyuklamış; yuvalarında pirinç bir şey parlıyor.'); },
  tehlike() { yarasaKur(); },
  tehlikeVar() { return !!yarasa && yarasa.durum === 'ucus'; },
  son(g, t) { yarasaGoz(g, t); },
  arka(g) {
    vgrad(g, 0, 0, 320, 200, ['#14100c', '#1e1812', '#2a2018']);
    P(g, [0, 0, 160, 0, 0, 120], '#0e0a08'); P(g, [320, 0, 160, 0, 320, 120], '#0e0a08');
    for (let i = 0; i < 7; i++) { L(g, 160, 0, i * 54 - 2, 200, '#3a2a1a', 4); }
    R(g, 0, 60, 320, 8, '#4a3420'); R(g, 0, 60, 320, 2, '#5a4428'); R(g, 0, 120, 320, 6, '#3a2a1a');
    // yuvarlak pencere
    C(g, 160, 30, 14, '#3a2a1a'); C(g, 160, 30, 11, '#0a0e30'); C(g, 166, 26, 3, '#fff2c0'); L(g, 149, 30, 171, 30, '#3a2a1a', 2); L(g, 160, 19, 160, 41, '#3a2a1a', 2);
    // zemin tahtaları
    vgrad(g, 0, 150, 320, 50, ['#3a2a18', '#2a1e10']); for (let y = 155; y < 200; y += 6) R(g, 0, y, 320, 1, '#1a120a');
    // sandıklar
    R(g, 20, 130, 50, 30, '#4a2a14'); R(g, 20, 130, 50, 4, '#6a4020'); R(g, 43, 140, 4, 6, '#a8842c');
    R(g, 34, 112, 30, 20, '#5a3a20'); R(g, 34, 112, 30, 3, '#7a5030');
    // terzi mankeni ve gelinlik
    R(g, 252, 160, 3, 16, '#3a2a1a'); R(g, 244, 174, 18, 3, '#3a2a1a'); P(g, [240, 162, 266, 162, 260, 118, 246, 118], '#e8e4dc'); P(g, [246, 118, 260, 118, 262, 96, 244, 96], '#f0ece4'); C(g, 253, 92, 5, '#c8b8a0');
    for (let i = 0; i < 5; i++) R(g, 244 + i * 4, 150, 2, 8, '#d8d0c4');
    // kiriş üstünde yuva
    E(g, 226, 58, 16, 4, '#5a4a2a'); for (let i = 0; i < 10; i++) L(g, 212 + i * 3, 56 + (i % 2), 216 + i * 3, 60, '#7a6a3a');
  },
  on(g, t) {
    const F = G.F;
    for (let i = 0; i < 3; i++) { A(g, 0.07 + Math.sin(t * 0.7 + i) * 0.02); P(g, [100 + i * 60, 0, 112 + i * 60, 0, 140 + i * 60, 200, 116 + i * 60, 200], '#c8c8e8'); A(g, 1); }
    for (let i = 0; i < 14; i++) { const x = 100 + i * 9 + Math.sin(t * 0.5 + i) * 10, y = (t * (3 + i % 4) + i * 17) % 200; A(g, 0.5); R(g, x, y, 1, 1, '#e8e0c8'); A(g, 1); }
    if (!F.kurma) { R(g, 228, 53, 6, 3, '#d8b040'); A(g, 0.5 + Math.sin(t * 4) * 0.3); R(g, 230, 52, 1, 1, '#fff8c0'); A(g, 1); }
    yarasaCiz(g, t);
    if (!F.yem) { cizGuvercin(g, 214, 56, t, 0); cizGuvercin(g, 232, 55, t, 1); cizGuvercin(g, 244, 58, t, 2); }
    else { const u = Math.min(1, (simdi() - F.yemT) / 1.5);
      [[214, 56, 120, 172], [232, 55, 132, 176], [244, 58, 144, 171]].forEach(([x0, y0, x1, y1], i) => { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 20; cizGuvercin(g, x, y, t, i, u < 1); });
      for (let i = 0; i < 8; i++) R(g, 116 + (i * 7) % 34, 172 + (i % 3) * 2, 2, 1, '#c08a40'); }
  },
  isik(t) { const h = G.kahraman; return { isiklar: [{ x: h.x, y: h.y - 22, r: 118 + Math.sin(t * 11) * 4 }, { x: 160, y: 30, r: 40 }, { x: 228, y: 58, r: 34 }], taban: 0.8 }; },
  hs() {
    const F = G.F, L = [
      { n: 'Aşağı in', r: [140, 182, 40, 18], w: [160, 190], f() { git('harem', 138, 162); } },
      { n: 'Sandıklar', r: [18, 110, 54, 52], w: [56, 176], f() {
        if (yarasa && yarasa.durum === 'ucus') return yarasaSaklan();
        soyle('Naftalin kokan sandıklar. Birinde çocuk elbiseleri, birinde çeyiz örtüleri.'); } },
      { n: 'Yarasalar', r: [56, 62, 84, 22], gizli: !yarasa || yarasa.durum !== 'asili', f(e) {
        if (e === 'lambaY') return soyle('Lambayı kirişe doğru kaldırdın. Baş aşağı sallanan kara keseler kıpırdandı. Işığı hiç sevmiyorlar... ama ışığa da bir o kadar meraklılar.');
        if (e) return olmaz();
        soyle('Kirişin altında baş aşağı asılı onlarca yarasa. Şimdilik uyuyorlar.'); } },
      { n: 'Gelinlik', r: [238, 86, 30, 92], w: [236, 182], f() { soyle('Bir terzi mankeninin üstünde yarım dikilmiş bir gelinlik. Eteğinin ucunda iğneler hâlâ takılı. Hiç giyilmemiş.'); } },
      { n: 'Yuvarlak pencere', r: [146, 16, 28, 28], f() { soyle('Yuvarlak bir pencere. Ay, camdaki örümcek ağının içine yakalanmış gibi.'); } },
      { n: F.yem ? 'Güvercin yuvası' : 'Güvercinler', r: [204, 40, 50, 24], w: [226, 176], f(e) {
        if (!F.yem) {
          if (e === 'ekmek') { birak('ekmek'); F.yem = 1; F.yemT = simdi(); puan(5); SES.efekt.kanat(); return soyle('Bayat ekmeği ufalayıp tahtalara serptin. Güvercinler kanat çırpıp kırıntılara indi.'); }
          if (e) return olmaz();
          SES.efekt.kanat(); return soyle('Elini yuvaya uzattın; güvercinler kanat çırpıp parmaklarını gagaladı. Yuvayı bırakmaya hiç niyetleri yok.'); }
        if (!F.kurma) { if (e) return olmaz(); F.kurma = 1; puan(5); al('kurma'); return soyle('Kirişin üstündeki yuvadan pirinç bir saat kurma anahtarı çıkardın. Güvercinler parlak şeyleri sever.'); }
        soyle('Boş bir yuva. Biraz saman, biraz tüy.'); } }
    ];
    return L;
  }
};

/* ---------- SARNIÇ ---------- */
const BALIK = [...Array(6)].map((_, i) => ({ y: 130 + i * 6, h: 8 + i * 3, p: i * 50 }));
/* Zamanlı tehlike (Hugo'daki mumya gibi): muska alınınca sarnıcın bekçisi merdivenin dibinden çıkar, Cemil'i kovalar.
   Kurtuluş: bekçi taş başın önüne geldiğinde lambayı o başın gözlerine tutmak. Yanlış yerde durana bekçi yetişir. */
const MEDUSA_X = 87;
let iye = null; // { durum: 'kovala' | 'tas', x, son, cik }
function iyeUyan() {
  if (!G || G.oda !== 'sarnic' || G.F.iyeTas || iye || !oyunda) return;
  iye = { durum: 'kovala', x: 16, son: simdi(), cik: simdi() }; SES.efekt.hayalet(); SES.efekt.su();
  soyle('Zincir suyu çalkaladı. Merdivenin dibinde kara suyun içinden yosunlu, iri bir şey doğruldu: <b>sarnıcın bekçisi!</b> Merdiven onun arkasında kaldı. Sana doğru süzülüyor...');
  zamanlar.push(setTimeout(() => { if (iye && iye.durum === 'kovala' && G.oda === 'sarnic') soyle('Bekçi ağır ağır yaklaşıyor. Baş aşağı taş başın gözleri suyun üstünde parlıyor gibi...'); }, 3200));
}
function iyeGuncelle() {
  if (!iye || iye.durum !== 'kovala') return;
  const now = simdi();
  if (!oyunda || mesgul || perdeAcik()) { iye.son = now; return; }
  const dt = Math.min(0.1, now - iye.son), h = G.kahraman, d = h.x - iye.x; iye.son = now;
  if (now - iye.cik < 1) return; // sudan doğruluyor
  iye.x += Math.sign(d) * Math.min(Math.abs(d), 12 * dt);
  if (Math.abs(h.x - iye.x) < 9) {
    iye = null; SES.efekt.su();
    olum('Sarnıcın bekçisi seni yosunlu kollarına aldı ve kara suyun dibine, sütunların arasına götürdü. Taş başın gözleri olanı baştan sona seyretti.');
  }
}
function iyeCiz(g, t) {
  const F = G.F, tas = F.iyeTas, x = tas ? F.iyeX : iye && iye.x;
  if (x == null || (!tas && !iye)) return;
  const u = tas ? 1 : Math.min(1, (simdi() - iye.cik) / 1);
  const gov = tas ? '#5e5458' : '#1c2a22', bas = tas ? '#6e6468' : '#24362a', yosun = tas ? '#4e4448' : '#3a5a32';
  const y0 = 170 - u * 46, sal = tas ? 0 : Math.sin(t * 2) * 1.5;
  E(g, x + sal, y0 + 26, 10, Math.max(1, 24 * u), gov);
  C(g, x + sal, y0 + 2, 7, bas);
  for (let i = 0; i < 6; i++) L(g, x - 7 + i * 3 + sal, y0 + 2, x - 8 + i * 3 + Math.sin(t * 3 + i) * (tas ? 0 : 1.5), y0 + 18 + (i % 3) * 5, yosun);
  if (!tas) { const yon = Math.sign(G.kahraman.x - x) || 1; L(g, x + yon * 6, y0 + 16, x + yon * 18, y0 + 12 + Math.sin(t * 5) * 3, gov, 3); L(g, x - yon * 6, y0 + 16, x - yon * 12, y0 + 22, gov, 3); }
  su(g, t, x - 16, 166, 32, 6, '#2a4a6a', 3);
}
function iyeGoz(g, t) {
  if (!iye || iye.durum !== 'kovala') return;
  const u = Math.min(1, (simdi() - iye.cik) / 1), y = 170 - u * 46 + 1, x = iye.x + Math.sin(t * 2) * 1.5;
  A(g, 0.6 + Math.sin(t * 6) * 0.3); R(g, x - 3, y, 2, 1, '#c8f0a0'); R(g, x + 2, y, 2, 1, '#c8f0a0'); A(g, 1);
}
function medusaLamba() {
  if (iye && iye.durum === 'kovala') {
    if (Math.abs(iye.x - MEDUSA_X) < 36) {
      iye.durum = 'tas'; G.F.iyeTas = 1; G.F.iyeX = Math.round(iye.x); iye = null; SES.efekt.tas();
      return soyle('Lambayı taş başın yüzüne tuttun. Işık o taş gözlere vurdu, gözlerden suya, sudan bekçinin yüzüne sıçradı. Bekçi olduğu yerde dondu... ve taş kesildi. Bu baş bin beş yüz yıldır bu anı bekliyormuş.');
    }
    return soyle('Taş gözler ışıkta parladı ama bekçi daha uzakta. O gözlerin önüne gelmesini bekle!');
  }
  soyle('Lambayı taş başa tuttun. Gözleri bir an parladı, suyun yüzüne ışıktan bir yol çizdi.');
}
ODA.sarnic = {
  id: 'sarnic', ad: 'Sarnıç', profil: 'sarnic', alan: [30, 172, 290, 194],
  gir() { this.tehlike(); soyle('Sarnıç. Suyun içinden yükselen sütunlar karanlığa kadar sıra sıra gidiyor. Damlaların sesi kubbelerde yankılanıyor.'); },
  tehlike() { iye = null; if (G.F.muska && !G.F.iyeTas) zamanlar.push(setTimeout(iyeUyan, 2200)); },
  tehlikeVar() { return !!iye && iye.durum === 'kovala'; },
  son(g, t) { iyeGoz(g, t); },
  arka(g) {
    vgrad(g, 0, 0, 320, 200, ['#120c10', '#1a1218', '#20161c']);
    // derinlikte sütunlar
    const sutun = (x, w, y0, y1, c, c2) => { R(g, x, y0, w, y1 - y0, c); R(g, x, y0, Math.max(1, w / 4), y1 - y0, c2); R(g, x - w * 0.3, y0, w * 1.6, Math.max(2, w / 3), c2); };
    for (let k = 0; k < 4; k++) { const s = 0.4 + k * 0.2, w = 6 * s * 2, top = 30 - k * 6, alt = 120 + k * 8, c = ['#2a2224', '#342a2c', '#40363a', '#4e4448'][k], c2 = ['#342a2c', '#40363a', '#4e4448', '#5e5458'][k];
      for (let i = 0; i < 6 - k; i++) { const x = 20 + i * (300 / (6 - k)) + k * 10; sutun(x, w, top, alt, c, c2); }
      g.strokeStyle = c2; g.lineWidth = 1 + k; for (let i = 0; i < 6 - k; i++) { const x = 20 + i * (300 / (6 - k)) + k * 10 + w / 2, x2 = 20 + (i + 1) * (300 / (6 - k)) + k * 10 + w / 2; g.beginPath(); g.moveTo(x, top); g.quadraticCurveTo((x + x2) / 2, top - 14 - k * 4, x2, top); g.stroke(); } g.lineWidth = 1; }
    // su
    vgrad(g, 0, 118, 320, 56, ['#0a1418', '#06101a', '#040a12']);
    // ikinci sütun (öne yakın, zincirli)
    R(g, 196, 20, 18, 140, '#5e5458'); R(g, 196, 20, 5, 140, '#6e6468'); R(g, 190, 18, 30, 6, '#6e6468');
    for (let i = 0; i < 9; i++) R(g, 198, 40 + i * 12, 14, 1, '#4a4044');
    // ters Medusa başlı sütun kaidesi
    R(g, 76, 112, 22, 50, '#5e5458'); R(g, 76, 112, 6, 50, '#6e6468'); E(g, 87, 160, 16, 12, '#6e6468'); R(g, 81, 157, 3, 2, '#2a2224'); R(g, 90, 157, 3, 2, '#2a2224'); R(g, 84, 163, 6, 1, '#2a2224');
    for (let i = 0; i < 7; i++) L(g, 87 + Math.cos(i) * 12, 160 + Math.sin(i) * 9, 87 + Math.cos(i) * 18, 160 + Math.sin(i) * 13, '#5e5458', 2);
    // taş yürüme yolu
    R(g, 0, 172, 320, 28, '#3a3236'); R(g, 0, 172, 320, 2, '#5a5054'); for (let x = 0; x < 320; x += 24) R(g, x, 174, 1, 26, '#2a2226');
    for (let i = 0; i < 5; i++) R(g, 0, 150 + i * 5, 26 - i * 4, 5, i % 2 ? '#3a3236' : '#443a3e');
  },
  on(g, t) {
    const F = G.F;
    su(g, t, 0, 118, 320, 54, '#2a4a6a', 3);
    iyeGuncelle(); iyeCiz(g, t);
    BALIK.forEach(b => { const x = ((t * b.h + b.p) % 360) - 20; R(g, x, b.y + Math.sin(t * 2 + b.p) * 2, 5, 2, '#d87030'); R(g, x - 2, b.y + Math.sin(t * 2 + b.p) * 2, 2, 2, '#b85020'); });
    // zincir
    for (let i = 0; i < (F.muska ? 6 : 12); i++) { const y = 96 + i * 5; R(g, 214 + (i % 2), y, 3, 4, '#7a7a84'); R(g, 215 + (i % 2), y + 1, 1, 2, '#2a2a30'); }
    if (!F.muska) { A(g, 0.5 + Math.sin(t * 3) * 0.2); P(g, [216, 152, 221, 157, 216, 162, 211, 157], '#c8c8d4'); A(g, 1); }
    for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i * 0.33) % 1; A(g, 1 - p); g.strokeStyle = '#6a8aaa'; g.beginPath(); g.ellipse(60 + i * 90, 140 + i * 6, p * 10, p * 3, 0, 0, Math.PI * 2); g.stroke(); A(g, 1); }
  },
  isik(t) { const h = G.kahraman; return { isiklar: [{ x: h.x, y: h.y - 22, r: 124 + Math.sin(t * 11) * 4 + Math.sin(t * 7) * 3 }], taban: 0.84 }; },
  hs() {
    const F = G.F, L = [
      { n: 'Merdiven', r: [0, 146, 28, 30], w: [36, 184], f() { if (iye && iye.durum === 'kovala') return; git('kutuphane', 254, 180); } },
      { n: 'Su', r: [0, 118, 320, 54], w: 'kenar', f(e) { if (e === 'sirik') return soyle('Sırığı kara suya daldırdın; dibe değmedi bile. Bu suyun dibi yok gibi.'); if (e) return olmaz(); olum('Sarnıcın kara suyu sandığından derinmiş. Balıklar seni bir süre seyretti.'); } },
      { n: 'Sütunlar', r: [0, 10, 180, 108], f() { soyle('Sıra sıra sütunlar. Kimi yivli, kimi gözyaşı desenli. Bin beş yüz yıllık bir sessizlik.'); } },
      { n: F.iyeTas ? 'Taş bekçi' : 'Sarnıcın bekçisi', r: [((F.iyeTas ? F.iyeX : iye ? iye.x : -99) - 12), 116, 24, 56], gizli: !F.iyeTas && !iye, f(e) {
        if (F.iyeTas) return soyle('Yosunları bile taş kesilmiş bir bekçi. Bakışları hâlâ merdivende.');
        if (e === 'lambaY') return soyle('Lambayı bekçiye salladın. Hiç umurunda olmadı; ışık ona değil, başka gözlere lazım.');
        if (e) return olmaz();
        soyle('Ona dokunmak mı? Asla!'); } },
      { n: 'Baş aşağı taş baş', r: [70, 108, 36, 64], w: [88, 184], f(e) {
        if (e === 'lambaY') return medusaLamba();
        if (e) return olmaz();
        soyle('Bir sütunun kaidesinde ters konmuş, saçları yılan taş bir kadın başı. Gözleri suya bakıyor.'); } },
      { n: 'İkinci sütun', r: [188, 18, 34, 150], w: [206, 182], f(e) {
        if (F.muska) { if (e) return olmaz(); return soyle('Zincir boşta sallanıyor.'); }
        if (e === 'sirik') { F.muska = 1; puan(5); SES.efekt.zincir(); al('muska'); zamanlar.push(setTimeout(iyeUyan, 2200)); return soyle('Sırığın kancasını suyun altındaki zincire geçirdin, çektin. Zincirin ucunda gümüş bir muskalık! Soğuk, sanki buz kesmiş. Aldın.'); }
        if (e) return olmaz();
        soyle('Sütunun belinden bir zincir suya iniyor. Ucunda bir şey parlıyor ama elin yetişmez; suyun içine uzanmak lazım.'); } }
    ];
    return L;
  }
};

/* ---------- FİNAL ---------- */
BIRLES['lambaY+muska'] = () => {
  if (G.oda !== 'harem') return soyle('Burada değil. Bu muska Nur\'un aynasının önünde yanmalı.');
  finalYak();
};
function finalYak() {
  const F = G.F; birak('muska'); puan(5); F.finalBasladi = 1;
  sahne([[0, () => { SES.efekt.kibrit(); soyle('Muskayı lambanın alevine tuttun. Gümüşün içindeki kâğıt kıvrıldı, mavi bir alevle yandı.'); }],
    [2800, () => { SES.efekt.cam(); F.aynaKirik = 1; soyle('Aynada bir çatırtı! Cam, örümcek ağı gibi baştan başa çatladı.'); }],
    [5600, () => { F.nerminCikti = 1; soyle('Nermin çatlağın arasından dışarı adım attı, soluk soluğa boynuna sarıldı: <b>"Cemil! Çıktım!"</b>'); }],
    [9200, () => { F.nurGorundu = 1; SES.efekt.hayalet(); soyle('Kırık aynanın önünde bir genç kız beliriyor. Saçları omzunda, parmakları boş. Nur. Gözleri cebine kayıyor.'); }]]);
}
function finalYuzuk() {
  const F = G.F; birak('yuzuk'); puan(5);
  sahne([[0, () => soyle('Yüzüğü uzattın. Nur\'un soluk parmakları yüzüğü aldı; yüzük onun elinde yeniden ışıdı.')],
    [3600, () => { F.nurGitti = 1; soyle('Nur gülümsedi. Sonra merdivene süzüldü, aşağıya, rıhtıma doğru. Bu sefer eşikte durmadı.'); }],
    [7200, () => { git('final', 196, 174, true); G.F.finalT = simdi(); G.safak = simdi(); soyle('Rıhtımda şafak sökmüş. Sisin içinden fenerli bir kayık yaklaşıyor. Kürekte kasketli bir delikanlı.'); }],
    [11000, () => { SES.sarki(0.8); soyle('Kayığın içinden tanıdık bir şarkı yükseliyor. "Paşama." Selim, Nur\'a el uzattı.'); }],
    [16500, () => { SES.efekt.hayalet(); soyle('Nur kayığa bindi. Cumbadan yaşlı bir ses titredi: <b>"Affet beni kızım..."</b> Nur başını çevirdi, cumbaya uzun uzun baktı. Sonra başını salladı.'); }],
    [23000, () => { SES.efekt.vapur(0.09); soyle('Kayık sise karıştı. İlk vapur düdüğünü çaldı.'); }],
    [27500, () => geceBitti()]]);
}
const SAFAK_PAL = { gok: ['#2a2a6a', '#5a4a8a', '#b8708a', '#f0a070', '#f8d090'], tepe: '#3a2a4a', tepe2: '#4a3a5a', siluet: '#2a1e3a', su: ['#d8a08a', '#9a7a8a', '#6a5a7a', '#3a3a6a'], yildiz: false, kopru: '#3a2a4a', parilti: '#f8c8a8', isik: '#ffe0a0' };
ODA.final = {
  id: 'final', ad: 'Rıhtım', profil: 'sabah', alan: [150, 160, 230, 190],
  kahramanYok() { return false; },
  arka(g) {
    bogazArka(g, SAFAK_PAL, false); rihtimZemin(g);
    fener(g, 104, 146); yaliCephe(g, true);
  },
  on(g, t) {
    const F = G.F, e = F.finalT ? simdi() - F.finalT : 0;
    const gy = Math.max(46, 78 - e * 1.6); A(g, 0.35); C(g, 150, gy, 22, '#ffd890'); A(g, 1); C(g, 150, gy, 10, '#fff0c0');
    yaliArkasi(g, () => bogazOn(g, t, SAFAK_PAL, false));
    for (let y = 80; y < 128; y += 3) { const w = 6 + Math.sin(t * 2 + y) * 3; R(g, 150 - w / 2 + Math.sin(t + y * 0.3) * 2, y, w, 1, '#fff0c0'); }
    // kayık
    let kx = -60 + Math.min(1, e / 6) * 190; if (e > 17) kx = 130 - (e - 17) * 22;
    const ka = e > 17 ? Math.max(0, 1 - (e - 17) / 7) : 0.9;
    cizSelimKayik(g, kx, 118, t, ka);
    // Nur
    if (e < 10) { const u = Math.max(0, Math.min(1, (e - 3) / 6)); cizNur(g, 262 - u * 130, 150 - u * 28, t, 0.7); }
    else if (ka > 0) cizNur(g, kx - 12, 116, t, 0.7 * ka);
    // Paşa cumbada
    if (e > 12) cizPasa(g, 256, 82, t, Math.min(0.55, (e - 12) / 3), true);
    // sis
    for (let i = 0; i < 7; i++) { const x = ((t * (4 + i) + i * 70) % 440) - 60; A(g, 0.16); E(g, x, 112 + i * 6, 56, 6, '#f0e0f0'); A(g, 1); }
  },
  ust(g) { cizNermin(g, 214, 176); },
  hs() { return []; }
};
