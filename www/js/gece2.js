/* Kırmızı Yalı — İkinci Gece: Gulyabani */
'use strict';

GECE[2] = {
  ad: 'İkinci Gece', maks: 50, bas: ['rihtim', 40, 172], cep: [],
  giris: 'Ertesi gece. Gündüz yalının kapısına kimse dokunmamış; anahtar hâlâ sende. Nermin bütün gün aynanın içinden seni bekledi. Bu gece Nur\'un izini süreceksin. Mahallenin yaşlıları bir şey daha söylüyor: "Yalının bahçesinde Gulyabani dolanır."',
  son: 'Şafak söktü. Nur\'un yüzüğü avucunda. Nermin aynanın içinden fısıldadı: "Nur ağlıyor Cemil. Babası onu bir muskayla bu yalıya bağlamış. O muska bulunmadan ne o çıkar ne ben. Paşa\'nın odasından hep bir soğuk geliyor..." Gulyabani, gün ışığında bir sis gibi eriyip gitti.'
};

DEFTER.mektup2 = {
  baslik: 'Nur\'un son mektubu',
  metin: 'Selim,\n\nBabam bir muska yazdırmış. Hoca "Bu kız bu yalının eşiğinden adım atamaz" demiş. Bu akşam denedim; kapıya kadar gidiyorum, ayağım taş kesiliyor.\n\nYüzüğünü bu sandıkçığa koydum, kuyuya sarkıtıyorum; babam bulamasın. Kapağın sırrını sen bilirsin: o bahar ilk ne açmıştı, sonra hangi ağacın gölgesinde oturduk, sen bana ne verdin.\n\nGece yarısı kayıkla gel. Ben çıkamazsam aynama bak. Orada beklerim.\n\n— Nur'
};

ESYA.sandikcik.ac = () => sifreKilidi();
function sifreKilidi() {
  const SIMGE = ['lale', 'servi', 'karanfil', 'hilal', 'nar', 'gul'], AD = { lale: 'Lale', servi: 'Servi', karanfil: 'Karanfil', hilal: 'Hilal', nar: 'Nar', gul: 'Gül' };
  let secim = [];
  const ek = document.createElement('div'); ek.style.display = 'flex'; ek.style.flexDirection = 'column'; ek.style.gap = '10px';
  const yuva = document.createElement('div'); yuva.className = 'yuvalar';
  const kilit = document.createElement('div'); kilit.className = 'kilit';
  ek.appendChild(yuva); ek.appendChild(kilit);
  const ciz = () => {
    yuva.innerHTML = '';
    for (let i = 0; i < 3; i++) { const s = document.createElement('span'); if (secim[i]) { const c = document.createElement('canvas'); c.width = 16; c.height = 16; cizSimge(c, secim[i]); s.appendChild(c); } yuva.appendChild(s); }
  };
  SIMGE.forEach(k => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', AD[k]); b.title = AD[k];
    const c = document.createElement('canvas'); c.width = 16; c.height = 16; cizSimge(c, k); b.appendChild(c);
    b.onclick = () => {
      if (secim.length >= 3) return; secim.push(k); SES.efekt.kilit(); ciz();
      if (secim.length === 3) {
        if (secim.join() === 'lale,servi,karanfil') { $('dlg').hidden = true; sandikcikAcildi(); }
        else { zamanlar.push(setTimeout(() => { secim = []; ciz(); soyle('Kilit tık etti ama açılmadı. Düğmeler yerine geri döndü.'); }, 450)); }
      }
    };
    kilit.appendChild(b);
  });
  ciz();
  soru('Sedefli sandıkçık', 'Kapağında üç çini yuva var. Altındaki düğmelere sırayla bas.', [['Vazgeç', () => soyle('Sandıkçığı cebine geri koydun.')]], ek);
}
function sandikcikAcildi() {
  birak('sandikcik'); puan(10); SES.efekt.kapi(); al('yuzuk');
  soyle('Kapak usulca açıldı. İçinde ince bir altın yüzük ve katlanmış bir mektup.');
  zamanlar.push(setTimeout(() => deftereEkle('mektup2', true, () => safak2()), 900));
}
function safak2() {
  G.safak = simdi();
  sahne([[300, () => { SES.efekt.horoz(); soyle('Uzaktan bir horoz öttü. Bahçenin üstünde gök ağarmaya başladı.'); }],
    [4200, () => soyle('Yüzüğü avucunda sıktın. İçinde bir harf kazılı: "S."')],
    [8000, () => geceBitti()]]);
}

/* Köle Gulyabani peşinden gelir */
function gulyabaniEslik(g, t) {
  if (G.gece !== 2 || !G.F.kole) return;
  const h = G.kahraman; const x = h.x - h.yon * 26, y = h.y - 2;
  g.save(); g.translate(x, y); g.scale(0.7, 0.7); g.translate(-x, -y); cizGulyabani(g, x, y, t, 'kole'); g.restore();
}

