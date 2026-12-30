// Kırmızı Yalı: oynarken oyun kolu koparsa mola açılıyor mu (oyun-kolu.js v1.3.1). Taklit kol; gerçek kolla deneme değildir. Bir tarayıcı.
// Kullanım: node araclar/testler/kol-kopus-denetimi.cjs   (WWW=klasör, KOLU=başka oyun-kolu.js: bozma denemesi, KARE=görüntü klasörü)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const WWW = path.resolve(process.env.WWW || path.join(__dirname, '..', '..', 'www')), KOLU = process.env.KOLU || path.join(WWW, 'oyun-kolu.js'), D = { a: 0, b: 1, start: 9, yuk: 12, asa: 13, sol: 14, sag: 15 };
const TUR = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg', wasm: 'application/wasm' };
const YAZI = { tr: 'Oyun kolunun bağlantısı koptu', en: 'Controller disconnected' };
let hata = 0; const h = (ok, m) => { console.log((ok ? 'tamam  ' : 'HATA   ') + m); if (!ok) hata++; };
/* Ürüne özel: gir (oyuna girer), oyunda / molada (sayfada çalışan yoklama), menu (menüye döner), kapat (moladan kolla çıkış denenirse) */
const BEKLE = 6, U = { cekirdek: true,
  hazir: async (s, dil) => { await s.evaluate((dil) => { const d = document.querySelector(`#dilSoru [data-k=${dil}]`); if (d) d.click(); const m = meta(); m.acik = 3; m.sandik = 30; metaYaz(m); localStorage.setItem('kirmizi-yali-rehber', JSON.stringify({ gor: {}, kapali: true })); anaMenu(); }, dil); await s.kare(20); },
  gir: async (s, dil) => { await U.hazir(s, dil); await s.evaluate(() => { geceBasla(1); document.querySelector('#kartSecim button').click(); $('rehberP').hidden = true; zamanlariTemizle(); mesgul = false; bekleyen = null; }); await s.kare(12); },
  oyunda: () => oyunda && !perdeAcik(), molada: () => oyunda && !$('dlg').hidden && /^(Menü|Menu)$/.test($('dlgBaslik').textContent),
  dokun: (s) => s.touchscreen.tap(3, 3), menu: (s, dil) => U.hazir(s, dil), ekran: () => oyunda + [...document.querySelectorAll('.perde, #baslik, #dlg, #kart')].filter((e) => !e.hidden).map((e) => e.id).join(),
  // sandık bulmacası (perde açık olduğu için çekirdek onu menü sayar) ve sahne kendi kendine oynarken
  ek: async (ac, dil, boy, o) => {
    let s = await ac(dil, boy); await U.hazir(s, dil); await s.evaluate(() => { [...document.querySelectorAll('#baslikSecim button')].find((b) => /1923/.test(b.textContent)).click(); $('dlgEk').querySelectorAll('button')[20].click(); $('rehberP').hidden = true; }); await s.kare(12);
    const bulmaca = () => s.evaluate(() => SANDIK.aktif && !$('dlg').hidden && !!$('dlgEk').querySelector('.sdk')), mola = () => s.evaluate(() => SANDIK.aktif && !$('dlg').hidden && /^(Mola|Paused)$/.test($('dlgBaslik').textContent));
    const b0 = await bulmaca(); await s.bas('sag'); await s.git(); h(b0 && await mola() && await s.yazi() === YAZI[dil], `${o}sandıkta koptu, mola açıldı`); for (const t of ['a', 'b', 'start']) { await s.gel(t); await s.tut(t, 0); await s.kare(10); h(await mola(), `${o}sandıkta kol basılı ${t} ile döndü, molada kaldı`); await s.git(); } await s.gel();
    await s.tut('start', 1); await s.kare(40); const k = await bulmaca(); await s.tut('start', 0); await s.kare(8); h(k && await bulmaca(), o + 'sandıkta basılı Start molayı bir kez kapatır'); await s.tut('start', 1); await s.kare(40); const a = await mola(); await s.tut('start', 0); await s.kare(8); h(a && await mola(), o + 'sandıkta basılı Start molayı bir kez açar'); await s.kapat();
    s = await ac(dil, boy); await U.gir(s, dil); await s.evaluate(() => { mesgul = true; }); await s.bas('sag'); await s.git(); h(await s.molada(), o + 'sahne oynarken koptu, mola açıldı'); await s.kapat();
    s = await ac(dil, boy); await U.gir(s, dil); await s.evaluate(() => { window.__sec = 0; soru('?', '', [['1', () => { __sec++; }], ['2', () => { __sec++; }]]); }); await s.bas('sag'); await s.git(); await s.gel('a'); await s.tut('a', 0); await s.kare(10); const c0 = await s.evaluate(() => __sec); await s.bas('a'); h(!c0 && await s.evaluate(() => __sec) === 1, o + 'hikâye sorusunda kol basılı döndü, seçim yapmadı; yeni basış seçer'); await s.kapat();
  },
};
(async () => {
  const yol = '/opt/pw-browsers/chromium', b = await chromium.launch(fs.existsSync(yol) ? { executablePath: yol } : {});
  const ac = async (dil, boy) => {
    const c = await b.newContext({ viewport: { width: boy[0], height: boy[1] }, locale: dil === 'tr' ? 'tr-TR' : 'en-GB', hasTouch: true }), s = await c.newPage(); s.setDefaultTimeout(90000); s.on('pageerror', (e) => h(false, 'sayfa hatası ' + e.message));
    await c.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'localhost') return /^(data|blob):$/.test(u.protocol) ? r.continue() : r.abort(); const f = u.pathname === '/oyun-kolu.js' ? KOLU : path.join(WWW, decodeURIComponent(u.pathname)); fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f, contentType: TUR[f.split('.').pop()] || 'application/octet-stream' }) : r.fulfill({ status: 404 }); });
    await s.addInitScript((dil) => { try { localStorage.setItem('mranduv.dil', dil); } catch (e) {} window.__k = () => ({ connected: true, id: 'deneme', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.__l = [__k()]; navigator.getGamepads = () => __l; window.__sahte = 0; for (const t of ['keydown', 'keyup']) addEventListener(t, (e) => { if (e._oyunKolu) __sahte++; }); }, dil);
    await s.goto('http://localhost/index.html'); await s.waitForTimeout(1500);
    s.kare = (n) => s.evaluate((n) => new Promise((ok) => { const f = (k) => k ? requestAnimationFrame(() => f(k - 1)) : ok(); f(n); }), n);
    s.tut = (t, v) => s.evaluate(([n, v]) => { __l[0].buttons[n] = { pressed: !!v, value: +v }; }, [D[t], v]);
    s.bas = async (t, n = 6) => { await s.tut(t, 1); await s.kare(n); await s.tut(t, 0); await s.kare(6); };
    s.git = async () => { await s.evaluate(() => { __l[0] = null; }); await s.kare(BEKLE); };
    s.gel = async (basili) => { await s.evaluate((n) => { __l[0] = __k(); if (n != null) __l[0].buttons[n] = { pressed: true, value: 1 }; }, basili ? D[basili] : null); await s.kare(12); };
    s.yazi = () => s.evaluate(() => { const e = document.getElementById('kol-koptu'); return e ? e.textContent : ''; });
    s.oyunda = () => s.evaluate(U.oyunda); s.molada = () => s.evaluate(U.molada); s.kapat = () => c.close(); return s;
  };
  for (const [dil, boy] of [['tr', [1280, 800]], ['en', [844, 390]]]) {
    const o = `${boy.join('x')} ${dil}: `; let s = await ac(dil, boy); await U.gir(s, dil); h(await s.oyunda() && !await s.molada(), o + 'oyunda');
    await s.tut(U.yon || 'sag', 1); await s.kare(8); h(await s.oyunda(), o + 'kolla oynanıyor'); await s.git();
    h(await s.molada() && await s.yazi() === YAZI[dil], `${o}oynarken koptu, mola açıldı, yazı: "${await s.yazi()}"`); if (process.env.KARE) await s.screenshot({ path: path.join(process.env.KARE, `kopus-${dil}.png`) });
    for (const t of U.uyandiran || ['a', 'b', 'start']) { await s.gel(t); await s.tut(t, 0); await s.kare(10); h(await s.molada(), `${o}kol basılı ${t} ile döndü, molada kaldı`); if (!U.cekirdek) await s.bas('asa'); await s.git(); h(await s.molada(), o + 'moladayken yine koptu, molada kaldı'); }
    await s.gel(); h(!await s.yazi(), o + 'kol dönünce yazı kalktı'); await s.tut('start', 1); await s.kare(40); const a = await s.oyunda(); await s.tut('start', 0); await s.kare(8); h(a && await s.oyunda(), o + 'basılı tutulan Start molayı bir kez kapatır');
    await s.tut('start', 1); await s.kare(40); const m = await s.molada(); await s.tut('start', 0); await s.kare(8); h(m && await s.molada(), o + 'basılı tutulan Start molayı bir kez açar'); await s.bas('start'); h(await s.oyunda(), o + 'yeniden oyunda');
    await s.bas(U.yon || 'sag'); await U.dokun(s); await s.kare(6); const d0 = await s.oyunda(); await s.git(); h(d0 && await s.oyunda() && !await s.molada() && !await s.yazi(), o + 'dokunarak oynarken boştaki kol uyudu, oyun sürdü');
    if (!U.cekirdek) h(!await s.evaluate(() => __sahte), o + 'çekirdeğin taklit tuşu oyuna ulaşmadı'); await s.kapat();
    s = await ac(dil, boy); await U.menu(s, dil); const m0 = await s.evaluate(U.ekran); await s.bas('asa'); await s.git(); h(await s.evaluate(U.ekran) === m0 && !await s.molada(), `${o}menüde koptu, ekran aynı (${m0})`);
    await s.reload(); await s.waitForTimeout(1500); await s.bas('asa'); await s.git(); h(await s.yazi() === YAZI[dil], `${o}yeniden açılınca yazı seçili dilde: "${await s.yazi()}"`); await s.kapat();
    if (U.ek) await U.ek(ac, dil, boy, o);
  }
  await b.close(); console.log('kol-kopus-denetimi hata=' + hata); process.exit(hata ? 1 : 0);
})().catch((e) => { console.log('HATA   ' + e.message.split('\n')[0]); process.exit(1); });
