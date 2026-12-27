// İlk açılışta dil, oyun kolunun A düğmesiyle seçilir: aynı basış arkadaki ana menüye geçip yeni oyun başlatmamalı.
// A, dil sorusu kolu okuduktan sonra ve çekirdeğin sıradaki karesinden önce basılır (yavaş telefonda sık olan sıra).
// Kullanım: node araclar/testler/dil-kol.cjs   (YAVAS=6: işlemci kaç kat yavaş)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(); let hata = 0;
  for (const dil of ['tr', 'en']) for (const [w, h] of [[390, 844], [1280, 720]]) {
    const s = await b.newPage({ viewport: { width: w, height: h } }), sh = []; s.on('pageerror', (e) => sh.push(e.message));
    await (await s.context().newCDPSession(s)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.YAVAS || 6 });
    await s.addInitScript(() => {
      const g = { connected: true, id: 'deneme', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; window.__kol = g; navigator.getGamepads = () => [g];
      window.__bas = (i, v) => { g.buttons[i] = { pressed: v, value: +v }; };
      const raf = window.requestAnimationFrame.bind(window), sira = []; window.__dur = false;   // __dur: kareler gecikir (takılan telefon)
      window.requestAnimationFrame = (f) => raf((t) => { if (window.__dur) sira.push(f); else f(t); });
      window.__sal = () => { window.__dur = false; sira.splice(0).forEach((f) => requestAnimationFrame(f)); };
    });
    await s.goto('file://' + path.join(__dirname, '..', '..', 'www', 'index.html')); await s.waitForSelector('#dilSoru'); await s.waitForFunction(() => document.querySelector('.kol-odak'));
    if (dil === 'en') { await s.evaluate(() => __bas(13, true)); await s.waitForTimeout(400); await s.evaluate(() => __bas(13, false)); await s.waitForTimeout(400); }
    await s.evaluate(() => { __dur = true; __bas(0, true); }); await s.waitForFunction(() => !document.getElementById('dilSoru'), null, { polling: 50 });
    await s.evaluate(() => __sal()); await s.waitForTimeout(900);
    const bak = () => s.evaluate(() => ({ dil: DIL.kod, menu: !document.getElementById('baslik').hidden, kart: !document.getElementById('kart').hidden }));
    const q = await bak(); await s.evaluate(() => __bas(0, false)); await s.waitForTimeout(400);
    const q2 = await bak(); await s.evaluate(() => __bas(0, true)); await s.waitForTimeout(300); await s.evaluate(() => __bas(0, false)); await s.waitForFunction(() => !document.getElementById('kart').hidden, null, { timeout: 5000 }).catch(() => {});
    const q3 = await bak(), iyi = q.dil === dil && q.menu && !q.kart && q2.menu && q3.kart && !sh.length;
    hata += !iyi; console.log(`${iyi ? 'tamam ' : 'HATA  '} ${dil} ${w}x${h}: dil seçen basış ana menüde kaldı, yeni basış oyunu açtı ${iyi ? '' : JSON.stringify([q, q2, q3, sh])}`); await s.close();
  }
  await b.close(); console.log('dil-kol hata=' + hata); process.exit(hata ? 1 : 0);
})();