/* ---------- BAHÇE ---------- */
ODA.bahce = {
  id: 'bahce', ad: 'Bahçe', profil: 'bahce', alan: [10, 150, 312, 194],
  gir() { soyle(G.F.kole ? 'Bahçe. Gulyabani iki adım arkandan geliyor, her adımında toprak titriyor.' : 'Bahçe. Mevsim değil, ama erguvan açmış. Cırcır böcekleri, uzakta bir baykuş. Sağda kubbeli bir hamam, dipte demir bir kapı.'); },
  arka(g) {
    vgrad(g, 0, 0, 320, 70, ['#020218', '#060a28', '#10143a', '#1c1c48']);
    YILDIZ.forEach(s => { if (s.y < 56) R(g, s.x, s.y, 1, 1, s.b ? '#9a9ad8' : '#4a4a88'); });
    hale(g, 196, 18, 22, '#7a78c0', 0.8, 0.3); C(g, 196, 18, 6, '#fff2c0');
    // arka duvar
    vgrad(g, 0, 70, 320, 34, ['#3a3a44', '#2a2a34']);
    for (let y = 72; y < 104; y += 6) for (let x = (y / 6 % 2) * 7; x < 320; x += 14) R(g, x, y, 13, 1, '#24242c');
    for (let i = 0; i < 30; i++) { const x = (i * 47) % 320, y = 70 + (i * 13) % 30; C(g, x, y, 3 + (i % 3), i % 2 ? '#1e3a22' : '#28482a'); }
    // serviler
    [[150, 30], [212, 34], [300, 26]].forEach(([x, top]) => { P(g, [x, top, x + 9, top + 40, x + 7, 104, x - 7, 104, x - 9, top + 40], '#0e2a16'); P(g, [x, top, x + 3, top + 40, x + 1, 104, x - 7, 104, x - 9, top + 40], '#0a2010'); });
    // zemin: çimen ve çakıl yol
    vgrad(g, 0, 104, 320, 96, ['#14281a', '#1a3420', '#122416']);
    benek(g, 0, 104, 320, 96, '#24442a', 0.06, 3);
    P(g, [0, 196, 0, 168, 120, 150, 210, 146, 320, 160, 320, 196], '#4a4a52'); benek(g, 0, 150, 320, 46, '#5e5e68', 0.12, 5);
    P(g, [170, 104, 196, 104, 214, 148, 152, 148], '#4a4a52'); benek(g, 152, 104, 62, 44, '#5e5e68', 0.1, 9);
    // yalının arka cephesi, sofa kapısı
    R(g, 0, 40, 70, 112, '#6e2214'); for (let x = 2; x < 70; x += 5) R(g, x, 40, 1, 112, '#5a1a0e'); R(g, 0, 36, 74, 6, '#2a1408');
    R(g, 18, 104, 30, 48, '#3a1206'); R(g, 21, 107, 24, 45, '#0e1e12'); hale(g, 33, 130, 18, '#c8a040', 0.6, 0.3); R(g, 32, 107, 2, 45, '#3a1206');
    R(g, 8, 60, 14, 18, '#0a0a18'); R(g, 44, 60, 14, 18, '#c8a040');
    // limonluk girişi
    R(g, 74, 76, 38, 74, '#2a3a3a'); for (let i = 0; i < 4; i++) R(g, 76 + i * 9, 78, 1, 72, '#6a8a8a'); R(g, 74, 76, 38, 2, '#8aa8a8'); P(g, [72, 78, 93, 62, 114, 78], '#6a8a8a'); P(g, [76, 78, 93, 66, 110, 78], '#1a2a3a');
    vgrad(g, 76, 80, 34, 70, ['#1a2a3a', '#0e1a1e']);
    // erguvan
    R(g, 128, 92, 6, 60, '#3a2414'); R(g, 126, 120, 3, 32, '#2a1a0e'); L(g, 131, 100, 108, 76, '#3a2414', 3); L(g, 131, 96, 156, 70, '#3a2414', 3); L(g, 134, 108, 160, 96, '#3a2414', 2);
    const pem = ['#c85a9a', '#e07ab4', '#a8467e', '#f09ac8'];
    for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 6 + (i * 7) % 34; C(g, 132 + Math.cos(a) * r * 1.25, 70 + Math.sin(a) * r * 0.62, 3, pem[i % 4]); }
    // salıncak
    L(g, 112, 78, 112, 128, '#8a7a5a'); L(g, 126, 82, 126, 128, '#8a7a5a'); R(g, 109, 128, 20, 3, '#6a4a2a');
    // kuyu yolu (ortada çit aralığı)
    R(g, 160, 96, 4, 10, '#3a3a44'); R(g, 200, 96, 4, 10, '#3a3a44');
    // hazire kapısı
    R(g, 214, 82, 3, 66, '#1a1a22'); R(g, 238, 82, 3, 66, '#1a1a22'); for (let x = 218; x < 238; x += 4) R(g, x, 86, 1, 60, '#2a2a34'); P(g, [214, 82, 227, 72, 241, 82], '#1a1a22'); R(g, 214, 104, 27, 2, '#2a2a34');
    // hamam
    R(g, 246, 74, 74, 76, '#8a8478'); vgrad(g, 246, 74, 74, 76, ['#8a8478', '#6a665e']);
    for (let y = 78; y < 150; y += 7) for (let x = 246 + (y % 14 ? 0 : 6); x < 320; x += 12) R(g, x, y, 11, 1, '#5a564e');
    C(g, 270, 74, 14, '#7a766c'); C(g, 300, 72, 18, '#7a766c'); R(g, 246, 72, 74, 4, '#6a665e'); C(g, 300, 54, 2, '#c8a040'); R(g, 299, 54, 2, 4, '#c8a040');
    for (let i = 0; i < 5; i++) C(g, 294 + (i % 3) * 5, 62 + Math.floor(i / 3) * 5, 1, '#c8c0a0');
    R(g, 262, 108, 22, 42, '#3a2a1a'); C(g, 273, 108, 11, '#3a2a1a'); R(g, 265, 110, 16, 40, '#1a120a'); C(g, 273, 110, 8, '#1a120a');
  },
  on(g, t) {
    YILDIZ.forEach(s => { if (s.y < 56 && (t * 1.5 + s.p) % 6 < 0.4) R(g, s.x, s.y, 1, 1, '#fff'); });
    for (let i = 0; i < 6; i++) { const p = (t * 0.15 + i / 6) % 1; A(g, 0.8); R(g, 100 + i * 14 + Math.sin(t + i) * 8, 70 + p * 80, 2, 1, '#f09ac8'); A(g, 1); }
    const s = Math.sin(t * 1.2) * 2; L(g, 112, 78, 112 + s, 128, '#8a7a5a'); L(g, 126, 82, 126 + s, 128, '#8a7a5a'); R(g, 109 + s, 128, 20, 3, '#6a4a2a');
    for (let i = 0; i < 5; i++) { const x = (t * 13 + i * 90) % 360 - 20, y = 120 + Math.sin(t * 2 + i) * 20; if (Math.sin(t * 4 + i * 2) > 0.3) R(g, x, y, 1, 1, '#d8ff70'); }
  },
  ust(g, t) { gulyabaniEslik(g, t); if (G.safak >= 0) { A(g, safakOran() * 0.25); R(g, 0, 0, 320, 200, '#ffb070'); A(g, 1); } },
  hs() {
    const F = G.F, L = [
      { n: 'Yalıya dön', r: [18, 104, 30, 48], w: [34, 160], f() { git('sofa', 230, 158); } },
      { n: 'Limonluk', r: [72, 62, 42, 88], w: [92, 152], f() { git('limonluk', 40, 178); } },
      { n: 'Erguvan', r: [96, 36, 74, 66], w: [134, 156], f(e) { if (e) return olmaz(); soyle('Mevsimsiz açmış bir erguvan. Dalları pembe bir buluta benziyor.'); } },
      { n: 'Erguvanın gövdesi', r: [124, 92, 14, 60], w: [140, 156], f(e) {
        if (e) return olmaz();
        if (!F.harfler) { F.harfler = 1; puan(5); return soyle('Gövdeye çakıyla kazınmış iki harf, arasında bir kalp: <b>N ♥ S</b>. Kabuk kazıların üstünü yıllarca örtmeye çalışmış ama başaramamış.'); }
        soyle('N ♥ S. Nur ile Selim.'); } },
      { n: 'Salıncak', r: [106, 76, 26, 56], w: [118, 156], f() { soyle('Erguvanın dalına asılı bir salıncak. Rüzgâr yokken bile hafifçe sallanıyor.'); } },
      { n: 'Kuyu başı', r: [158, 96, 50, 52], w: [182, 152], f() { git('kuyu', 60, 180); } },
      { n: 'Hazire kapısı', r: [212, 72, 32, 76], w: [226, 154], f() { git('hazire', 30, 180); } },
      { n: 'Hamam', r: [246, 50, 74, 100], w: [272, 154], f() { git('hamam', 40, 182); } }
    ];
    return L;
  }
};

