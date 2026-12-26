// Üç gece baştan sona yalnız (taklit) oyun koluyla oynanır; fare, klavye ve oyun içi kestirme yok.
// Kullanım: node araclar/uc-gece-kol-deneme.cjs [1|2|3] [görüntü klasörü]   (gece verilmezse üçü aynı anda)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const D = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, start: 9, yuk: 12, asa: 13, sol: 14, sag: 15 };
const YOL = {
  1: ['Balıkçı kovası', ['Tekir kedi', 'hamsi'], ['Yalının kapısı', 'anahtar'], 'Yalının kapısı', 'Gaz lambası', 'Mutfak', 'Ocak nişi', ['+', 'lamba', 'kibrit'], 'Sofaya dön', 'Kayıkhaneye inen kapı', 'Sırık',
    ['Paşa\'nın kayığı', 'sirik'], ['Sandık', 'kucukAnahtar'], 'Merdiven', ['Gramofon', 'plak'], 'Merdiven', 'Karakoncolos', ['bilmece']],
  2: ['Yalının kapısı', 'Oya işi', 'Mutfak', 'Helva tabağı', 'Zeytinyağı şişesi', 'Ocak nişi', 'Sofaya dön', ['Bahçe kapısı', 'zeytinyagi'], 'Bahçe kapısı', 'Erguvanın gövdesi', 'Limonluk', 'Kuru dallar', 'Bahçeye dön',
    'Hamam', ['Külhan', 'dal'], ['Külhan', 'kibrit'], 'Mermer duvar', 'Bahçeye dön', 'Hazire kapısı', ['Gulyabani', 'helva'], ['Gulyabani', 'igne'], 'Bahçeye dön', 'Kuyu başı', 'Taş kapak', 'Kuyu', ['kilit']],
  3: ['Yalının kapısı', 'Gaz lambası', 'Mutfak', 'Ocak nişi', 'Bayat ekmek', ['+', 'lamba', 'kibrit'], 'Sofaya dön', 'Kayıkhaneye inen kapı', 'Sırık', 'Merdiven', 'Merdiven', 'Çatı arası merdiveni', ['yarasa'],
    ['Güvercinler', 'ekmek'], 'Güvercin yuvası', 'Aşağı in', 'Aşağı in', ['Duvar saati', 'kurma'], 'Merdiven', 'Paşa\'nın odası', 'Günlük', 'Kütüphane', 'Leyla ile Mecnun', 'Gizli geçit', ['İkinci sütun', 'sirik'], ['bekci'],
    'Merdiven', 'Paşa\'nın odasına dön', 'Harem\'e dön', ['+', 'lambaY', 'muska'], ['Nur', 'yuzuk'], ['son']],
};
async function oyna(b, n, cikti) {
  const s = await b.newPage({ viewport: { width: 1280, height: 720 } }), sh = [], t0 = Date.now(); s.on('pageerror', (e) => sh.push(e.message));
  await s.addInitScript((n) => {
    const g = { connected: true, id: 'deneme', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; window.__kol = g; navigator.getGamepads = () => [g];
    if (!localStorage.getItem('kirmizi-yali-v1')) localStorage.setItem('kirmizi-yali-v1', JSON.stringify({ acik: n }));
    // sağ çubuğu, imleç hedefe varana kadar iter (gerçek oyuncunun yaptığı iş)
    window.__hedef = (x, y) => new Promise((bitti) => { const b0 = performance.now(), im = document.getElementById('imlec'); (function adim() {
      const dx = x - parseFloat(im.style.left || 50) * 3.2, dy = y - parseFloat(im.style.top || 50) * 2, v = (d) => Math.abs(d) < 1.2 ? 0 : Math.sign(d) * (Math.abs(d) > 14 ? 1 : 0.3);
      if (!im.hidden && !v(dx) && !v(dy)) { g.axes[2] = g.axes[3] = 0; return bitti(true); } if (performance.now() - b0 > 6000) { g.axes[2] = g.axes[3] = 0; return bitti(false); }
      g.axes[2] = v(dx) || (im.hidden ? 0.3 : 0); g.axes[3] = v(dy); requestAnimationFrame(adim); })(); });
  }, n);
  await s.goto('file://' + path.join(__dirname, '..', 'www', 'index.html')); await s.waitForTimeout(1000);
  const bas = async (t, ms = 90) => { const k = (v) => s.evaluate(([i, v]) => { __kol.buttons[i] = { pressed: !!v, value: v }; }, [D[t], v]); await k(1); await s.waitForTimeout(ms); await k(0); await s.waitForTimeout(110); };
  const d = () => s.evaluate(() => { const ac = (i) => !document.getElementById(i).hidden; return { oda: G && G.oda, oyunda, mesgul, sec, puan: G ? G.puan : 0, cep: G ? G.cep.slice() : [], bek: !!bekleyen, reh: ac('rehberP'), kagit: ac('kagitP'), dlg: ac('dlg'), kart: ac('kart') ? document.getElementById('kartBaslik').textContent : '', olum: ac('olum') ? document.getElementById('olumMetin').textContent : '', yazi: yaziGoster < yaziHedef.length, odak: (document.querySelector('.kol-odak') || {}).textContent || '' }; });
  const olduMu = (q) => { if (q.olum) throw new Error('öldü: ' + q.olum); };
  // oyun sırası oyuncuya gelene kadar: ipucu ve mektuplar A ile kapanır
  const bekle = async (kosul = (q) => q.oyunda && !q.mesgul && !q.bek && !q.dlg, sure = 25000) => { for (const b0 = Date.now(); Date.now() - b0 < sure;) { const q = await d(); olduMu(q); if (q.reh || q.kagit) { await bas('a'); continue; } if (kosul(q)) return q; await s.waitForTimeout(120); } throw new Error('beklenen olmadı: ' + JSON.stringify(await d())); };
  const elde = async (k) => {   // LB/RB ile gez, X ile seç; araya ipucu kartı girerse kapatıp yeniden dener
    for (let t = 0; t < 4; t++) {
      const q = await bekle((x) => x.oyunda && !x.mesgul && !x.dlg); if (q.sec === k || (t && q.sec === null && !q.cep.includes(k))) return; if (!q.cep.includes(k)) throw new Error('cepte yok: ' + k);
      for (let i = 0; i < 12; i++) { if (await s.evaluate((k) => { const l = [...document.querySelectorAll('#cep .slot')]; return G.cep[l.findIndex((x) => x.classList.contains('goster'))] === k; }, k)) break; await bas('rb'); }
      if ((await d()).reh) continue; await bas('x'); const y = await d(); if (y.sec === k || !y.cep.includes(k)) return;
      if (q.sec && y.sec === null) return;   // iki eşya birleştirildi
    }
    throw new Error('eşya seçilemedi: ' + k);
  };
  const dokun = async (ad) => {
    for (let deneme = 0; deneme < 3; deneme++) {
      await bekle((q) => q.oyunda && !q.mesgul && !q.dlg);
      const p = await s.evaluate((ad) => { const h = ODA[G.oda].hs().find((x) => x.n === ad && !x.gizli); if (!h) return null; const [x, y, w, hh] = h.r, k = []; for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const a = x + w * i / 12, c = y + hh * j / 12; if (a > 3 && c > 3 && a < 317 && c < 197 && (noktaBul(a, c) || {}).n === ad) k.push([Math.abs(i - 6) + Math.abs(j - 6), a, c]); } k.sort((a, b) => a[0] - b[0]); return k[0] && k[0].slice(1); }, ad);
      if (!p) throw new Error('nokta yok: ' + ad);
      if (!(await s.evaluate(([x, y]) => __hedef(x, y), p))) continue;
      const q = await d(); if (q.yazi) await bas('a');   // ilk A yazıyı tamamlar
      if ((await d()).reh) continue; await bas('a'); return;
    }
    throw new Error('imleç varamadı: ' + ad);
  };
  const dugme = async (secici) => { for (let i = 0; i < 14; i++) { const y = await s.evaluate((q) => { const h = [...document.querySelectorAll(q)].find((x) => x.offsetParent), o = document.querySelector('.kol-odak'); if (!h) return null; if (h === o) return 'a'; if (!o) return 'asa'; const a = o.getBoundingClientRect(), b = h.getBoundingClientRect(), x = b.left + b.width / 2 - a.left - a.width / 2, z = b.top - a.top; return Math.abs(z) > 8 ? (z > 0 ? 'asa' : 'yuk') : x > 0 ? 'sag' : 'sol'; }, secici); if (!y) throw new Error('düğme yok: ' + secici); await bas(y); if (y === 'a') return; } throw new Error('düğmeye varılamadı: ' + secici); };
  let adim = 'açılış';
  try {
    for (let i = 0; i < 4 && await s.evaluate(() => !!document.querySelector('[data-k=tr]')); i++) { await bas('a', 200); await s.waitForTimeout(300); }
    await s.evaluate((n) => [...document.querySelectorAll('#baslikSecim button')].find((x) => x.textContent.startsWith(n === 1 ? 'Yeni oyun' : GECE[n].ad)).setAttribute('data-deneme', '1'), n);
    await dugme('#baslikSecim [data-deneme]'); await s.waitForTimeout(300); await dugme('#kartSecim button'); await s.waitForTimeout(900);
    for (const a of YOL[n]) {
      adim = Array.isArray(a) ? a.join(' + ') : a; const once = (await d()).puan;
      if (a[0] === '+') { await bekle(); await elde(a[1]); await elde(a[2]); await s.waitForTimeout(200); }
      else if (a[0] === 'bilmece') { for (let i = 0; i < 3; i++) { await bekle((q) => q.dlg); await s.waitForTimeout(200); const c = await s.evaluate(() => { const m = document.getElementById('dlgMetin').textContent, b = BILMECE.find((x) => x.q === m); [...document.querySelectorAll('#dlgSecim button')].forEach((x, k) => x.toggleAttribute('data-dogru', k === b.a)); return b.o[b.a]; }); await dugme('#dlgSecim [data-dogru]'); } }
      else if (a[0] === 'kilit') { await bekle(); await elde('sandikcik'); await bas('x'); for (const k of ['Lale', 'Servi', 'Karanfil']) await dugme(`.kilit [aria-label=${k}]`); }
      else if (a[0] === 'yarasa') { for (let i = 0; i < 60 && !(await s.evaluate(() => !!yarasa && yarasa.durum === 'ucus')); i++) { if ((await d()).reh) await bas('a'); await s.waitForTimeout(80); } await dokun('Sandıklar'); }
      else if (a[0] === 'bekci') { await bekle(); for (let i = 0; i < 80 && !(await s.evaluate(() => !!iye)); i++) { if ((await d()).reh) await bas('a'); await s.waitForTimeout(80); } await elde('lambaY'); for (let i = 0; i < 400 && await s.evaluate(() => !!iye && iye.x < 28); i++) { const q = await d(); olduMu(q); if (q.reh) await bas('a'); await s.waitForTimeout(40); } await dokun('Baş aşağı taş baş'); }
      else if (a[0] !== 'son') { await bekle(); if (Array.isArray(a)) await elde(a[1]); await dokun(Array.isArray(a) ? a[0] : a); }
      if (!['bilmece', 'kilit', 'son', 'Nur'].includes(a[0]) && adim !== 'Karakoncolos') { await s.waitForTimeout(150); await bekle(); }
      const q = await d(); if (q.puan > once) console.log(`gece ${n}: ${adim} → ${q.puan} puan`);
      if (cikti) await s.screenshot({ path: path.join(cikti, `gece${n}-son.png`) });
    }
    adim = 'sabah'; const q = await bekle((x) => !!x.kart, 40000); if (cikti) await s.screenshot({ path: path.join(cikti, `gece${n}-bitti.png`) });
    const p = await s.evaluate((n) => (meta().puan || {})[n], n), iyi = p === 50 && !sh.length; console.log(`${iyi ? 'tamam ' : 'HATA  '} gece ${n} bitti: "${q.kart}", ${p}/50 puan, ${Math.round((Date.now() - t0) / 1000)} sn, sayfa hatası ${sh.length} ${sh.slice(0, 2).join(' | ')}`); return iyi;
  } catch (e) { if (cikti) await s.screenshot({ path: path.join(cikti, `gece${n}-HATA.png`) }); console.log(`HATA   gece ${n}, adım "${adim}": ${e.message}`); return false; }
}
(async () => { const g = +process.argv[2], cikti = process.argv[g ? 3 : 2]; if (cikti) fs.mkdirSync(cikti, { recursive: true }); const b = await chromium.launch(), r = await Promise.all((g ? [g] : [1, 2, 3]).map((n) => oyna(b, n, cikti))); await b.close(); const hata = r.filter((x) => !x).length; console.log('uc-gece-kol-deneme hata=' + hata); process.exit(hata ? 1 : 0); })();
