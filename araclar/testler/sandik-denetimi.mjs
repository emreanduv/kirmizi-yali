// Yalının Sandıkları denetimi: 1923 sandığın hepsi kurulur; her ayar türünde en kötü durumda
// açgözlü minimaks çözücünün deneme sayısı + 2 ≤ deneme hakkı olmalı. Kullanım: node araclar/testler/sandik-denetimi.mjs
import fs from 'fs'; import vm from 'vm';
const kod = fs.readFileSync(new URL('../../www/js/sandiklar.js', import.meta.url), 'utf8').split('/* Ana menüye')[0];
const ctx = { window: {}, Math, console }; vm.createContext(ctx);
vm.runInContext(kod + ';this.sandikAyar=sandikAyar;this.sandikCevap=sandikCevap;this.TOP=SANDIK_TOPLAM;', ctx);
const { sandikAyar, sandikCevap, TOP } = ctx;
const turler = new Map(); let hata = 0;
for (let i = 0; i < TOP; i++) {
  const A = sandikAyar(i); const k = `${A.L}/${A.K}/${A.tekrar}`;
  if (A.kod.length !== A.L || A.kod.some(s => !A.havuz.includes(s)) || (!A.tekrar && new Set(A.kod).size !== A.L)) { hata++; console.log('bozuk', i); }
  const t = turler.get(k) || { min: 99, ilk: i, son: i, A }; t.min = Math.min(t.min, A.hak); t.son = i; turler.set(k, t);
}
function hepsi(L, K, tekrar) { const r = []; const rec = a => { if (a.length === L) return r.push(a.slice()); for (let s = 0; s < K; s++) { if (!tekrar && a.includes(s)) continue; a.push(s); rec(a); a.pop(); } }; rec([]); return r; }
function cevap(a, b) { const [p, g] = sandikCevap(a, b); return p * 10 + g; }
function enKotu(L, K, tekrar) {
  const tum = hepsi(L, K, tekrar);
  const derin = (aday, d) => {
    if (aday.length === 1) return d;
    let enIyi = null, enB = 1e9;
    const havuz = aday.length > 600 ? aday.slice(0, 600) : aday;
    for (const g of havuz) { const m = new Map(); for (const c of aday) { const f = cevap(c, g); m.set(f, (m.get(f) || 0) + 1); } let b = 0; for (const v of m.values()) b = Math.max(b, v); if (b < enB) { enB = b; enIyi = g; } }
    const gr = new Map(); for (const c of aday) { const f = cevap(c, enIyi); if (!gr.has(f)) gr.set(f, []); gr.get(f).push(c); }
    let w = d; for (const [f, cs] of gr) { if (f === L * 10) continue; w = Math.max(w, derin(cs, d + 1)); } return w;
  };
  return derin(tum, 1);
}
let ok = true;
for (const [k, t] of turler) {
  const w = enKotu(t.A.L, t.A.K, t.A.tekrar);
  const durum = t.min >= w + 2 ? '✓' : '✗'; if (durum === '✗') ok = false;
  console.log(`${durum} ${k}: sandık ${t.ilk + 1}–${t.son + 1}, en az hak ${t.min}, çözücünün en kötüsü ${w}`);
}
console.log('bozuk sandık:', hata, '· final odası:', sandikAyar(TOP - 1).oda[0]);
process.exit(ok && !hata ? 0 : 1);