/* ---------- LİMONLUK ---------- */
ODA.limonluk = {
  id: 'limonluk', ad: 'Limonluk', profil: 'bahce', alan: [16, 156, 300, 194],
  gir() { soyle('Camlı limonluk. Ay ışığı kırık camlardan süzülüyor. Saksılardaki limon ağaçlarının çoğu kurumuş.'); },
  arka(g) {
    vgrad(g, 0, 0, 320, 150, ['#0a1424', '#122030', '#1a2a38']);
    // demir kemerler ve camlar
    for (let x = 0; x <= 320; x += 40) { R(g, x, 0, 3, 150, '#3a4a4a'); }
    for (let y = 10; y < 150; y += 28) R(g, 0, y, 320, 2, '#3a4a4a');
    for (let i = 0; i < 9; i++) { g.strokeStyle = '#4a5a5a'; g.lineWidth = 2; g.beginPath(); g.arc(20 + i * 40, 40, 20, Math.PI, 0); g.stroke(); g.lineWidth = 1; }
    for (let i = 0; i < 18; i++) { const x = (i * 53) % 300 + 4, y = (i * 37) % 120 + 12; A(g, 0.25); R(g, x, y, 30, 20, '#6a8aa8'); A(g, 1); }
    [[92, 40], [214, 96], [36, 96]].forEach(([x, y]) => { L(g, x, y, x + 10, y + 14, '#a8c0d0'); L(g, x + 10, y + 14, x + 4, y + 22, '#a8c0d0'); L(g, x + 10, y + 14, x + 22, y + 18, '#a8c0d0'); });
    C(g, 262, 30, 6, '#fff2c0');
    hale(g, 170, 172, 70, '#7a90c8', 0.6, 0.22);
    // zemin
    vgrad(g, 0, 150, 320, 50, ['#3a3430', '#2a2420']); for (let y = 152; y < 200; y += 6) for (let x = (y % 12 ? 0 : 8); x < 320; x += 16) R(g, x, y, 15, 1, '#221c18');
    // saksılar
    [[50, 0], [96, 0], [150, 1], [200, 0], [264, 0]].forEach(([x, canli]) => {
      P(g, [x - 12, 140, x + 12, 140, x + 9, 160, x - 9, 160], '#a85a32'); R(g, x - 13, 138, 26, 4, '#c06a3a');
      R(g, x - 1, 100, 3, 40, '#4a3420');
      if (canli) { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 3 + (i * 5) % 16; C(g, x + Math.cos(a) * r, 92 + Math.sin(a) * r * 0.8, 3, i % 2 ? '#2a5a2a' : '#3a7a3a'); } [[-8, 94], [6, 86], [10, 98], [-4, 82]].forEach(([dx, dy]) => C(g, x + dx, dy, 2.5, '#f0d040')); R(g, x + 2, 110, 6, 2, '#c02040'); }
      else { L(g, x, 100, x - 12, 84, '#5a4228', 2); L(g, x, 104, x + 13, 88, '#5a4228', 2); L(g, x - 6, 92, x - 10, 78, '#5a4228'); }
    });
    // kafes
    L(g, 128, 0, 128, 30, '#6a6a5a'); g.strokeStyle = '#a8a080'; g.beginPath(); g.arc(128, 40, 10, Math.PI, 0); g.stroke(); for (let i = -9; i <= 9; i += 3) R(g, 128 + i, 40, 1, 14, '#a8a080'); R(g, 117, 54, 22, 2, '#a8a080');
    // bank
    R(g, 222, 154, 56, 4, '#5a4a3a'); R(g, 226, 158, 3, 12, '#3a2a1a'); R(g, 270, 158, 3, 12, '#3a2a1a');
    // kapı
    R(g, 0, 98, 24, 58, '#3a4a4a'); R(g, 3, 101, 18, 55, '#14281a');
  },
  on(g, t) {
    if (!G.F.dal) { for (let i = 0; i < 9; i++) L(g, 80 + i * 3, 178 - (i % 3) * 2, 112 + i * 2, 172 + (i % 2) * 3, i % 2 ? '#8a6a3a' : '#6a4a2a', 2); }
    for (let i = 0; i < 4; i++) { const p = (t * 0.07 + i / 4) % 1; A(g, 0.3); R(g, 40 + i * 70, p * 150, 1, 1, '#c8d8ff'); A(g, 1); }
  },
  ust(g, t) { gulyabaniEslik(g, t); },
  hs() {
    const F = G.F, L = [
      { n: 'Bahçeye dön', r: [0, 98, 24, 58], w: [22, 176], f() { git('bahce', 92, 156); } },
      { n: 'Kurumuş limonlar', r: [34, 70, 190, 90], w: [120, 176], f() { soyle('Dört ağaç kurumuş, dalları kemik gibi.'); } },
      { n: 'Yaşayan limon', r: [134, 70, 34, 90], w: [150, 176], f(e) { if (e) return olmaz(); soyle('Tek bir ağaç yaşıyor, limonları bile var. Dalına kırmızı bir kurdele bağlanmış, ucunda solgun bir "N".'); } },
      { n: 'Kuş kafesi', r: [116, 24, 24, 34], f() { soyle('Boş bir kuş kafesi. Kapısı açık. Kuş ya kaçmış ya da hiç olmamış.'); } },
      { n: 'Bank', r: [220, 150, 60, 22], w: [250, 178], f() { soyle('Demir bir bank. Üstünde iki kişilik yer var.'); } }
    ];
    if (!F.dal) L.push({ n: 'Kuru dallar', r: [76, 164, 54, 20], w: [100, 184], f() { F.dal = 1; al('dal'); soyle('Kurumuş limon dallarından bir kucak topladın. Çıtır çıtır, iyi yanar.'); } });
    return L;
  }
};

