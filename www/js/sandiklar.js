/* Kırmızı Yalı — Yalının Sandıkları: 1923 bölümlük meydan okuma (Emre, 19 Aralık 2026: "1923 bölüm").
   Üç gecelik hikâye aynen kalır. Birinci Gece bitince ana menüde "Yalının Sandıkları" açılır:
   yalının 14 odasında 1923 sandık, her biri Nur'un sandıkçığındaki çini düğmelerle kilitli.
   Oyuncu sırayı tahmin eder; her denemeden sonra kilit "pirinç" (doğru çini, doğru yuva) ve
   "gümüş" (doğru çini, yanlış yuva) çivilerle cevap verir. Zorluk yavaş artar, tavanlanır:
   3 → 4 → 5 yuva, 4 → 6 çini, 300. sandıktan sonra aynı çini iki kez de girebilir.
   Her sandığın deneme hakkı, en kötü durumda en iyi oyunun gerektirdiğinden en az iki fazladır
   (denetim: araclar/testler/sandik-denetimi.mjs). 38 kuralı ortak çekirdekle: üç gece + sandıklar
   tek sayıda (gece 1-3, sandık n = 3 + n). MrAnduvOS'ta (window.MRANDUVOS) hepsi açık. */
'use strict';
const SANDIK_TOPLAM = 1923;
const SANDIK_SIMGE = ['lale', 'servi', 'karanfil', 'hilal', 'nar', 'gul'];
const SANDIK_AD = { lale: ['Lale', 'Tulip'], servi: ['Servi', 'Cypress'], karanfil: ['Karanfil', 'Carnation'], hilal: ['Hilal', 'Crescent'], nar: ['Nar', 'Pomegranate'], gul: ['Gül', 'Rose'] };
// Oda → hangi gecenin çizimiyle (oda adları TR/EN)
const SANDIK_ODA = [
  ['rihtim', 1, 'Rıhtım', 'Quay'], ['sofa', 1, 'Sofa', 'Hall'], ['mutfak', 1, 'Mutfak', 'Kitchen'], ['kayikhane', 1, 'Kayıkhane', 'Boathouse'],
  ['bahce', 2, 'Bahçe', 'Garden'], ['limonluk', 2, 'Limonluk', 'Orangery'], ['hamam', 2, 'Hamam', 'Bath'], ['kuyu', 2, 'Kuyu', 'Well'],
  ['hazire', 2, 'Hazire', 'Graveyard'], ['pasa', 3, 'Paşa\'nın odası', 'Pasha\'s room'], ['kutuphane', 3, 'Kütüphane', 'Library'],
  ['cati', 3, 'Çatı katı', 'Attic'], ['sarnic', 3, 'Sarnıç', 'Cistern'], ['harem', 1, 'Harem', 'Harem']
];
const sEN = () => !!(window.DIL && DIL.kod === 'en');
const sT = (tr, en) => sEN() ? en : tr;

function sandikRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* Bölüm ayarı (i: 0..1922). Yalnız saf hesap; test ve oyun aynı işlevi kullanır. */
function sandikAyar(i, deneme = 0) {
  const L = i < 152 ? 3 : i < 760 ? 4 : 5;
  const K = L === 3 ? (i < 38 ? 4 : 5) : L === 4 ? (i < 400 ? 5 : 6) : 6;
  const tekrar = i >= 300;
  // Deneme hakkı: önce cömert, yavaşça azalır; taban, en iyi oyunun en kötü durumu + 2
  const bas = { 3: 8, 4: tekrar ? 10 : 9, 5: 11 }[L], taban = { 3: 6, 4: 8, 5: 9 }[L];
  const hak = Math.max(taban, bas - Math.floor(i / 480));
  const r = sandikRng(i * 7919 + 1923 + deneme * 104729);
  const havuz = SANDIK_SIMGE.slice(0, K), kod = [];
  while (kod.length < L) { const s = havuz[(r() * K) | 0]; if (tekrar || !kod.includes(s)) kod.push(s); }
  const oda = i === SANDIK_TOPLAM - 1 ? SANDIK_ODA[13] : SANDIK_ODA[i % 13];
  return { i, L, K, tekrar, hak, kod, havuz, oda, final: i === SANDIK_TOPLAM - 1 };
}
/* Kilidin cevabı: pirinç = doğru çini doğru yuvada, gümüş = doğru çini yanlış yuvada */
function sandikCevap(kod, tahmin) {
  let p = 0; const a = {}, b = {};
  kod.forEach((k, j) => { if (tahmin[j] === k) p++; else { a[k] = (a[k] || 0) + 1; b[tahmin[j]] = (b[tahmin[j]] || 0) + 1; } });
  let g = 0; for (const k in a) g += Math.min(a[k], b[k] || 0);
  return [p, g];
}

