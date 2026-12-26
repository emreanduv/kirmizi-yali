// Oyun kolu denemesi: oyun yalnız (taklit) kolla açılıştan oyuna kadar oynanır; fare ve klavye kullanılmaz.
// Kullanım: node araclar/oyun-kolu-deneme.cjs [görüntü klasörü]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const cikti = process.argv[2]; let hata = 0; const h = (ok, m) => { console.log((ok ? 'tamam  ' : 'HATA   ') + m); if (!ok) hata++; };
const D = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, geri: 8, start: 9, yuk: 12, asa: 13, sol: 14, sag: 15 };
(async () => {
  const b = await chromium.launch(), s = await b.newPage({ viewport: { width: 1280, height: 720 } }), sh = []; s.on('pageerror', (e) => sh.push(e.message));
  await s.addInitScript(() => { const g = { connected: true, id: 'deneme', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; window.__kol = g; navigator.getGamepads = () => [g]; });
  await s.goto('file://' + path.join(__dirname, '..', 'www', 'index.html')); await s.waitForTimeout(1200);
  const tut = (t, v) => s.evaluate(([i, v]) => { __kol.buttons[i] = { pressed: !!v, value: v }; }, [D[t], v]);
  const bas = async (t, ms = 140) => { await tut(t, 1); await s.waitForTimeout(ms); await tut(t, 0); await s.waitForTimeout(170); };
  const odak = () => s.evaluate(() => { const o = document.querySelector('.kol-odak'); return o ? o.id || o.textContent.trim().slice(0, 20) : null; });
  const foto = (n) => cikti && s.screenshot({ path: path.join(cikti, n + '.png') });
  if (cikti) fs.mkdirSync(cikti, { recursive: true });
  const ac = (id) => s.evaluate((i) => { const e = document.getElementById(i); return !!e && !e.hidden; }, id), eksen = (i, v) => s.evaluate(([i, v]) => { __kol.axes[i] = v; }, [i, v]);
  const kapat = async () => { for (let i = 0; i < 6; i++) { await s.waitForTimeout(450); if (!(await ac('rehberP'))) return; await bas('a'); } };
  await bas('a', 260); await s.waitForTimeout(300); h(!(await s.evaluate(() => !!document.querySelector('[data-k=tr]'))), 'dil A ile seçildi'); h(/Yeni oyun/.test(await odak() || ''), 'menüde odak: ' + await odak()); await foto('menu');
  for (let i = 0; i < 6 && await odak() !== 'nasilBtn'; i++) await bas(i % 2 ? 'sol' : 'asa'); const od1 = await odak(); await bas('a'); h(await ac('rehberP'), 'Nasıl Oynanır açıldı: ' + od1); await foto('yardim');
  const k = () => s.evaluate(() => document.querySelector('#rehberP .kutu').scrollTop), u = await k(); await bas('asa', 900); const v = await k(); h(u === 0 && v > 60, `yardım metni kolla kayıyor: ${u} → ${v}`); await bas('b'); h(!(await ac('rehberP')), 'B ile geri');
  for (let i = 0; i < 6 && await odak() !== 'ayarBtn'; i++) await bas(i % 2 ? 'sag' : 'asa'); await bas('a'); h(await ac('rehberP'), 'Ayarlar açıldı: ' + await odak()); await foto('ayar'); await bas('b');
  for (let i = 0; i < 6 && !/Yeni oyun/.test(await odak() || ''); i++) await bas('yuk'); await bas('a'); h(await ac('kart'), 'gece kartı'); await bas('a'); await kapat(); h(await s.evaluate(() => oyunda && !perdeAcik()), 'yalnız kolla birinci geceye girildi');
  h(await s.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return document.documentElement.scrollHeight <= innerHeight && r('#msg').bottom <= innerHeight && r('#cep').bottom <= innerHeight && r('#sahne').bottom <= innerHeight; }), 'sahne, yazı ve cep tek ekrana sığıyor'); await foto('oyun');
  const x0 = await s.evaluate(() => G.kahraman.x); await bas('sag', 700); h(await s.evaluate(() => G.kahraman.x) > x0 + 10, 'sağ: Cemil yürüdü');
  // imleç: uzaktaki bir noktaya sağ çubukla götürülür, A dokunur
  const hedef = await s.evaluate(() => { const w = ODA[G.oda].hs().filter((q) => !q.gizli); const q = w[w.length - 1]; return { n: q.n, x: Math.min(315, q.r[0] + q.r[2] / 2), y: Math.min(195, q.r[1] + q.r[3] / 2) }; });
  await eksen(2, 0.5); await s.waitForTimeout(120); await eksen(2, 0);
  for (let i = 0; i < 60; i++) { const [dx, dy] = await s.evaluate((q) => { const e = document.getElementById('imlec').style; return [q.x - parseFloat(e.left) * 3.2, q.y - parseFloat(e.top) * 2]; }, hedef); if (Math.abs(dx) < 4 && Math.abs(dy) < 4) break; await eksen(2, Math.abs(dx) < 3 ? 0 : Math.sign(dx) * (Math.abs(dx) > 25 ? 1 : 0.3)); await eksen(3, Math.abs(dy) < 3 ? 0 : Math.sign(dy) * (Math.abs(dy) > 25 ? 1 : 0.3)); await s.waitForTimeout(40); }
  await eksen(2, 0); await eksen(3, 0); await s.waitForTimeout(100); await foto('imlec'); h((await s.evaluate(() => document.getElementById('etiket').textContent)) === hedef.n, 'imleç "' + hedef.n + '" üstünde');
  await s.evaluate(() => { yaziGoster = yaziHedef.length; bekleyen = null; }); const m0 = await s.evaluate(() => yaziHedef); await bas('a'); h(await s.evaluate((m) => !!bekleyen || yaziHedef !== m || G.kahraman.tx !== G.kahraman.x, m0), 'A imlecin gösterdiğine dokundu');
  await s.waitForTimeout(3500); await kapat(); if (await ac('dlg')) await bas('b'); await kapat();
  await s.evaluate(() => { zamanlariTemizle(); G.cep = Object.keys(ESYA).slice(0, 3); cepCiz(); }); await bas('rb'); await bas('rb'); await bas('x'); h(await s.evaluate(() => sec && sec === G.cep[1]), 'RB RB X: ikinci eşya elde'); await foto('cep'); await bas('b'); h(!(await s.evaluate(() => sec)), 'B eşyayı bıraktı');
  await bas('y'); h(await ac('dlg'), 'Y defteri açtı'); await bas('b'); h(!(await ac('dlg')), 'B defteri kapattı'); await kapat();
  await bas('start'); h(await ac('dlg') && (await s.evaluate(() => document.getElementById('dlgBaslik').textContent)) === 'Menü', 'Start menüyü açtı'); await foto('mola'); await bas('b'); h(await s.evaluate(() => !perdeAcik()), 'B oyuna döndü');
  // klavye: Esc menüyü açar ve kapatır, Q/F eşya seçer
  await s.keyboard.press('Escape'); h(await ac('dlg'), 'klavye Esc menüyü açtı'); await s.keyboard.press('Escape'); h(!(await ac('dlg')), 'klavye Esc menüyü kapattı');
  h(!sh.length, 'sayfa hatası yok ' + sh.slice(0, 3).join(' | ')); await b.close(); console.log('oyun-kolu-deneme hata=' + hata); process.exit(hata ? 1 : 0);
})().catch((e) => { console.log('HATA   ' + e.message); process.exit(1); });
