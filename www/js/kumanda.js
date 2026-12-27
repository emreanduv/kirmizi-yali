/* Kırmızı Yalı — oyun kolu ve tam klavye (G111). Kol, ortak oyun-kolu.js çekirdeğiyle klavye tuşlarına çevrilir:
   sol çubuk yürü · A yakındakine dokun · sağ çubuk imleç · LB/RB cepte gez · X eşyayı seç · B bırak · Y defter · Start menü.
   Perde (menü, soru, mektup, ipucu) açıkken kol düğmeler arasında gezer. motor.js ve sandiklar.js'ten sonra yüklenir. */
'use strict';
const KUMANDA = (() => {
  const pad = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected && g.buttons.length);
  const acik = id => { const e = $(id); return !!e && !e.hidden; };
  const oyunda_ = () => oyunda && !perdeAcik();
  const st = document.createElement('style');
  st.textContent = `html .kol-odak{outline-color:#ffd54a!important;box-shadow:0 0 0 9px rgba(0,0,0,.92)!important}   /* açık kâğıtta da koyu sahnede de görünen seçim çerçevesi */
  html .sdk-harita .kol-odak{outline-offset:-3px!important;box-shadow:none!important}   /* kayan ızgara dışarı taşanı keser */
  .slot.goster{outline:3px solid #ffd54a;outline-offset:1px}
  #imlec{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border:3px solid #ffd54a;border-radius:50%;box-shadow:0 0 0 2px #000,inset 0 0 0 2px #000;pointer-events:none}
  #imlec::after{content:'';position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;background:#ffd54a}
  #rehberP .secim:has([data-a=bastan]){position:sticky;bottom:-16px;background:#0b0a1f;padding:8px 0}`;
  document.head.appendChild(st);

  /* ---- imleç (sağ çubuk): sahnenin 320×200 koordinatında ---- */
  const im = document.createElement('div'); im.id = 'imlec'; im.hidden = true; cv.parentElement.appendChild(im);
  let ix = W / 2, iy = H / 2;
  const olay = tur => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(tur, { clientX: r.left + ix / W * r.width, clientY: r.top + iy / H * r.height, bubbles: true, pointerType: 'mouse' })); };
  const imKapat = () => { if (!im.hidden) { im.hidden = true; $('etiket').hidden = true; } };

  /* ---- cep: gösterilen eşya (seçmeden gez, sonra seç / birleştir) ---- */
  let goster = -1;
  const isaretle = () => { const l = [...$('cep').querySelectorAll('.slot')]; if (!SANDIK.aktif) l.forEach((b, i) => b.classList.toggle('goster', i === goster && !b.disabled)); };
  const cepCiz_ = cepCiz; cepCiz = function () { cepCiz_(); if (G && goster >= G.cep.length) goster = G.cep.length - 1; isaretle(); };
  function cepGez(yon) { const n = G.cep.length; if (!n) return; goster = goster < 0 ? (yon > 0 ? 0 : n - 1) : (goster + yon + n) % n; isaretle(); const k = G.cep[goster], l = $('etiket'); l.hidden = false; l.textContent = ESYA[k].ad; }

  addEventListener('keydown', e => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const c = e.code;
    if (c === 'Escape' || c === 'KeyP') { if (oyunda_() && !mesgul) { e.preventDefault(); $('menuBtn').onclick(); } else if (e._oyunKolu) { if (c === 'KeyP') molaTusu(e); } else if (!SANDIK.aktif && geri()) e.preventDefault(); return; }
    if (!oyunda_() || !G) return;
    if (c === 'KeyE' && e._oyunKolu && !im.hidden && yaziGoster >= yaziHedef.length) { e.stopImmediatePropagation(); olay('pointerdown'); return; }
    if (e.repeat || mesgul) return;
    if (c === 'KeyQ') cepGez(-1); else if (c === 'KeyR') cepGez(1);
    else if (c === 'KeyF') { if (goster < 0) cepGez(1); else if (G.cep[goster]) cepDokun(G.cep[goster]); }
    else if (c === 'KeyC') { if (sec) { sec = null; cepCiz(); } imKapat(); }
    else if (c === 'KeyT') $('defterBtn').onclick();
  }, true);

  /* ---- menüde B / Esc: yalnız kapatan ya da vazgeçen düğmeye basar, hikâye seçeneğine asla ---- */
  function geri() {
    const bil = $('bilOrtakH'); if (bil) { bil.click(); return true; }
    if (acik('rehberP')) { for (const a of ['hayir', 'geri', 'tamam', 'sonra']) { const b = $('rehberP').querySelector(`[data-a=${a}]`); if (b) { b.click(); return true; } } return true; }
    if (acik('kagitP')) { $('kagitKapat').click(); return true; }
    if (acik('dlg')) {
      if (SANDIK.aktif && $('dlgEk').querySelector('.sdk')) { sandikMola(); return true; }
      const b = [...$('dlgSecim').querySelectorAll('button')].reverse().find(x => /^(Kapat|Vazgeç|Tamam|Devam et|Ana menü|Close|Cancel|OK|Continue|Back|Main menu|Give up|Never mind)$/i.test(x.textContent.trim()));
      if (b) b.click(); return true;
    }
    return false;
  }
  // Start açık molada "Devam et"e basar (sandıkta molayı sandiklar.js açar); başka pencerede bir şey yapmaz
  function molaTusu(e) {
    if (!acik('dlg') || disPencere() || ['rehberP', 'kagitP', 'kart', 'olum'].some(acik)) return;
    const b = [...$('dlgSecim').querySelectorAll('button')].find(x => /^(Devam et|Continue)$/i.test(x.textContent.trim())); if (b) { e.stopImmediatePropagation(); b.click(); }
  }
  const disPencere = () => { const o = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return !!o && !o.closest('#app') && o !== document.body && o !== document.documentElement; };

  let tut = false;   // perdeyi kapatan A, bırakılana kadar sahneye geçmez
  // Dil sorusu kolu kendisi okur (dil.js). Takılan telefonda çekirdek aynı A basışını soru kapandıktan sonra görür ve ana menüde "Yeni oyun"a basardı: düğme bırakılana kadar menüye geçmez
  let dilden = false;
  const menu = () => {
    if (!pad() && (oyunda || SANDIK.aktif)) return false;   // kol koptu: sandık ve açık hikâye sorusu da oyundur, çekirdek dönen kolu uyandıran basışı seçim saymaz
    if ($('dilSoru')) dilden = true;
    else if (dilden) { const g = pad(); if (g && g.buttons.some(b => b.pressed)) return false; dilden = false; }
    const m = !oyunda || perdeAcik() || disPencere(), g = pad(); if (m) { tut = true; imKapat(); } else if (tut && !(g && g.buttons.some(b => b.pressed))) { tut = false; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } return m || tut;
  };
  function ilk() {
    const o = document.activeElement; if (acik('rehberP') && o && o.tagName === 'BUTTON' && $('rehberP').contains(o)) return o;   // pencerenin kendi seçtiği düğme
    if (acik('rehberP')) return $('rehberP').querySelector('[data-a=tamam],[data-a=hayir],[data-a=bastan]~[data-a=geri],[data-a=sonra]') || $('rehberP').querySelector('button');
    if (acik('kagitP')) return $('kagitKapat'); if (acik('olum')) return $('tekrar');
    if (acik('dlg') && $('dlgEk').querySelector('.defter-liste') && $('dlgEk').contains(o)) return o;
    if (acik('dlg')) return $('dlg').querySelector('.sdk button:not([disabled]),.defter-liste button') || $('dlgSecim').querySelector('button');
    if (acik('kart')) return $('kartSecim').querySelector('button');
    return $('baslikSecim').contains(o) ? o : $('baslikSecim').querySelector('button');   // pencere kapanınca seçim onu açan düğmede kalır
  }
  if (window.OyunKolu) OyunKolu.kur({
    esle: { a: 'KeyE', b: 'KeyC', x: 'KeyF', y: 'KeyT', lb: 'KeyQ', rb: 'KeyR', lt: 'KeyQ', rt: 'KeyR', geri: 'KeyT', baslat: 'KeyP' },
    dil: () => window.DIL ? DIL.kod : 'tr', bildir: () => REHBER.ipucu('kol'),
    // kol koparsa mola: menü düğmesi hem sahnede hem sandık bulmacasında açar; sahne oynarken de (arka plana geçişteki yol)
    koptu: () => { if (SANDIK.aktif || oyunda_()) $('menuBtn').onclick(); },
    menu, ilk, geriMenu: () => disPencere() && !$('bilOrtakH') ? false : (geri(), true)
  });
  let son = performance.now();
  (function dongu(t) {
    requestAnimationFrame(dongu); const dt = Math.min(.05, Math.max(0, ((t || son) - son) / 1000)); son = t || son;
    const g = pad(); if (!g) { imKapat(); return; }
    const [x, y, sx, sy] = [0, 1, 2, 3].map(i => Math.abs(g.axes[i] || 0) > .25 ? g.axes[i] : 0);
    if (oyunda_()) {
      if (sx || sy) { if (im.hidden) { ix = G.kahraman.x; iy = Math.max(20, G.kahraman.y - 40); im.hidden = false; } ix = Math.max(1, Math.min(W - 1, ix + sx * 190 * dt)); iy = Math.max(1, Math.min(H - 1, iy + sy * 190 * dt)); olay('pointermove'); }
      else if (x || y || g.buttons.slice(12, 16).some(b => b.pressed)) imKapat();
      im.style.left = ix / W * 100 + '%'; im.style.top = iy / H * 100 + '%';
    } else if (acik('rehberP') || acik('kagitP')) {   // uzun yazı: sağ çubuk (Nasıl Oynanır ve mektupta sol çubuk / yön haçı da) kaydırır
      const k = (acik('rehberP') ? $('rehberP') : $('kagitP')).firstElementChild, uzun = acik('kagitP') || k.querySelector('[data-a=bastan]');
      const v = sy || (uzun ? y || (g.buttons[13] && g.buttons[13].pressed ? 1 : g.buttons[12] && g.buttons[12].pressed ? -1 : 0) : 0); if (v) k.scrollTop += v * 520 * dt;
    }
  })();
  return { kol: () => !!pad(), geri };
})();
window.KUMANDA = KUMANDA;