const SANDIK = { aktif: false, A: null, gecmis: [], secim: [], deneme: 0 };
function sandikMeta() { const m = meta(); return { m, acilan: m.sandik || 0, yil: m.sandikYil || '' }; }
function sandikAcikMi() { const m = meta(); return (m.acik || 1) >= 2 || !!m.bitti || !!(m.puan && m.puan[1]); }

function sandikBasla(i) {
  const { acilan } = sandikMeta();
  i = Math.max(0, Math.min(SANDIK_TOPLAM - 1, i));
  if (i > acilan) i = acilan;
  // 38 kuralı (G146): bölüm sırası = 3 gece + sandık; kilit bölüm başında, ortak çekirdekle
  if (window.TamSurum && TamSurum.kilitVar(3 + i + 1, 3 + acilan)) { TamSurum.ac(() => sandikBasla(i), () => anaMenu(), TamSurum.sinir(3 + acilan)); return; }
  zamanlariTemizle(); sayacDur();
  if (SANDIK.A && SANDIK.A.i !== i) SANDIK.deneme = 0;
  const A = sandikAyar(i, SANDIK.deneme);
  Object.assign(SANDIK, { aktif: true, A, gecmis: [], secim: [] });
  // Arka plan: sandığın odası, o gecenin çizimiyle; Cemil sandığın önünde
  G = yeniDurum(A.oda[1]); G.oda = A.oda[0];
  const al_ = ODA[G.oda].alan; Object.assign(G.kahraman, { x: (al_[0] + al_[2]) / 2, y: al_[3], tx: (al_[0] + al_[2]) / 2, ty: al_[3] });
  oyunda = false; $('baslik').hidden = true; ['kart', 'kagitP', 'olum'].forEach(p => $(p).hidden = true);
  $('geceAd').textContent = sT('Yalının Sandıkları', 'The Yalı\'s Chests'); $('puan').textContent = `${i + 1}/${SANDIK_TOPLAM}`; $('cep').innerHTML = '';
  soyle(sT(`${A.oda[2]}: ${i + 1}. sandık.`, `${A.oda[3]}: chest ${i + 1}.`));
  SES.baslat && SES.baslat();
  sandikCiz();
}
function sandikSimgeBtn(k, f) {
  const b = document.createElement('button'); b.type = 'button'; const ad = SANDIK_AD[k][sEN() ? 1 : 0]; b.setAttribute('aria-label', ad); b.title = ad;
  const c = document.createElement('canvas'); c.width = 16; c.height = 16; cizSimge(c, k); b.appendChild(c); b.onclick = f; return b;
}
function sandikSatir(tahmin, cevap, L) {
  const s = document.createElement('div'); s.className = 'sdk-satir';
  const y = document.createElement('div'); y.className = 'yuvalar sdk-kucuk';
  for (let j = 0; j < L; j++) { const sp = document.createElement('span'); if (tahmin[j]) { const c = document.createElement('canvas'); c.width = 16; c.height = 16; cizSimge(c, tahmin[j]); sp.appendChild(c); } y.appendChild(sp); }
  s.appendChild(y);
  if (cevap) {
    const v = document.createElement('div'); v.className = 'sdk-civi';
    v.setAttribute('aria-label', sT(`${cevap[0]} pirinç, ${cevap[1]} gümüş`, `${cevap[0]} brass, ${cevap[1]} silver`));
    for (let j = 0; j < L; j++) { const d = document.createElement('i'); d.className = j < cevap[0] ? 'p' : j < cevap[0] + cevap[1] ? 'g' : ''; v.appendChild(d); }
    s.appendChild(v);
  }
  return s;
}
function sandikCiz() {
  const A = SANDIK.A, kalan = A.hak - SANDIK.gecmis.length;
  const ek = document.createElement('div'); ek.className = 'sdk';
  const gecmis = document.createElement('div'); gecmis.className = 'sdk-gecmis';
  SANDIK.gecmis.forEach(([t, c]) => gecmis.appendChild(sandikSatir(t, c, A.L)));
  ek.appendChild(gecmis);
  ek.appendChild(sandikSatir(SANDIK.secim, null, A.L));
  const kilit = document.createElement('div'); kilit.className = 'kilit';
  A.havuz.forEach(k => kilit.appendChild(sandikSimgeBtn(k, () => sandikBas(k))));
  ek.appendChild(kilit);
  const sil = document.createElement('button'); sil.type = 'button'; sil.className = 'sdk-sil'; sil.textContent = sT('⌫ Son çiniyi geri al', '⌫ Undo last tile');
  sil.disabled = !SANDIK.secim.length; sil.onclick = () => { SANDIK.secim.pop(); sandikCiz(); };
  ek.appendChild(sil);
  const kural = A.tekrar ? sT('Aynı çini birden çok yuvaya girebilir.', 'A tile may appear in more than one slot.') : sT('Her çini en çok bir kez.', 'Each tile at most once.');
  soru(sT(`${A.i + 1}. sandık · ${A.oda[2]}`, `Chest ${A.i + 1} · ${A.oda[3]}`),
    sT(`${A.L} yuva, ${A.K} çini. ${kural} Kalan deneme: <b>${kalan}</b>. Pirinç çivi: doğru çini doğru yuvada; gümüş çivi: doğru çini yanlış yuvada.`,
       `${A.L} slots, ${A.K} tiles. ${kural} Tries left: <b>${kalan}</b>. Brass stud: right tile, right slot; silver stud: right tile, wrong slot.`),
    [['❚❚ ' + sT('Mola', 'Pause'), sandikMola, true]], ek);
}
function sandikBas(k) {
  const A = SANDIK.A;
  if (SANDIK.secim.length >= A.L) return;
  if (!A.tekrar && SANDIK.secim.includes(k)) { soyle(sT('Bu çini zaten yuvada. Bu sandıkta her çini bir kez girer.', 'That tile is already in a slot. In this chest each tile goes in once.')); return; }
  SANDIK.secim.push(k); SES.efekt.kilit && SES.efekt.kilit();
  if (SANDIK.secim.length < A.L) { sandikCiz(); return; }
  const t = SANDIK.secim.slice(), c = sandikCevap(A.kod, t);
  SANDIK.gecmis.push([t, c]); SANDIK.secim = [];
  if (c[0] === A.L) return sandikAcildi();
  if (SANDIK.gecmis.length >= A.hak) return sandikBitmedi();
  soyle(c[0] + c[1] === 0 ? sT('Kilit sessiz kaldı: bu çinilerin hiçbiri bu sandıkta yok.', 'The lock stays silent: none of these tiles is in this chest.')
    : sT(`Kilit tıkladı: ${c[0]} pirinç, ${c[1]} gümüş çivi.`, `The lock clicks: ${c[0]} brass, ${c[1]} silver studs.`));
  sandikCiz();
}
function sandikYildiz(A, kullanilan) { return kullanilan <= Math.ceil(A.hak / 2) ? 3 : kullanilan <= A.hak - 2 ? 2 : 1; }
function sandikAcildi() {
  const A = SANDIK.A, n = SANDIK.gecmis.length, y = sandikYildiz(A, n);
  const { m } = sandikMeta();
  const eski = m.sandikYil || ''; const dizi = eski.padEnd(A.i + 1, '0').split('');
  dizi[A.i] = String(Math.max(+dizi[A.i] || 0, y)); m.sandikYil = dizi.join('');
  m.sandik = Math.max(m.sandik || 0, A.i + 1); metaYaz(m);
  SANDIK.deneme = 0; SES.efekt.kapi && SES.efekt.kapi(); SES.efekt.al && SES.efekt.al();
  $('dlg').hidden = true;
  if (window.BildirimOrtak && (A.i + 1) % 38 === 0) BildirimOrtak.basari();
  const yil = '★'.repeat(y) + '☆'.repeat(3 - y);
  if (A.final) {
    const toplam = (m.sandikYil || '').split('').reduce((s, d) => s + (+d || 0), 0);
    kart(sT('Yalının bütün sandıkları açıldı', 'Every chest in the yalı is open'),
      sT(`1923. sandığın kapağı usulca kalktı. İçinde kurumuş bir erguvan dalı ve Selim'in plağının öbür yüzü: Nur'a yazdığı ikinci şarkı. Yalıda açılmadık sandık kalmadı.<br><br>Toplam yıldız: <b>${toplam}/${SANDIK_TOPLAM * 3}</b><br><br><span class="imza">Bir Mr. Anduv! yapımıdır.</span>`,
         `The lid of chest 1923 lifts softly. Inside: a dried Judas-tree branch and the other side of Selim's record, the second song he wrote for Nur. No chest in the yalı is left unopened.<br><br>Total stars: <b>${toplam}/${SANDIK_TOPLAM * 3}</b><br><br><span class="imza">A Mr. Anduv! production.</span>`),
      [[sT('Ana menü', 'Main menu'), anaMenu], [sT('Paylaş', 'Share'), () => { window.REHBER?.paylas(sT('Kırmızı Yalı\'nın 1923 sandığının hepsini açtım! Sen de dene:', 'I opened all 1923 chests in Kırmızı Yalı! Try it:')); anaMenu(); }]]);
    return;
  }
  kart(sT(`${A.i + 1}. sandık açıldı`, `Chest ${A.i + 1} is open`),
    sT(`${n} denemede açtın. ${yil}`, `Opened in ${n} tries. ${yil}`),
    [[sT(`${A.i + 2}. sandık`, `Chest ${A.i + 2}`), () => sandikBasla(A.i + 1)], [sT('Aynı sandığı yeniden', 'Same chest again'), () => sandikBasla(A.i)], [sT('Ana menü', 'Main menu'), anaMenu]]);
}
function sandikBitmedi() {
  const A = SANDIK.A; $('dlg').hidden = true; SES.efekt.kapi && SES.efekt.kapi();
  const d = document.createElement('div'); d.appendChild(sandikSatir(A.kod, null, A.L));
  SANDIK.deneme++;
  soru(sT('Kilit açılmadı', 'The lock held'), sT('Deneme hakkın bitti. Doğru sıra buydu. Sandık yeniden kilitlendi, çiniler karıştı.', 'You are out of tries. This was the right order. The chest locks again and the tiles are shuffled.'),
    [[sT('Yeniden dene', 'Try again'), () => sandikBasla(A.i)], [sT('Ana menü', 'Main menu'), anaMenu]], d);
}
function sandikMola() {
  soru(sT('Mola', 'Paused'), '', [
    [sT('Devam et', 'Continue'), () => sandikCiz()],
    [sT('Nasıl Oynanır', 'How to Play'), () => window.REHBER?.nasil(() => sandikMola())],
    [sT('Ayarlar', 'Settings'), () => window.REHBER?.ayarlar(() => sandikMola())],
    [sT('Ana menüye dön', 'Back to main menu'), () => {
      if (!SANDIK.gecmis.length && !SANDIK.secim.length) return anaMenu();
      soru(sT('Ana menüye dön', 'Back to main menu'),
        sT('Bu sandıktaki denemelerin silinecek. Açtığın sandıklar ve yıldızların korunacak.',
           'Your guesses for this chest will be lost. Opened chests and stars will be kept.'),
        [[sT('Vazgeç', 'Cancel'), sandikMola], [sT('Ana menüye dön', 'Back to main menu'), anaMenu]]);
    }]
  ]);
}
/* Bölüm seçici: açılan sandıklar 38'lik sayfalarda */
function sandikHarita(sayfa) {
  const { acilan, yil } = sandikMeta(), S = 38, son = Math.min(SANDIK_TOPLAM - 1, acilan);
  if (sayfa == null) sayfa = Math.floor(son / S);
  const d = document.createElement('div'); d.className = 'sdk-harita';
  for (let i = sayfa * S; i < Math.min(SANDIK_TOPLAM, sayfa * S + S); i++) {
    const b = document.createElement('button'); b.type = 'button'; const y = +yil[i] || 0;
    b.innerHTML = `${i + 1}<small>${i < acilan ? '★'.repeat(y) : i === acilan ? '•' : '🔒︎'}</small>`;
    b.disabled = i > acilan; b.onclick = () => { $('dlg').hidden = true; sandikBasla(i); }; d.appendChild(b);
  }
  const sec = [];
  if (sayfa > 0) sec.push(['◀︎ ' + sT('Önceki', 'Previous'), () => sandikHarita(sayfa - 1), true]);
  if ((sayfa + 1) * S <= son) sec.push([sT('Sonraki', 'Next') + ' ▶︎', () => sandikHarita(sayfa + 1), true]);
  sec.push([sT('Ana menü', 'Main menu'), anaMenu]);
  soru(sT('Yalının Sandıkları', 'The Yalı\'s Chests'), sT(`Açılan: <b>${acilan}/${SANDIK_TOPLAM}</b> · ${sayfa * S + 1}–${Math.min(SANDIK_TOPLAM, sayfa * S + S)}`, `Opened: <b>${acilan}/${SANDIK_TOPLAM}</b> · ${sayfa * S + 1}–${Math.min(SANDIK_TOPLAM, sayfa * S + S)}`), sec, d);
}
/* Ana menüye "Yalının Sandıkları" satırı (Birinci Gece bitince açılır); ana menüye dönünce sandık modu kapanır */
(function () {
  const eski = anaMenu;
  anaMenu = function () {
    SANDIK.aktif = false; $('dlg').hidden = true; $('cep').innerHTML = '';
    eski();
    const s = $('baslikSecim');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gecebtn';
    const { acilan } = sandikMeta();
    if (sandikAcikMi()) {
      b.innerHTML = `${sT('Yalının Sandıkları', 'The Yalı\'s Chests')}<span>${acilan}/${SANDIK_TOPLAM}</span>`;
      b.onclick = () => { SES.baslat(); SES.acilis && SES.acilis(); sandikHarita(); };
    } else { b.innerHTML = `${sT('Yalının Sandıkları', 'The Yalı\'s Chests')}<span>🔒︎ ${sT('Birinci Gece', 'First Night')}</span>`; b.disabled = true; }
    s.appendChild(b);
  };
  // İlk açılışta dil seçilince (dil.js sayfanın lang'ini yazar) ana menü o dille yeniden kurulur
  new MutationObserver(() => { if (!oyunda && !$('baslik').hidden) anaMenu(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  // Sandık açıkken üst çubuktaki Menü molayı açar
  const menu = $('menuBtn').onclick;
  const oynaniyor = () => SANDIK.aktif && !$('dlg').hidden && $('dlgEk').querySelector('.sdk');
  $('menuBtn').onclick = () => {
    if (!SANDIK.aktif) menu();
    else if (oynaniyor()) sandikMola();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && oynaniyor()) sandikMola();
  });
  addEventListener('keydown', e => {
    if ((e.code === 'Escape' || e.code === 'KeyP') && oynaniyor()) {
      e.preventDefault();
      sandikMola();
    }
  });
  const st = document.createElement('style');
  st.textContent = '#dlgEk:has(.sdk)+#dlgSecim{position:sticky;bottom:0;background:#0b0a1f}' +
    '.sdk{display:flex;flex-direction:column;gap:8px}.sdk-gecmis{display:flex;flex-direction:column;gap:4px;max-height:34vh;overflow:auto}' +
    '.sdk-satir{display:flex;align-items:center;justify-content:center;gap:10px}.sdk-kucuk span{width:36px;height:36px}.sdk-kucuk canvas{width:28px;height:28px}' +
    '.sdk-civi{display:grid;grid-template-columns:repeat(3,12px);gap:3px}.sdk-civi i{width:12px;height:12px;border-radius:50%;background:#2a2640;box-shadow:inset 0 0 0 1px #000}' +
    '.sdk-civi i.p{background:radial-gradient(circle at 35% 35%,#ffe7a0,#d9a84a 55%,#7a5a1a)}.sdk-civi i.g{background:radial-gradient(circle at 35% 35%,#fff,#b8c0cc 55%,#5a6070)}' +
    '.sdk-sil{align-self:center;font-size:17px}.sdk-harita{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:5px;max-height:46vh;overflow:auto}' +
    '.sdk-harita button{padding:4px 2px;display:flex;flex-direction:column;align-items:center;line-height:1}.sdk-harita small{font-size:13px;color:var(--brass)}';
  document.head.appendChild(st);
})();
