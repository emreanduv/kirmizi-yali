/* Diyalog — küçük konuşma grafiği çalıştırıcısı (G119; gamedev "dialogue-systems" tarifinin veri grafiği yolu).
 * Konuşmalar veri: www/js/diyaloglar.js → window.KY_DIYALOG. Kod değil, metin + seçenek + koşul.
 * Düğüm: { k: 'konuşan', s: 'söz', sec: [{ t: 'seçenek', to: 'düğüm', if: 'koşul', set: {bayrak:1} }], next: 'düğüm', son: 'kapanış sözü' }
 * Koşullar yalnız bu dil: F.bayrak, has('eşya'), !, &&, ||, ( ) — eval yok.
 * Metinler Türkçe yazılır; İngilizcesi dil-en.js sözlüğünden (araclar/ceviri) gelir, dil.js ekranda çevirir.
 * Denetim: node araclar/diyalog-denetim.js (eksik hedef, çıkmaz düğüm, ulaşılmaz düğüm, bilinmeyen koşul, çevirisi olmayan metin). */
(function () {
  'use strict';
  function belirteç(x) { return x.match(/\s*(has\('[a-zA-Z0-9_]+'\)|F\.[a-zA-Z0-9_]+|&&|\|\||!|\(|\))/g) || []; }
  function degerlendir(ifade, ortam) {
    if (!ifade) return true;
    const b = belirteç(ifade).map(s => s.trim());
    if (b.join('').replace(/\s/g, '') !== ifade.replace(/\s/g, '')) throw new Error('Diyalog koşulu anlaşılmadı: ' + ifade);
    let i = 0;
    const veya = () => { let v = ve(); while (b[i] === '||') { i++; const r = ve(); v = v || r; } return v; };
    const ve = () => { let v = tek(); while (b[i] === '&&') { i++; const r = tek(); v = v && r; } return v; };
    const tek = () => {
      const s = b[i++];
      if (s === '!') return !tek();
      if (s === '(') { const v = veya(); i++; return v; }
      if (s.startsWith('F.')) return !!ortam.F[s.slice(2)];
      if (s.startsWith('has(')) return !!ortam.has(s.slice(5, -2));
      throw new Error('Diyalog koşulu: ' + s);
    };
    return veya();
  }
  function baslat(ad, ortam) {
    const g = (window.KY_DIYALOG || {})[ad]; if (!g) return;
    const git = id => {
      const d = g.dugum[id]; if (!d) return;
      if (d.set) Object.assign(ortam.F, d.set);
      if (d.son) { ortam.soyle(d.son); return; }
      const metin = '<b>' + d.s + '</b>';
      if (d.sec) {
        const gorunen = d.sec.filter(c => degerlendir(c.if, ortam));
        ortam.soru(g.baslik, metin, gorunen.map(c => [c.t, () => { if (c.set) Object.assign(ortam.F, c.set); git(c.to); }]));
      } else if (d.next) ortam.soru(g.baslik, metin, [['Devam', () => git(d.next)]]);
    };
    git(g.bas);
  }
  window.Diyalog = { baslat, degerlendir };
})();