/* ---------- HAMAM ---------- */
ODA.hamam = {
  id: 'hamam', ad: 'Hamam', profil: 'hamam', alan: [24, 168, 296, 194],
  gir() { soyle(G.F.buhar ? 'Hamam buhar içinde. Kubbedeki fil gözlerinden giren ay ışığı buharın içinde süzülüyor.' : 'Hamamın sıcaklığı. Mermerler buz gibi. Kubbedeki yıldız biçimli deliklerden ay ışığı iniyor.'); },
  arka(g) {
    vgrad(g, 0, 0, 320, 168, ['#181715', '#24221f', '#302d29']);
    // kubbe
    g.fillStyle = '#211f1c'; g.beginPath(); g.ellipse(160, 46, 150, 56, 0, Math.PI, 0); g.fill();
    vgrad(g, 20, 0, 280, 46, ['#100f0d', '#191816', '#211f1c']);
    for (let i = 0; i < 14; i++) { const a = Math.PI + (i + 0.5) / 14 * Math.PI, x = 160 + Math.cos(a) * 110, y = 48 + Math.sin(a) * 38; C(g, x, y, 3, '#c8d8ff'); P(g, [x, y - 4, x + 1, y - 1, x + 4, y, x + 1, y + 1, x, y + 4, x - 1, y + 1, x - 4, y, x - 1, y - 1], '#e8f0ff'); }
    C(g, 160, 18, 4, '#e8f0ff');
    // mermer duvar paneli
    R(g, 120, 56, 80, 64, '#a8a49c'); vgrad(g, 122, 58, 76, 60, ['#b8b4ac', '#96928a']); for (let i = 0; i < 8; i++) L(g, 124 + i * 9, 60, 130 + i * 9, 116, '#b8b4ac');
    R(g, 118, 54, 84, 3, '#8a867e'); R(g, 118, 120, 84, 3, '#8a867e');
    // kurnalar
    [[40, 118], [256, 118]].forEach(([x, y]) => { R(g, x, y - 30, 26, 6, '#c8c4bc'); R(g, x + 11, y - 26, 4, 8, '#c8a040'); E(g, x + 13, y + 6, 15, 7, '#d8d4cc'); E(g, x + 13, y + 4, 11, 4, '#8a9aa8'); R(g, x + 2, y + 6, 22, 16, '#c8c4bc'); });
    // göbek taşı
    vgrad(g, 0, 168, 320, 32, ['#4a4740', '#36332e']); for (let x = 0; x < 320; x += 20) R(g, x, 168, 1, 32, '#5a564e');
    P(g, [110, 146, 210, 146, 230, 160, 210, 176, 110, 176, 90, 160], '#a8a49c'); P(g, [110, 146, 210, 146, 230, 160, 90, 160], '#bcb8b0');
    for (let i = 0; i < 6; i++) R(g, 116 + i * 16, 162, 8, 2, '#8a867e');
    hale(g, 160, 160, 60, '#c8d8ff', 0.7, 0.25); hale(g, 160, 88, 50, '#c8d8ff', 0.5, 0.2);
    // külhan ağzı
    R(g, 8, 120, 34, 32, '#3a3630'); R(g, 12, 124, 26, 26, '#100c08'); R(g, 12, 124, 26, 3, '#2a2420'); for (let x = 14; x < 38; x += 5) R(g, x, 124, 2, 26, '#2a2420');
    // kapı
    R(g, 290, 100, 30, 68, '#3a2a1a'); R(g, 294, 104, 22, 64, '#14281a');
  },
  on(g, t) {
    const F = G.F;
    for (let i = 0; i < 14; i++) { const a = Math.PI + (i + 0.5) / 14 * Math.PI, x = 160 + Math.cos(a) * 110, y = 48 + Math.sin(a) * 38; A(g, 0.035); P(g, [x - 3, y, x + 3, y, x + 10 + (x - 160) * 0.2, 168, x - 10 + (x - 160) * 0.2, 168], '#c8d8ff'); A(g, 1); }
    if (F.dalKoyuldu && !F.buhar) { R(g, 14, 140, 22, 8, '#6a4a2a'); }
    if (F.buhar) {
      for (let i = 0; i < 8; i++) { const k = 0.5 + Math.sin(t * 6 + i * 2) * 0.5; R(g, 14 + i * 3, 140 - k * 6, 3, 6 + k * 6, k > 0.5 ? '#ff9030' : '#e05010'); }
      // mermerde parmak yazısı
      A(g, 0.65 + Math.sin(t * 0.8) * 0.15);
      // lale
      R(g, 138, 90, 2, 16, '#6a7a8a'); R(g, 134, 80, 10, 10, '#6a7a8a'); R(g, 134, 78, 2, 3, '#6a7a8a'); R(g, 138, 78, 2, 3, '#6a7a8a'); R(g, 142, 78, 2, 3, '#6a7a8a');
      // servi
      P(g, [160, 72, 166, 92, 164, 104, 156, 104, 154, 92], '#6a7a8a'); R(g, 159, 104, 2, 4, '#6a7a8a');
      // karanfil
      R(g, 182, 90, 2, 16, '#6a7a8a'); for (let i = 0; i < 5; i++) R(g, 176 + i * 3, 80 + (i % 2) * 2, 2, 8, '#6a7a8a');
      R(g, 147, 88, 4, 1, '#6a7a8a'); R(g, 169, 88, 4, 1, '#6a7a8a'); P(g, [151, 86, 153, 88, 151, 90], '#6a7a8a'); P(g, [173, 86, 175, 88, 173, 90], '#6a7a8a');
      A(g, 1);
      for (let i = 0; i < 12; i++) { const x = (i * 41 + t * (6 + i % 4) * 3) % 360 - 20, y = 170 - ((t * 9 + i * 23) % 170); A(g, 0.06); E(g, x, y, 26, 10, '#f0f0f8'); A(g, 1); }
    }
  },
  ust(g, t) { gulyabaniEslik(g, t); },
  hs() {
    const F = G.F, L = [
      { n: 'Bahçeye dön', r: [290, 100, 30, 68], w: [292, 186], f() { git('bahce', 272, 156); } },
      { n: 'Kubbe', r: [20, 0, 280, 56], f() { soyle('Kubbede yıldız biçimli fil gözleri. Ay ışığı her birinden ayrı bir sütun gibi iniyor.'); } },
      { n: 'Kurna', r: [36, 82, 34, 46], w: [56, 184], f() { soyle('Mermer bir kurna. Musluk paslanmış; tek bir damla düşüyor, sonra bir daha.'); } },
      { n: 'Kurna', r: [252, 82, 34, 46], w: [268, 184], f() { soyle('Bu kurnanın kenarına bir tarak bırakılmış. Uzun, siyah bir saç teli hâlâ dişlerinde.'); } },
      { n: 'Göbek taşı', r: [90, 144, 140, 32], w: [160, 186], f() { soyle('Sekiz köşe bir göbek taşı. Soğuk. Hamam yıllardır yanmamış.'); } },
      { n: 'Mermer duvar', r: [118, 54, 84, 70], w: [160, 182], f(e) {
        if (e) return olmaz();
        if (F.buhar) { F.sifreGordu = 1; return soyle('Buharın içinde, mermerin üstünde parmakla çizilmiş üç şekil beliriyor, aralarında oklar: <b>bir lale → bir servi → bir karanfil</b>.'); }
        soyle('Pürüzsüz bir mermer. Üstünde silik izler var ama kuru taşta okunmuyor. Buhar olsa belki...'); } },
      { n: 'Külhan', r: [8, 118, 34, 34], w: [40, 182], f(e) {
        if (F.buhar) { if (e) return olmaz(); return soyle('Külhanda ateş çıtırdıyor. Hamam ısınıyor.'); }
        if (e === 'dal') { birak('dal'); F.dalKoyuldu = 1; return soyle('Kuru dalları külhanın ağzına yığdın. Şimdi bir ateş lazım.'); }
        if (e === 'kibrit' || e === 'lambaY') { if (!F.dalKoyuldu) return soyle('Külhan boş. Yakacak bir şey koymadan ateş tutmaz.');
          if (e === 'kibrit') birak('kibrit');
          F.buhar = 1; puan(5); SES.efekt.kibrit(); zamanlar.push(setTimeout(() => SES.efekt.ates(), 300));
          return soyle('Kibriti çaktın, dallar bir anda tutuştu. Külhan uğuldadı; birazdan hamamın içi buharla doldu. Mermer duvarda bir şeyler beliriyor...'); }
        if (e) return olmaz();
        soyle('Hamamın külhanı. İçi soğuk ve boş.'); } }
    ];
    return L;
  }
};

