/* Kırmızı Yalı — oyuncu rehberi ve test ekibinin önerileri (Malazgirt Akıncıları 1.6 / CBM 4.4 ile aynı paket):
   - yeni bir şeyle ilk karşılaşınca kısa ipucu kartı ("Anladım" / "Rehberi kapat"),
   - Nasıl Oynanır (ana menü, Menü ve Ayarlar'dan): bütün ipuçları, görülmeyenler pirinç çerçeveli, "Rehberi baştan göster",
   - Ayarlar: ses, puan ver (yalnız telefonda), arkadaşına öner, bize yaz, verilerimi sil.
   Hiçbir veri toplanmaz: puan ve paylaşım telefonun / mağazanın kendi ekranlarıyla yapılır.
   motor.js'in genel değişkenlerini (G, mesgul, sayac, perdeler, meta, SES) okur; basla.js'ten önce yüklenir. */
'use strict';
const REHBER = (() => {
  const SURUM = '1.4.4';
  const ANAHTAR = 'kirmizi-yali-rehber', PUANK = 'kirmizi-yali-puan';
  const PLAY = 'https://play.google.com/store/apps/details?id=com.anduv.kirmiziyali';
  const APP_STORE_ID = ''; // App Store Connect → Uygulama Bilgileri → Apple ID (bilinince yazılır)
  const APPSTORE = APP_STORE_ID ? `https://apps.apple.com/app/id${APP_STORE_ID}` : 'https://apps.apple.com/tr/search?term=K%C4%B1rm%C4%B1z%C4%B1%20Yal%C4%B1';
  const oku = (k, v) => { try { const x = JSON.parse(localStorage.getItem(k)); return x == null ? v : x; } catch (e) { return v; } };
  const yaz = (k, v) => { if (window.__silindi) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const platform = () => { try { const p = window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform(); if (p) return p; } catch (e) {} return 'web'; };
  const mobil = () => ['ios', 'android'].includes(platform());
  const magaza = () => platform() === 'ios' ? APPSTORE : PLAY;
  // Eklentiyi çağır (paketleyici yok: Capacitor köprüsünden doğrudan)
  const yerel = (eklenti, yontem, ayar) => {
    const C = window.Capacitor;
    if (C && C.Plugins && C.Plugins[eklenti] && C.Plugins[eklenti][yontem]) return C.Plugins[eklenti][yontem](ayar || {});
    if (C && C.nativePromise) return C.nativePromise(eklenti, yontem, ayar || {});
    return Promise.reject(new Error('yok'));
  };

  /* ---- ipuçları ---- */
  const IPUCU = {
    oyun: ['Gezinmek', 'Sahnede bir yere dokun, Cemil oraya yürür. Bir şeyin üstüne dokununca ona bakar, alır ya da konuşur. Parmağını gezdirirsen sol üstte adı görünür. Metin kutusuna dokunmak yazıyı hemen bitirir. Klavyede W A S D ya da oklarla yürürsün; E, Boşluk ya da Enter yakındaki şeye bakar; seçeneklerde 1, 2, 3 tuşları.'],
    kol: ['Oyun kolu ve klavye', 'Oyun kolu: sol çubukla yürü, A yakındaki şeye bakar ya da alır. Sağ çubuk bir imleç açar; A imlecin gösterdiği şeye dokunur. LB ve RB cepte gezer, X gösterdiğin eşyayı seçer, B elindekini bırakır, Y defteri, Start menüyü açar. Klavyede aynı işler: Q ve R cepte gezer, F seçer, C bırakır, T defter, Esc ya da P menü. F11 tam ekran yapar (Mac: Ctrl+Cmd+F).'],
    cep: ['Cep', 'Aldığın eşyalar alttaki cebe girer. Bir eşyaya dokun, sonra sahnede bir şeye dokun: onu orada kullanırsın. Seçili eşyaya bir daha dokunursan ne olduğunu okursun. Bir eşyayı seçip başka bir eşyaya dokunursan ikisini birleştirmeyi denersin.'],
    puan: ['Puan', 'Her gecenin 50 puanı var; bulmacaları çözdükçe, gizli şeyleri buldukça artar. Açılan geceleri ana menüden yeniden oynayıp puanını yükseltebilirsin.'],
    defter: ['Defter', 'Bulduğun mektuplar Defter\'de birikir. Üstteki Defter düğmesinden istediğin an yeniden okuyabilirsin; yalının sırrı parça parça onlarda.'],
    sayac: ['Zamanla yarış', 'Sahnenin altındaki kırmızı çizgi kalan zamanı gösterir. Bitmeden doğru şeyi yapmalısın. Bu kart açıkken zaman durur.'],
    olum: ['Öldün mü?', 'Yalıda yanlış adım çoğu zaman komik bir ölümle biter, dert etme: Tekrar dene seni bu odaya girdiğin ana, cebindekilerle birlikte geri götürür.'],
    kayit: ['Kaydet, yükle', 'Menü → Kaydet ile istediğin an üç yuvadan birine kaydedebilirsin. Tehlikeli bir odaya girmeden önce kaydetmek iyi fikir; Kayıt yükle seni oraya geri götürür. Ölüm ekranından da yükleyebilirsin.'],
    sandik: ['Yalının Sandıkları', 'Birinci Gece bitince ana menüde açılır: yalının odalarında 1923 sandık. Çini düğmelerle sırayı tahmin et; pirinç çivi doğru çini doğru yuvada, gümüş çivi doğru çini yanlış yuvada demek. Deneme hakkın bitmeden sırayı bul; az denemede açarsan daha çok yıldız.'],
  };
  const SIRA = ['oyun', 'kol', 'cep', 'puan', 'defter', 'sayac', 'olum', 'kayit', 'sandik'];

  function durum() {
    let d = oku(ANAHTAR, null);
    const m = meta(), oynamis = !!(m.kayit || m.sonraki || (m.acik || 1) > 1 || m.puan || m.bitti);
    // Yeni sayılan oyuncunun kaydında da m.yeni durur (geceBasla). Yoksa kayıt sonradan başka cihazdan (iCloud) gelmiştir: eski oyuncudur
    if (!d || (d.yeni && oynamis && !m.yeni)) {
      d = d || { gor: {}, kapali: false };
      // Eski oyuncu: rehberden önce oynamaya başlamışsa temel ipuçlarını zorla gösterme
      if (oynamis) { d.gor.oyun = 1; d.gor.cep = 1; d.gor.puan = 1; delete d.yeni; } else d.yeni = 1;
      if ((m.defter || []).length) d.gor.defter = 1;
      yaz(ANAHTAR, d);
    }
    return d;
  }
  const kaydet = d => yaz(ANAHTAR, d);
  const bastan = () => kaydet({ gor: {}, kapali: false });

  /* ---- katman ---- */
  const st = document.createElement('style');
  st.textContent = `#rehberP{z-index:6}#rehberP.ust{align-items:flex-start;background:rgba(5,4,12,.45)}
  #rehberP .kutu{text-align:left}#rehberP .kutu h2{text-align:center}
  .rh-sat{border:2px solid var(--line);padding:6px 10px;margin:0 0 6px}.rh-sat.yeni{border-color:var(--brass);box-shadow:0 0 0 2px var(--asi)}
  .rh-sat b{color:var(--brass);font-weight:normal;display:block}.rh-sat span{font-size:19px}
  .rh-etk{color:var(--dim);font-size:16px;text-transform:uppercase;letter-spacing:.08em;margin-top:4px}
  .rh-yan{display:flex;gap:7px;flex-wrap:wrap}.rh-yan button{flex:1}
  .rh-tehlike{border-color:var(--asi)!important;color:#f0b8a8}
  .ky-sira{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.ky-sira button{flex:1 1 auto}
  #rhTost{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9;background:#0b0a1f;border:2px solid var(--brass);padding:6px 12px;font-size:19px;max-width:90vw;text-align:center}`;
  document.head.appendChild(st);
  const P = document.createElement('div'); P.className = 'perde'; P.id = 'rehberP'; P.hidden = true;
  P.innerHTML = '<div class="kutu" role="dialog" aria-modal="true"></div>';
  document.getElementById('app').appendChild(P);
  perdeler.push('rehberP'); // oyun girdisi bu perde açıkken durur
  const K = P.firstChild;
  let kapanis = null;
  function ac(html, ust) {
    K.innerHTML = html; P.classList.toggle('ust', !!ust); P.hidden = false;
  }
  function kapat() {
    P.hidden = true; K.innerHTML = '';
    const f = kapanis; kapanis = null; f && f();
  }
  const btn = (a, t, sinif) => `<button type="button" data-a="${a}"${sinif ? ` class="${sinif}"` : ''}>${t}</button>`;
  const bagla = (h) => K.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => h[b.dataset.a] && h[b.dataset.a](b); });
  let tz;
  function tost(m, ms = 2600) {
    let t = document.getElementById('rhTost');
    if (!t) { t = document.createElement('div'); t.id = 'rhTost'; document.body.appendChild(t); }
    t.textContent = m; t.hidden = false; clearTimeout(tz); tz = setTimeout(() => { t.hidden = true; }, ms);
  }

  /* ---- ipucu kartı: sırada bekler, sahne ya da perde boşalınca gösterilir ---- */
  const kuyruk = [];
  function ipucu(k) {
    const d = durum();
    if (!IPUCU[k] || d.kapali || d.gor[k] || kuyruk.includes(k)) return;
    kuyruk.push(k);
  }
  setInterval(() => {
    if (!kuyruk.length || !oyunda || mesgul || perdeAcik()) return;
    const k = kuyruk.shift(), d = durum();
    if (d.kapali || d.gor[k]) return;
    ac(`<h2>${esc(IPUCU[k][0])}</h2><p>${esc(IPUCU[k][1])}</p><div class="rh-yan">${btn('tamam', 'Anladım')}${btn('kapat', 'Rehberi kapat')}</div>`, true);
    bagla({
      tamam: () => { const x = durum(); x.gor[k] = 1; kaydet(x); kapat(); },
      kapat: () => { const x = durum(); x.gor[k] = 1; x.kapali = true; kaydet(x); kuyruk.length = 0; kapat(); },
    });
    K.querySelector('[data-a=tamam]').focus({ preventScroll: true });   // Enter ve Boşluk düğmenin kendisinden
  }, 400);
  // Tab açık pencerenin düğmelerinde döner; arkadaki düğmelere geçmez
  addEventListener('keydown', e => {
    if (e.key !== 'Tab' || P.hidden) return;
    const d = [...K.querySelectorAll('button:not([disabled]),a[href]')]; if (!d.length) return;
    e.preventDefault(); const i = d.indexOf(document.activeElement);
    d[i < 0 ? (e.shiftKey ? d.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + d.length) % d.length].focus();
  });
  // Kart açıkken E de "Anladım"dır; basılı tutulan tuş kartı okunmadan kapatmaz
  addEventListener('keydown', e => {
    const b = !P.hidden && K.querySelector('[data-a=tamam]'); if (!b || e._oyunKolu) return;
    if (e.repeat && /^(KeyE|Enter|NumpadEnter|Space)$/.test(e.code)) e.preventDefault();
    else if (e.code === 'KeyE') { e.preventDefault(); e.stopImmediatePropagation(); b.click(); }
  }, true);

  /* ---- Nasıl Oynanır ---- */
  function nasil(geri) {
    const d = durum();
    const liste = SIRA.map(k => `<div class="rh-sat${d.gor[k] ? '' : ' yeni'}"><b>${esc(IPUCU[k][0])}</b><span>${esc(IPUCU[k][1])}</span></div>`).join('');
    ac(`<h2>Nasıl Oynanır</h2>
      <p>Nermin rıhtımdaki eski kırmızı yalıya girdi ve çıkmadı. Cemil olarak üç gece boyunca yalıyı dolaş, eşyaları topla, doğru eşyayı doğru yerde kullan ve sırrı çöz.</p>
      <p class="kucuk">Çerçevesi parlayanlar henüz karşılaşmadığın ipuçları.</p>${liste}
      <div class="secim">${btn('bastan', 'Rehberi baştan göster')}${btn('geri', 'Kapat')}</div>
      <p class="kucuk">Lisanslar ve kaynaklar: çizimler, müzik, sesler ve hikâye Mr. Anduv! (sesler oyunun içinde üretilir). Yazı tipleri Pixelify Sans ve VT323 (SIL Open Font License). Capacitor (MIT Lisansı, Ionic).</p>
      <div class="imza" style="text-align:center">Bir Mr. Anduv! yapımıdır.</div>`);
    kapanis = geri || null;
    bagla({ bastan: () => { bastan(); kapanis = null; tost('Rehber açıldı: ipuçları yeniden gösterilecek.'); nasil(geri); }, geri: kapat });
  }

  /* ---- Ayarlar ---- */
  function ayarlar(geri) {
    ac(`<h2>Ayarlar</h2><div class="secim">
      ${btn('ses', SES.acikMi() ? 'Ses: açık' : 'Ses: kapalı')}
      ${window.SesAyar ? btn('muzik', SesAyar.muzik() ? 'Müzik: açık' : 'Müzik: kapalı') + btn('efekt', SesAyar.efekt() ? 'Ses efektleri: açık' : 'Ses efektleri: kapalı') : ''}
      ${window.GrafikAyar ? btn('grafik', GrafikAyar.etiket()) : ''}
      ${btn('dil', 'Dil · Language: ' + (window.DIL ? DIL.ad() : 'Türkçe'))}
      ${btn('nasil', 'Nasıl Oynanır')}
      ${mobil() ? btn('puan', '★ Puan ver') : ''}
      ${btn('oner', 'Arkadaşına öner')}
      <div class="rh-etk">Görüş ve öneri</div>
      ${btn('yaz', 'Bize yaz')}
      <div class="rh-etk">Veriler</div>
      ${btn('sil', 'Verilerimi sil', 'rh-tehlike')}
      ${btn('geri', 'Kapat')}</div>
      <p class="kucuk" style="text-align:center">Kırmızı Yalı ${esc(SURUM)} · ${esc(platform())} · reklam yok, veri toplanmaz</p>
      <div class="imza" style="text-align:center">Bir Mr. Anduv! yapımıdır.</div>`);
    kapanis = geri || null;
    // Ortak satırlar (Tam Sürüm, Diğer oyunlarımız, Bildirimler) az sonra eklenir: seçili düğme ekranda kalır, kopyalanan satıra geçen seçim çerçevesi silinir
    const liste = K.querySelector('.secim'), goz = new ResizeObserver(() => {
      if (!liste.isConnected) { goz.disconnect(); return; }
      const o = document.activeElement; if (!liste.contains(o)) return;
      liste.querySelectorAll('.kol-odak').forEach(x => x !== o && x.classList.remove('kol-odak'));
      const r = o.getBoundingClientRect(); if (document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) !== o) o.scrollIntoView({ block: 'center' });   // ekran dışında ya da yapışkan Kapat'ın altında
    });
    goz.observe(liste);
    bagla({
      ses: b => { SES.ac(!SES.acikMi()); b.textContent = SES.acikMi() ? 'Ses: açık' : 'Ses: kapalı'; },
      // Müzik / Ses efektleri ayrı ayrı (G150): Spotify dinleyen müziği kapatır
      muzik: b => { SesAyar.ayarla('muzik', !SesAyar.muzik()); b.textContent = SesAyar.muzik() ? 'Müzik: açık' : 'Müzik: kapalı'; },
      efekt: b => { SesAyar.ayarla('efekt', !SesAyar.efekt()); b.textContent = SesAyar.efekt() ? 'Ses efektleri: açık' : 'Ses efektleri: kapalı'; },
      grafik: b => { b.textContent = GrafikAyar.dongu(); },   // G152: Otomatik / Düşük / Orta / Yüksek
      dil: () => { if (window.DIL) DIL.degistir(); },
      nasil: () => { kapanis = null; nasil(() => ayarlar(geri)); },
      puan: () => puanVer(),
      oner: () => paylas(),
      yaz: () => bizeYaz(),
      sil: () => { kapanis = null; silOnay(() => ayarlar(geri)); },
      geri: kapat,
    });
  }
  function silOnay(geri) {
    ac(`<h2>Verilerimi sil</h2><p>Bu cihazdaki bütün Kırmızı Yalı verileri silinir: kaldığın yer, açılan geceler, puanlar, defterdeki mektuplar, ses ayarı ve rehber. Bu işlem geri alınamaz.</p>
      <p class="kucuk">Bu veriler bu cihazda, iPhone ve iPad'de ayrıca senin iCloud hesabında durur; ikisinden de silinir.</p>
      <p class="kucuk">Tam Sürüm satın alımın ve dil seçimin kalır.</p>
      <div class="rh-yan">${btn('evet', 'Evet, sil', 'rh-tehlike')}${btn('hayir', 'Vazgeç')}</div>`);
    kapanis = null; K.querySelector('[data-a=hayir]').focus({ preventScroll: true });
    let son = Date.now();   // art arda dokunuş silemez: "Evet, sil" ancak son dokunuştan 0,6 sn sonra işler
    bagla({ evet: () => { const ara = Date.now() - son; son = Date.now(); if (ara < 600) return; verileriSil(); kapat(); tost('Verilerin silindi.'); setTimeout(() => location.reload(), 900); }, hayir: () => { kapanis = geri; kapat(); const b = K.querySelector('[data-a=sil]'); b && b.focus(); } });   // seçim, soruyu açan düğmeye döner
  }

  /* ---- "Yeni oyun", başka bir gece ya da "Kayıt yükle", "Devam et"teki geceyi siler: önce sorulur. Seçim Vazgeç'tedir, sonra soruyu açan düğmeye döner ---- */
  function uzerineYaz(dugme, olay, basla, g, yukle) {   // g: oyun içindeki gece; yukle: elle kaydedilmiş oyun açılıyor
    const k = surenGece(g); if (!k) return basla();
    const kayit = meta().kayit, bulut = window.ESITLE && ESITLE.durum !== 'yok';
    ac(`<h2>Kaldığın gece silinecek</h2><p>${esc(GECE[k.gece].ad)} · ${esc(ODA[k.oda] ? ODA[k.oda].ad : '')} · ${+k.puan || 0} puan</p>
      <p>${yukle ? 'Başka bir kayıt açarsan' : 'Yeni bir geceye başlarsan'} “Devam et” ile buraya dönemezsin. Bu işlem geri alınamaz.</p>
      ${bulut ? '<p class="kucuk">Aynı iCloud hesabındaki öbür cihazlarında da silinir.</p>' : ''}
      <p class="kucuk">Kayıt yuvaların, gece puanların ve defterindeki mektuplar kalır.</p>
      <div class="rh-yan">${btn('evet', yukle ? 'Evet, sil ve kaydı aç' : 'Evet, sil ve başla', 'rh-tehlike')}${btn('hayir', 'Vazgeç')}</div>`);
    onayla(olay, () => { if (meta().kayit !== kayit) uzerineYaz(dugme, null, basla, g, yukle); else basla(); }, () => dugme.focus());   // bu arada iCloud'dan başka kayıt geldiyse onun için yeniden sorulur
  }
  /* ---- Ana menüye dönerken bu odada yapılanlar kaydedilemiyor: neden, ne gider, sorulur ---- */
  function cikisSor(neden, cik, kal) {
    ac(`<h2>Bu odada yaptıkların kaydedilmedi</h2>
      <p>${neden === 'yer' ? 'Cihazda yer kalmadı. Biraz yer açıp Menü\'den Kaydet\'e basarsan kaybolmaz.' : 'Şu an kaydedilemiyor. Önce bu anı atlat, sonra dönersen kaybolmaz.'}</p>
      <p>Şimdi ana menüye dönersen “Devam et” seni son kaydedilen ana götürür.</p>
      <div class="rh-yan">${btn('evet', 'Yine de dön', 'rh-tehlike')}${btn('hayir', 'Vazgeç')}</div>`);
    onayla(null, cik, kal);
  }
  // Evet / Vazgeç: seçim Vazgeç'te başlar, art arda basış onaylamaz
  function onayla(olay, evet, vazgec) {
    kapanis = null; const e = K.querySelector('[data-a=evet]'), h = K.querySelector('[data-a=hayir]'), r = e.getBoundingClientRect(), p = 24;
    // aynı yere ikinci dokunuş "Evet"e denk gelmesin: oradaysa iki düğme yer değiştirir
    if (olay && olay.clientX > r.left - p && olay.clientX < r.right + p && olay.clientY > r.top - p && olay.clientY < r.bottom + p) e.before(h);
    h.focus({ preventScroll: true }); let son = Date.now();
    bagla({ evet: () => { const ara = Date.now() - son; son = Date.now(); if (ara < 600) return; kapat(); evet(); }, hayir: () => { kapat(); vazgec(); } });
  }

  /* ---- paylaş: telefonun paylaşım menüsü, yoksa tarayıcınınki, yoksa panoya kopyala ---- */
  async function paylas(metin) {
    metin = metin || 'Kırmızı Yalı: Boğaz\'da eski bir yalı, üç gece ve bir sır. Dokun, keşfet, bulmacaları çöz!';
    if (window.DIL) metin = DIL.t(metin);
    const url = magaza();
    try {
      if (mobil()) { await yerel('Share', 'share', { title: 'Kırmızı Yalı', text: metin, url, dialogTitle: 'Arkadaşına öner' }); return; }
      if (navigator.share) { await navigator.share({ title: 'Kırmızı Yalı', text: metin, url }); return; }
    } catch (e) { if (/cancel|abort/i.test((e && (e.message || e.name)) || '')) return; }
    try { await navigator.clipboard.writeText(metin + ' ' + url); tost('Bağlantı kopyalandı, istediğin yere yapıştır.'); } catch (e) { tost(url); }
  }

  /* ---- bize yaz ---- */
  function ilerleme() {
    const m = meta(), p = m.puan || {};
    return `açık gece ${m.acik || 1}/3${m.bitti ? ' (bitti)' : ''}, puan ${[1, 2, 3].map(n => p[n] || 0).join('/')}, mektup ${(m.defter || []).length}`;
  }
  function bizeYaz() {
    const konu = `Kırmızı Yalı – Görüş ve öneri (${SURUM}, ${platform()})`;
    const govde = `Merhaba, oyunla ilgili görüşüm:\n\n\n— Kırmızı Yalı ${SURUM} · ${platform()} · ${ilerleme()}`;
    location.href = 'mailto:emreanduvart@gmail.com?subject=' + encodeURIComponent(konu) + '&body=' + encodeURIComponent(govde);
  }

  /* ---- puan: yalnız telefonda; 1. ve 3. gecenin sonunda, en çok iki kez; ölümde asla ---- */
  const puanD = () => oku(PUANK, { n: 0, tamam: false, son: '' });
  function puanSor(an, sonra) {
    const pd = puanD();
    if (!mobil() || pd.tamam || pd.n >= 2 || pd.son === an) { sonra && sonra(); return false; }
    pd.son = an; pd.n++; yaz(PUANK, pd);
    ac(`<h2>Yalı hoşuna gitti mi?</h2><p style="text-align:center">Kırmızı Yalı'yı beğendiysen mağazada birkaç yıldız, başka meraklılara yol gösterir.</p>
      <div class="secim">${btn('puan', '★ Puan ver')}${btn('oner', 'Önerim var')}${btn('sonra', 'Sonra')}</div>`);
    kapanis = sonra || null;
    bagla({ puan: () => { kapat(); puanVer(); }, oner: () => { kapat(); bizeYaz(); }, sonra: kapat });
    return true;
  }
  async function puanVer() {
    const pd = puanD(); pd.tamam = true; yaz(PUANK, pd);
    try { if (mobil()) { await yerel('InAppReview', 'requestReview'); return; } } catch (e) {}
    try { window.open(magaza(), '_blank'); } catch (e) { location.href = magaza(); }
  }

  /* ---- verilerimi sil: yalnız bu oyunun anahtarları; satın alma hakkı (kirmizi-yali-tam) kalır. __silindi: sayfa yenilenene kadar oyun eski kaydı geri yazamaz ---- */
  /* Tam Sürüm yalnız iCloud kopyasındaysa (başka cihazda alındı): "hangi kayıt" sorusuna ne cevap verilirse verilsin, uygulama yeniden
     açılmadan da burada açılır, verileri silmek onu düşürmez. Eşitlemenin sakladığı yedeklere de bakılır. */
  const TAMK = 'kirmizi-yali-tam';
  function tamKoru() {
    const coz = v => { try { return JSON.parse(v) || {}; } catch (e) { return {}; } };
    const al = v => { const h = coz(v); if (!h.tam || !window.TamSurum || coz(localStorage.getItem(TAMK)).tam) return; TamSurum.tamAc(h.neden); if (TamSurum.acikMi()) TamSurum.kapat(true); };
    ['·eski', '·eski2', '·eski3', '·eski0'].forEach(x => al(localStorage.getItem(TAMK + x)));
    const P = window.ESITLE && ESITLE.durum !== 'yok' && Capacitor.Plugins && Capacitor.Plugins.Esitle;
    if (P && !coz(localStorage.getItem(TAMK)).tam) P.oku({ anahtarlar: [TAMK] }).then(c => al(coz(((c && c.degerler) || {})[TAMK]).v)).catch(() => {});
  }
  window.addEventListener('mranduv-esitle-soru', tamKoru);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tamKoru(); });
  setTimeout(tamKoru, 3000);
  function verileriSil() {
    tamKoru(); window.__silindi = true;
    // "anahtar·t / ·h" iCloud silme işaretidir, kalır: silinirse kaybolan bir bulut yazımından sonra eski kayıt geri gelir
    try { Object.keys(localStorage).forEach(k => { if ((k.startsWith('kirmizi-yali') && k !== 'kirmizi-yali-tam' && !/·[th]$/.test(k)) || k === 'ky-ses') localStorage.removeItem(k); }); } catch (e) {}
    try { ['mranduv_ses_ayar', 'mranduv_grafik', 'mranduv_grafik_oto', 'mranduv_yazi', 'mrAnduvTitresim', 'mrAnduvHis', 'mrAnduvFM'].forEach(k => localStorage.removeItem(k)); } catch (e) {}   // ses, grafik, titreşim: varsayılana döner
    try { sessionStorage.clear(); } catch (e) {}
  }

  // Ana menüdeki düğmeler
  const bas = id => document.getElementById(id);
  bas('nasilBtn').onclick = () => nasil();
  bas('ayarBtn').onclick = () => ayarlar();
  bas('onerBtn').onclick = () => paylas();

  return { SURUM, ipucu, nasil, ayarlar, paylas, bizeYaz, puanSor, puanVer, verileriSil, uzerineYaz, cikisSor, tost, durum, bastan, ilerleme, platform, IPUCU };
})();
window.REHBER = REHBER;
