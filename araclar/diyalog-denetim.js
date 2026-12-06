// Kırmızı Yalı konuşma denetimi (G119): node araclar/diyalog-denetim.js
// Eksik hedef, çıkmaz düğüm, ulaşılmaz düğüm, anlaşılmayan koşul, İngilizcesi olmayan metin, bütün yolların gezilmesi.
const fs = require('fs'), path = require('path'), vm = require('vm');
const kok = path.join(__dirname, '..', 'www');
const c = { window: {} };
vm.createContext(c);
for (const f of ['js/diyalog.js', 'js/diyaloglar.js', 'dil-en.js']) vm.runInContext(fs.readFileSync(path.join(kok, f), 'utf8'), c);
const W = c.window, EN = W.DIL_EN || {};
let hata = 0; const yaz = m => { hata++; console.log('HATA', m); };
const cevrilir = t => { const d = t.replace(/<[^>]*>/g, ''); return EN[d] || d.split(/(?<=[.!?…])\s+/).every(p => EN[p]); };
for (const [ad, g] of Object.entries(W.KY_DIYALOG)) {
  const D = g.dugum;
  if (!D[g.bas]) yaz(`${ad}: başlangıç düğümü yok (${g.bas})`);
  if (!EN[g.baslik]) yaz(`${ad}: başlığın İngilizcesi yok`);
  const ulasilan = new Set(); const yigin = [g.bas];
  while (yigin.length) {
    const id = yigin.pop(); if (ulasilan.has(id)) continue; ulasilan.add(id);
    const d = D[id]; if (!d) { yaz(`${ad}: '${id}' düğümü yok`); continue; }
    const metin = d.son || d.s;
    if (!metin) yaz(`${ad}.${id}: metin yok`); else if (!cevrilir(metin)) yaz(`${ad}.${id}: İngilizcesi yok → ${metin.slice(0, 60)}`);
    if (!d.son && !d.sec && !d.next) yaz(`${ad}.${id}: çıkmaz düğüm (son/sec/next yok)`);
    for (const s of d.sec || []) {
      if (!EN[s.t]) yaz(`${ad}.${id}: seçenek İngilizcesi yok → ${s.t}`);
      try { W.Diyalog.degerlendir(s.if, { F: {}, has: () => false }); } catch (e) { yaz(`${ad}.${id}: ${e.message}`); }
      yigin.push(s.to);
    }
    if (d.next) yigin.push(d.next);
  }
  for (const id of Object.keys(D)) if (!ulasilan.has(id)) yaz(`${ad}: '${id}' düğümüne hiç ulaşılmıyor`);
  // Her durumda bir çıkış var mı: bütün bayrak/eşya birleşimlerinde her düğümde en az bir seçenek görünür
  for (const F of [{}, { kole: 1 }]) for (const has of [() => false, () => true])
    for (const [id, d] of Object.entries(D)) if (d.sec && !d.sec.some(s => W.Diyalog.degerlendir(s.if, { F, has }))) yaz(`${ad}.${id}: bu durumda hiç seçenek yok`);
  console.log(`${ad}: ${Object.keys(D).length} düğüm, ${ulasilan.size} ulaşılır`);
}
console.log(hata ? `${hata} hata` : 'Konuşmalar temiz.');
process.exit(hata ? 1 : 0);