/* ---------- KUYU BAŞI ---------- */
ODA.kuyu = {
  id: 'kuyu', ad: 'Kuyu başı', profil: 'bahce', alan: [20, 164, 300, 194],
  gir() { soyle(G.F.kapakAcik ? 'Kuyu başı. Taş kapak kenara itilmiş; kuyunun ağzından serin bir nefes yükseliyor.' : 'Kuyu başı. Sarmaşıklı bir duvarın önünde taş bir kuyu. Ağzı koca bir taş kapakla kapatılmış.'); },
  arka(g) {
    vgrad(g, 0, 0, 320, 70, ['#020218', '#080c2c', '#141a40']); YILDIZ.forEach(s => { if (s.y < 50) R(g, s.x, s.y, 1, 1, s.b ? '#9a9ad8' : '#4a4a88'); });
    C(g, 250, 26, 7, '#fff2c0'); hale(g, 250, 26, 24, '#7a78c0', 0.8, 0.3);
    vgrad(g, 0, 50, 320, 100, ['#3a3a44', '#2e2e38']); for (let y = 52; y < 150; y += 8) for (let x = (y / 8 % 2) * 10; x < 320; x += 20) R(g, x, y, 19, 1, '#24242c');
    for (let i = 0; i < 60; i++) { const x = (i * 29) % 320, y = 50 + (i * 17) % 90; C(g, x, y, 3 + (i % 3), i % 3 ? '#1e3a22' : '#2a4a2c'); }
    // incir ağacı
    R(g, 268, 70, 8, 80, '#4a3a2a'); for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 4 + (i * 5) % 26; C(g, 272 + Math.cos(a) * r, 64 + Math.sin(a) * r * 0.7, 5, i % 2 ? '#1e3a1e' : '#2a4a26'); }
    vgrad(g, 0, 150, 320, 50, ['#2a3a24', '#1e2a1a']); benek(g, 0, 150, 320, 50, '#3a4a2e', 0.05, 11);
    // kuyu
    R(g, 112, 112, 96, 46, '#6a6a72'); vgrad(g, 112, 112, 96, 46, ['#7a7a84', '#55555e']);
    for (let y = 116; y < 158; y += 8) for (let x = 112 + (y % 16 ? 0 : 8); x < 208; x += 16) { R(g, x, y, 1, 8, '#44444c'); } for (let y = 116; y < 158; y += 8) R(g, 112, y, 96, 1, '#44444c');
    E(g, 160, 112, 48, 10, '#8a8a94'); E(g, 160, 112, 40, 7, '#0a0a10');
    // makara
    R(g, 118, 50, 6, 62, '#5a4228'); R(g, 196, 50, 6, 62, '#5a4228'); R(g, 114, 46, 92, 6, '#6a4e30'); C(g, 160, 60, 7, '#4a3420'); C(g, 160, 60, 3, '#2a1a0e');
  },
  on(g, t) {
    const F = G.F;
    if (!F.kapakAcik) { E(g, 160, 110, 50, 11, '#7a7a84'); E(g, 160, 108, 50, 10, '#9a9aa4'); R(g, 150, 104, 20, 3, '#6a6a72'); L(g, 160, 60, 160, 98, '#a8987a'); }
    else { E(g, 232, 168, 34, 8, '#9a9aa4'); E(g, 232, 166, 34, 7, '#aaaab4'); L(g, 160, 60, 160, F.sandikcik ? 104 : 118, '#a8987a'); if (!F.sandikcik) { A(g, 0.4); E(g, 160, 113, 30, 4, '#3a5a8a'); A(g, 1); } }
  },
  ust(g, t) { gulyabaniEslik(g, t); },
  hs() {
    const F = G.F, L = [
      { n: 'Bahçeye dön', r: [0, 150, 22, 50], w: [22, 182], f() { git('bahce', 182, 152); } },
      { n: 'Makara', r: [112, 44, 96, 24], f() { soyle('Kuyunun makarası. İp hâlâ sağlam; ucu kuyunun içine iniyor.'); } },
      { n: 'İncir ağacı', r: [244, 40, 60, 110], w: [262, 176], f() { soyle('Yaşlı bir incir ağacı. Dibinde biri iki taş üst üste koyup oturak yapmış.'); } },
      { n: F.kapakAcik ? 'Kuyu' : 'Taş kapak', r: [108, 96, 104, 62], w: [160, 176], f(e) {
        if (!F.kapakAcik) {
          if (e) return olmaz();
          if (F.kole) { F.kapakAcik = 1; puan(5); SES.efekt.tas(); return soyle('<b>"Emret efendim!"</b> Gulyabani koca ellerini kapağın altına geçirdi, homurdanarak kaldırıp kenara bıraktı. Toprak sarsıldı.'); }
          return soyle('Kapağı itmeye çalıştın. Kıpırdamıyor bile. Bunu ancak bir dev kaldırır.'); }
        if (!F.sandikcik) { if (e) return olmaz(); F.sandikcik = 1; puan(5); SES.efekt.su(); al('sandikcik'); return soyle('İpi makaradan çektin, çektin. Ucunda kova yok; ipe sımsıkı bağlanmış, sedefli küçük bir sandık çıktı. Sandıkçığı cebine koydun.'); }
        if (e) return olmaz(); soyle('Kuyunun dibinde su ayı yansıtıyor.'); } }
    ];
    return L;
  }
};

/* ---------- HAZİRE ---------- */
function gulyaDurum() { const F = G.F; if (F.kole) return 'kole'; if (F.yiyor) return 'ye'; if (F.uyari) return 'kalk'; return 'comel'; }
ODA.hazire = {
  id: 'hazire', ad: 'Hazire', profil: 'bahce', alan: [18, 160, 300, 194],
  gir() { soyle(G.F.kole ? 'Hazire. Serviler, eğri mezar taşları. Gulyabani başını önüne eğmiş, emrini bekliyor.' : 'Hazire. Selviler, eğri mezar taşları. Taşların arasında iki sarı göz yanıp sönüyor. Bir şey çömelmiş, homurdanıyor: Gulyabani!'); },
  arka(g) {
    vgrad(g, 0, 0, 320, 120, ['#020214', '#060a22', '#0e1432', '#1a2040']);
    YILDIZ.forEach(s => { if (s.y < 70) R(g, s.x, s.y, 1, 1, s.b ? '#9a9ad8' : '#4a4a88'); });
    hale(g, 70, 30, 30, '#8a88c8', 0.9, 0.35); C(g, 70, 30, 10, '#fff2c0'); R(g, 66, 27, 3, 2, '#e4d898');
    // serviler
    [[24, 20, 1], [104, 10, 1.2], [180, 26, 0.9], [298, 14, 1.1]].forEach(([x, top, s]) => { P(g, [x, top, x + 11 * s, top + 50, x + 9 * s, 150, x - 9 * s, 150, x - 11 * s, top + 50], '#0a1e10'); P(g, [x, top, x + 2, top + 50, x, 150, x - 9 * s, 150, x - 11 * s, top + 50], '#06160a'); });
    vgrad(g, 0, 120, 320, 80, ['#18241a', '#121c14', '#0e160e']); benek(g, 0, 120, 320, 80, '#22321e', 0.05, 13);
    // çit
    for (let x = 0; x < 320; x += 6) R(g, x, 108, 2, 22, '#1a1a22'); R(g, 0, 112, 320, 2, '#22222c');
    // mezar taşları (şahideler)
    const tas = (x, y, h, bas, egik) => {
      g.save(); g.translate(x, y); g.rotate(egik);
      R(g, -5, -h, 10, h, '#a8a8a0'); R(g, -5, -h, 3, h, '#c8c8c0'); R(g, 3, -h, 2, h, '#7a7a74');
      for (let i = 0; i < 4; i++) R(g, -3, -h + 8 + i * 5, 6, 1, '#6a6a64');
      if (bas === 'fes') { R(g, -5, -h - 7, 10, 7, '#a8a8a0'); R(g, -4, -h - 8, 8, 2, '#c8c8c0'); R(g, 1, -h - 7, 1, 6, '#7a7a74'); }
      if (bas === 'sarik') { E(g, 0, -h - 4, 8, 5, '#c8c8c0'); R(g, -1, -h - 10, 2, 3, '#a8a8a0'); }
      if (bas === 'cicek') { C(g, 0, -h - 3, 6, '#b8b8b0'); for (let i = 0; i < 5; i++) C(g, Math.cos(i * 1.256) * 4, -h - 3 + Math.sin(i * 1.256) * 4, 2, '#d8d8d0'); }
      g.restore();
    };
    tas(46, 166, 30, 'sarik', -0.05); tas(80, 160, 26, 'cicek', 0.08); tas(124, 164, 34, 'fes', 0.02); tas(152, 158, 24, 'cicek', -0.1); tas(286, 168, 28, 'sarik', 0.06); tas(260, 158, 22, 'cicek', -0.04);
    // boş yer
    R(g, 168, 168, 24, 6, '#2a2418'); benek(g, 168, 168, 24, 6, '#3a3226', 0.3, 17);
  },
  on(g, t) {
    for (let i = 0; i < 5; i++) { const x = ((t * (4 + i) + i * 80) % 420) - 50; A(g, 0.14); E(g, x, 172 + i * 4, 60, 5, '#c8d0e0'); A(g, 1); }
  },
  ust(g, t) {
    const F = G.F;
    if (!F.kole) {
      const d = gulyaDurum();
      if (d === 'ye') { cizGulyabani(g, 222, 178, t, 'ye'); A(g, 0.6); for (let i = 0; i < 3; i++) R(g, 200 + i * 4, 140 - ((t * 10 + i * 5) % 12), 1, 3, '#e8e8f0'); A(g, 1); }
      else cizGulyabani(g, 226, 178, t, d);
    } else gulyabaniEslik(g, t);
    if (G.safak >= 0) { A(g, safakOran() * 0.25); R(g, 0, 0, 320, 200, '#ffb070'); A(g, 1); }
  },
  hs() {
    const F = G.F, L = [
      { n: 'Bahçeye dön', r: [0, 120, 20, 60], w: [22, 180], f() { if (F.yiyor && !F.kole) return soyle('Kaçacak vakit yok! Şimdi ya hiç!'); git('bahce', 226, 156); } },
      { n: 'Mezar taşları', r: [36, 120, 130, 50], w: [100, 182], f() { soyle('Sarıklı, fesli, çiçekli taşlar. Hepsinin üstünde aynı soyadı. Paşa\'nın ailesi burada yatıyor.'); } },
      { n: 'Çiçekli taş', r: [72, 126, 18, 36], w: [86, 182], f() { soyle('Bir kadın mezarı. "Hayatı Hanım, Paşa\'nın refikası. Ruhuna Fatiha." Taşın dibine biri kurumuş bir erguvan dalı bırakmış.'); } },
      { n: 'Boş yer', r: [166, 160, 28, 16], w: [178, 182], f() { soyle('Ailenin sırasında bir boşluk. Toprak düz, taş yok. Nur\'un mezarı yok; o hiç buraya gelmemiş.'); } }
    ];
    if (!F.kole) L.push({ n: 'Gulyabani', r: [196, 108, 60, 72], w: [178, 182], f(e) {
      if (F.yiyor) {
        if (e === 'igne') { sayacDur(); F.yiyor = 0; F.kole = 1; puan(10); SES.efekt.homurti();
          return soyle('Parmak uçlarında yaklaştın, iğneyi Gulyabaninin yakasına batırdın. Yaratık dondu kaldı. Ağır ağır döndü, başını eğdi: <b>"Emret efendim!"</b>'); }
        return soyle('Vakit yok! Sırtı sana dönükken bir şey yap!'); }
      if (e === 'helva') { birak('helva'); F.yiyor = 1; SES.efekt.homurti();
        soyle('Helva tabağını yere bıraktın. Gulyabani kokuyu alınca her şeyi unuttu, sırtını sana dönüp tabağa saldırdı. <em>Çabuk ol!</em>');
        sayacBasla(9, () => { F.yiyor = 0; olum('Gulyabani helvayı bitirip döndü. Arkasında seni buldu.'); }); return; }
      if (!F.uyari) { F.uyari = 1; SES.efekt.homurti(); return soyle('Gulyabani doğrulup ayağa kalktı, iki katın boyunda! Pençelerini kaldırıp hırladı. <b>"Hırrr... Bir adım daha atarsan..."</b> Geri çekildin. Yüzüne bakarken ona bir şey yapamazsın.'); }
      olum('Gulyabani bu sefer uyarmadı. Bir daha da kimse seni görmedi.'); } });
    return L;
  }
};
