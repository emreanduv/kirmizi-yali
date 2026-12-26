#!/usr/bin/env python3
"""Okunurluk denetimi (G154): görünen her yazı, gerçekte üstünde durduğu zemine göre ölçülür. Normal yazı en az 4,5:1, büyük/kalın en az 3:1.
Kırmızı Yalı'nın tek görünümü var (aydınlık/koyu ayrımı yok). Türkçe ve İngilizce; 390x844, 844x390, 1280x800. Dil sorusu, ana menü, bütün rehber kartları,
üç gecenin bütün odaları (sahne üstündeki ad etiketi, metin kutusu, cep ipucu), konuşma, bilmece, sandıkçık şifresi, mektuplar, defter, kaydet/yükle, mola, ölüm,
gece sonları, Yalının Sandıkları, çıkış soruları, Ayarlar, Nasıl Oynanır (lisanslar), veri silme, Oyunlarımız, Tam Sürüm (mağaza ve web), bildirim ve puan soruları.
Nasıl ölçer (gövde Denge araclar/testler/kontrast.py ile ortak):
- Gradyanda renk durakları tek tek denenir, yarı saydam katmanlar ve opacity üst üste bindirilir; en kötüsü sayılır.
- Sahne (tuval) üstündeki etikette yazının bastığı gerçek piksellerin altı okunur; ayrıca sahne bembeyazken de okunmalıdır (ışık, şimşek, şafak). Oyun tuvale yazı çizmez.
- Her ekran ve pencere kendi seçicisi ve başlığıyla görünür olmalı, yalnız onun yazıları sayılır; açılmazsa çıkış 1. Kapalı (kilitli) düğmenin yazısı da ölçülür: oyuncuya neyin kilitli olduğunu o söyler.
Kullanım: python3 araclar/testler/kontrast.py [www klasörü]   (KARE=klasör ekran görüntüsü bırakır, BOY=390x844 ve DIL=tr tek düzen ölçer)"""
import base64, collections, os, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
WWW = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "www")
BOYLAR = [tuple(map(int, b.split("x"))) for b in os.environ.get("BOY", "390x844 844x390 1280x800").split()]
DILLER = os.environ.get("DIL", "tr en").split()
ADRES = ""
JS = r"""(kok) => {
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); };
  const oranla = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const renkler = (s) => [...s.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => { const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; });
  const kar = (u, a) => [0, 1, 2].map((i) => u[i]*u[3] + a[i]*(1-u[3]));
  const karis = (u, a, o) => [0, 1, 2].map((i) => u[i]*o + a[i]*(1-o));
  const tekil = (l) => l.filter((v, i) => l.findIndex((o) => o.join() === v.join()) === i).slice(0, 48);
  const bol = (s) => { const r = []; let d = 0, b = 0; for (let i = 0; i < s.length; i++) { if (s[i] === "(") d++; else if (s[i] === ")") d--; else if (s[i] === "," && !d) { r.push(s.slice(b, i)); b = i + 1; } } r.push(s.slice(b)); return r.map((x) => x.trim()); };
  const onb = new Map();
  function bilgi(e) {   // öğenin kendi zemin katmanları (alttan üste), saydamlığı, resimli mi
    if (onb.has(e)) return onb.get(e);
    const cs = getComputedStyle(e), kat = [], c = renkler(cs.backgroundColor)[0]; let resim = false;
    if (c && c[3] > 0) kat.push([c]);
    for (const x of bol(cs.backgroundImage).reverse()) {
      if (/gradient/.test(x)) kat.push(renkler(x));
      else if (/^url\(/.test(x) && !/^url\("data:image\/svg/.test(x)) resim = true;   // gömülü SVG yalnız ince süs örgüsü
    }
    const b = { e, kat, kirpar: /^(HTML|BODY)$/.test(e.tagName) || cs.overflowX !== "visible" || cs.overflowY !== "visible", op: +cs.opacity, sabit: cs.position === "fixed", resim, dolu: kat.some((k) => k.every((r) => r[3] >= .99)) };
    onb.set(e, b); return b;
  }
  const gorunur = (e) => { for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === "none" || +s.opacity === 0) return false; } return getComputedStyle(e).visibility !== "hidden"; };
  // Üst öğenin zemini, yazı onun kutusundan taşıyorsa (çubuğun altındaki etiket) yazının altında değildir; kaydırılan/kırpan kutudan yazı taşamaz
  const altinda = (b, r) => { const q = b.e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; return b.kirpar || (x >= q.left - 1 && x <= q.right + 1 && y >= q.top - 1 && y <= q.bottom + 1) ? b : { ...b, kat: [], dolu: false, resim: false }; };
  // Ekranı kaplayan pencere perdesi açıkken yalnız pencerenin içi görünür; arkadaki ekran kendi adımında ölçülür
  const perde = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width >= innerWidth * .95 && r.height >= innerHeight * .95 && getComputedStyle(e).position === "fixed" && bilgi(e).kat.length && gorunur(e); }).pop();
  function ciftler(zincir, y) {   // [yazı, zemin] renk çiftleri: her katmanın her rengi, üst üste
    const n = zincir.length, m = zincir.findIndex((b) => b.op < 1); let s = 0, taban = [[255, 255, 255]];
    for (let i = 0; i < n && (m < 0 || i < m); i++) if (zincir[i].dolu) s = i;
    zincir.forEach((b, i) => { if (b.sabit && i > s && (m < 0 || i <= m)) { s = i; taban = [[255, 255, 255], [0, 0, 0]]; } });   // sabit katman her şeyin üstüne gelebilir
    const git = (i, p) => {
      let z = [p]; for (const k of zincir[i].kat) z = tekil(z.flatMap((a) => k.map((u) => kar(u, a))));
      let c = i === n - 1 ? z.map((b) => [kar(y, b), b]) : z.flatMap((b) => git(i + 1, b));
      if (zincir[i].op < 1) c = c.map(([t, b]) => [karis(t, p, zincir[i].op), karis(b, p, zincir[i].op)]);
      return c;
    };
    return taban.flatMap((p) => git(s, p));
  }
  const cizimler = [...document.querySelectorAll("img, canvas, video, svg")].filter((e) => !e.parentElement.closest("svg") && gorunur(e)).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width > 40 && r.height > 40);
  function cizimUstu(el, r) {   // yazının altında (kardeş) fotoğraf/tuval/çizim var ve arada dolu zemin yok mu
    if (el.closest("svg")) return true;
    for (const [c, q] of cizimler) {
      if (el.contains(c)) continue;
      const en = Math.min(r.right, q.right) - Math.max(r.left, q.left), boy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
      if (en <= 0 || boy <= 0 || en * boy < r.width * r.height * .25) continue;
      let dolu = false; for (let e = el; e && !e.contains(c); e = e.parentElement) if (altinda(bilgi(e), r).dolu) { dolu = true; break; }
      if (!dolu) return true;
    }
    return false;
  }
  const sorun = [], piksel = [], gorulen = new Set(); let olculen = 0;
  document.querySelectorAll("[data-okz]").forEach((e) => e.removeAttribute("data-okz"));
  function olc(el, t, cs, ek = "") {
    const yazi = t.replace(/\p{Emoji_Presentation}|\p{Emoji}\uFE0F|[\s\u200d]/gu, ""); if (!yazi) return;   // renkli emoji yazı rengini kullanmaz
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.right + scrollX <= 0 || !gorunur(el) || (perde && !perde.contains(el)) || (kok && !el.closest(kok))) return;
    const svg = el.closest("svg"), boya = svg ? cs.fill : cs.color, y = renkler(boya)[0];
    const px = parseFloat(cs.fontSize) * (svg && el.getScreenCTM ? el.getScreenCTM().a : 1), esik = px >= 24 || (+cs.fontWeight >= 700 && px >= 18.66) ? 3 : 4.5;
    const k = { yazi: (ek + t).slice(0, 60), esik, renk: boya, sinif: el.tagName.toLowerCase() + "." + (el.getAttribute("class") || "").slice(0, 40) };
    if (!y) { sorun.push({ ...k, oran: 0, zemin: "yazı rengi çözülemedi" }); return; }
    if (y[3] === 0) return;
    olculen++;
    const zincir = []; for (let e = el; e; e = e.parentElement) zincir.unshift(altinda(bilgi(e), r));
    if (cizimUstu(el, r) || zincir.some((b, i) => b.resim && !zincir.slice(i + 1).some((x) => x.dolu))) {
      const op = zincir.reduce((o, b) => o * b.op, 1); el.setAttribute("data-okz", piksel.length); piksel.push({ ...k, y: [y[0], y[1], y[2], y[3] * op] }); return;
    }
    let kotu = null; for (const [a, b] of ciftler(zincir, y)) { const o = oranla(a, b); if (!kotu || o < kotu[0]) kotu = [o, b]; }
    if (kotu[0] < esik) sorun.push({ ...k, oran: +kotu[0].toFixed(2), zemin: `rgb(${kotu[1].map(Math.round)})` });
  }
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(), el = n.parentElement;
    if (!t || !el || gorulen.has(el) || /^(SCRIPT|STYLE|OPTION|TITLE|TEXTAREA)$/i.test(el.tagName)) continue;
    gorulen.add(el); olc(el, t, getComputedStyle(el));
  }
  for (const el of document.querySelectorAll("input, textarea, select")) {
    if (/^(checkbox|radio|range|color|file|hidden|button)$/.test(el.type)) continue;
    const v = el.tagName === "SELECT" ? el.selectedOptions[0]?.textContent.trim() : el.value;
    if (v) olc(el, v, getComputedStyle(el), "[değer] ");
    if (el.placeholder) { const ps = getComputedStyle(el, "::placeholder"); olc(el, el.placeholder, { color: ps.color, fontSize: ps.fontSize, fontWeight: ps.fontWeight }, "[ipucu] "); }
  }
  for (const el of document.querySelectorAll("body *")) for (const p of ["::before", "::after"]) {
    const cs = getComputedStyle(el, p), m = /^"(.*[\p{L}\p{N}].*)"$/u.exec(cs.content); if (m) olc(el, m[1], cs, `[${p}] `);
  }
  return { olculen, sorun, piksel };
}"""
# yazı bir kez parlak mor (hangi piksellere bastığı), bir kez saydam (altında ne var) çekilir
GIZLE = "[data-okz], [data-okz] * { color: var(--okz) !important; fill: var(--okz) !important; text-shadow: none !important; transition: none !important } :root { --okz: #f0f }"
PIKSEL = r"""async ([cekim, kutular, liste]) => {
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); };
  const oku = async (k) => { const im = new Image(); im.src = "data:image/png;base64," + k; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); return x; };
  const sonuc = [], ac = []; for (const c of cekim) ac.push(await Promise.all(c.map(oku)));
  for (let i = 0; i < liste.length; i++) {
    if (!kutular[i]) { sonuc.push(null); continue; }
    const [n, ...q] = kutular[i], [m, d] = ac[n].map((x) => x.getImageData(...q).data), y = liste[i].y, o = [], mor = (p, j) => Math.abs(p[j] - 255) + p[j+1] + Math.abs(p[j+2] - 255);
    for (let j = 0; j < d.length; j += 4) { if (mor(d, j) - mor(m, j) < 120) continue; const b = [d[j], d[j+1], d[j+2]], a = lum([0,1,2].map((k) => y[k]*y[3] + b[k]*(1-y[3]))), z = lum(b); o.push([(Math.max(a, z) + .05) / (Math.min(a, z) + .05), b]); }
    o.sort((p, q) => p[0] - q[0]); sonuc.push(o[Math.floor(o.length * .1)]);
  }
  return sonuc;
}"""


class Olcum:
    def __init__(self, dil, boy):
        self.dil, self.boy, self.sorun, self.olculemeyen, self.say = dil, boy, [], [], collections.Counter()
        self.ad = f"{dil} {boy[0]}x{boy[1]}"

    def hata(self, ekran, yazi, zemin=""):
        self.sorun.append((ekran, dict(yazi=yazi, oran=0, esik=1, renk="", zemin=zemin, sinif="")))

    def olc(self, pg, ekran, en_az, sart, kok=None, baslik=None):
        """sart: görünür olması gereken seçici (ekran/pencere gerçekten açıldı mı). baslik: sart öğesinde yazması gereken metin (Türkçesi ya da (tr, en)).
        kok: yalnız bu öğenin içi sayılır. en_az: en az kaç yazı."""
        pg.wait_for_timeout(120)
        if baslik: baslik = pg.evaluate("t => DIL.t(t)", baslik) if isinstance(baslik, str) else baslik[self.dil == "en"]
        yer = pg.locator(sart).first
        if not yer.is_visible() or (baslik and baslik not in yer.text_content()):
            return self.hata(ekran, "EKRAN AÇILMADI", f"{sart} {baslik or ''}")
        pg.evaluate("window.__kare = window.__kare || kare; kare = () => {}")   # iki çekim arasında sahne kıpırdamasın
        pg.wait_for_timeout(60)
        if os.environ.get("KARE"):
            pg.screenshot(path=os.path.join(os.environ["KARE"], "".join(c if c.isalnum() else "-" for c in f"{self.ad} {ekran}") + ".png"))
        try: self._olc(pg, ekran, en_az, kok)
        finally: pg.evaluate("kare = window.__kare; requestAnimationFrame(kare)")

    def _olc(self, pg, ekran, en_az, kok):
        f = pg.main_frame
        s = f.evaluate(JS, kok); sorun = s["sorun"]
        if s["piksel"]:
            stil = f.add_style_tag(content=GIZLE); renk = lambda c: f.evaluate("c => document.documentElement.style.setProperty('--okz', c)", c)
            kalan = list(range(len(s["piksel"])))
            for zorla in (False, True):   # önce aynı kaydırma konumundakiler tek çekimi paylaşır; görünmeyen ya da tutmayan (yapışkan başlığın gölgesinde kalmış olabilir) tek tek ortaya kaydırılıp yeniden ölçülür
                cekim, kutular = [], []
                for i in kalan:
                    try:
                        e = f.query_selector(f'[data-okz="{i}"]'); k = e.bounding_box()
                        if zorla or not cekim or k["x"] < 0 or k["y"] < 0 or k["x"] + k["width"] > self.boy[0] or k["y"] + k["height"] > self.boy[1]:
                            e.evaluate("e => e.scrollIntoView({ block: 'center', inline: 'center' })"); k = e.bounding_box(); cift = []
                            for c in ("#f0f", "transparent"): renk(c); cift.append(base64.b64encode(pg.screenshot()).decode())
                            cekim.append(cift)
                        x, y = max(0, int(k["x"])), max(0, int(k["y"])); en, by = min(self.boy[0], int(k["x"] + k["width"]) + 1) - x, min(self.boy[1], int(k["y"] + k["height"]) + 1) - y
                        kutular.append([len(cekim) - 1, x, y, en, by] if en >= 1 and by >= 1 else None)
                    except Exception: kutular.append(None)   # ölçülürken yeniden çizilen öğe
                sonuc = pg.evaluate(PIKSEL, [cekim, kutular, [s["piksel"][i] for i in kalan]])
                for i, r in zip(kalan, sonuc):
                    k = s["piksel"][i]
                    if zorla and r and r[0] < k["esik"]: sorun.append({**k, "oran": round(r[0], 2), "zemin": f"görsel rgb({','.join(map(str, r[1]))})"})
                kalan = [i for i, r in zip(kalan, sonuc) if not r or (not zorla and r[0] < s["piksel"][i]["esik"])]
                if not kalan: break
            for i in kalan: self.olculemeyen.append((ekran, s["piksel"][i]["yazi"]))
            stil.evaluate("e => { e.remove(); document.documentElement.style.removeProperty('--okz') }")
        self.say[ekran] += s["olculen"]
        if s["olculen"] < en_az: sorun.append(dict(yazi="EKRAN ÖLÇÜLEMEDİ", oran=0, esik=en_az, renk="", zemin=f"{s['olculen']} yazı", sinif=""))
        for x in sorun: self.sorun.append((ekran, x))


# Mağaza sürümünün kabuğu yerine geçen taklit: satın alma, bildirim, puan ve paylaşım (hiçbir şey dışarı gitmez)
KABUK = """window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', nativePromise: async () => ({}), Plugins: {
  NativePurchases: { getProducts: async () => ({ products: [{ priceString: '1,99 $' }] }), restorePurchases: async () => {}, getPurchases: async () => ({ purchases: [] }), purchaseProduct: async () => ({}) },
  LocalNotifications: { addListener() {}, cancel: async () => {}, schedule: async () => {}, checkPermissions: async () => ({ display: 'denied' }), requestPermissions: async () => ({ display: 'denied' }) } } };"""
ODALAR = [("rihtim", 1), ("sofa", 1), ("mutfak", 1), ("kayikhane", 1), ("harem", 1), ("sofa", 2), ("bahce", 2), ("limonluk", 2), ("hamam", 2), ("kuyu", 2), ("hazire", 2),
          ("sofa", 3), ("harem", 3), ("pasa", 3), ("kutuphane", 3), ("cati", 3), ("sarnic", 3), ("rihtim", 3)]
YAZ = "() => { yaziGoster = yaziHedef.length; $('msg').innerHTML = yaziHedef; }"   # daktilo gibi akan yazıyı bitir (dokununca da böyle olur)


def sayfa(o, b, kabuk=False):
    ctx = b.new_context(viewport={"width": o.boy[0], "height": o.boy[1]}, locale="tr-TR" if o.dil == "tr" else "en-GB", timezone_id="Europe/Istanbul")
    ctx.set_default_timeout(90000)
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith((ADRES, "data:", "blob:")) else r.abort())
    if kabuk: ctx.add_init_script(KABUK)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: o.hata("sayfa hatası", str(e)[:200]))
    pg.goto(ADRES + "/index.html"); pg.wait_for_selector("#dilSoru"); pg.wait_for_function("window.__ky && window.TamSurum")
    pg.add_style_tag(content="*, *::before, *::after { transition: none !important; animation: none !important }")
    if not kabuk: o.olc(pg, "dil sorusu", 4, "#dilSoru", "#dilSoru")
    pg.click(f"#dilSoru [data-k={o.dil}]"); pg.wait_for_timeout(300)
    js = lambda s: (pg.evaluate("() => { " + s + " }"), pg.wait_for_timeout(150))
    # Yazısıyla düğmeye basar (Türkçesi ya da (tr, en)); düğme yoksa sıradaki ölçüm "ekran açılmadı" der
    def bas(kok, yazi):
        y = pg.evaluate("t => DIL.t(t)", yazi) if isinstance(yazi, str) else yazi[o.dil == "en"]
        if not pg.evaluate("([k, y]) => { const b = [...document.querySelectorAll(k + ' button')].find((x) => !x.disabled && x.getClientRects().length && x.textContent.trim().startsWith(y)); if (b) b.click(); return !!b; }", [kok, y]):
            o.hata("düğme", "DÜĞME YOK", f"{kok} {y}")
        pg.wait_for_timeout(200)
    return ctx, pg, js, bas


def ana(o, b):
    ctx, pg, js, bas = sayfa(o, b); m = lambda *a, **k: o.olc(pg, *a, **k)
    dlg = lambda ad, n, baslik: m("pencere: " + ad, n, "#dlgBaslik", "#dlg .kutu", baslik)
    m("ana menü, yeni oyuncu", 8, "#baslikSecim", "#baslik .kutu")
    bas("#baslikSecim", "Yeni oyun"); m("gece başlangıç kartı", 3, "#kartBaslik", "#kart .kutu", "Birinci Gece"); bas("#kartSecim", "Başla")
    js("REHBER.bastan()")
    for k in pg.evaluate("Object.keys(REHBER.IPUCU)"):
        js(f"REHBER.ipucu('{k}')"); pg.wait_for_function("!$('rehberP').hidden")
        m(f"rehber kartı {k}", 4, "#rehberP h2", "#rehberP .kutu", pg.evaluate("k => REHBER.IPUCU[k][0]", k)); js("$('rehberP').querySelector('[data-a=tamam]').click()")
    js("REHBER.durum().kapali || localStorage.setItem('kirmizi-yali-rehber', JSON.stringify({ gor: {}, kapali: true }))")
    # Sahne: her oda; en uzun adlı nokta (eşyasız ve elde eşyayla), klavyede yakındaki şeyin [E] işareti; gir() metni kutuda
    for oda, n in ODALAR:
        js(f"zamanlariTemizle(); G = yeniDurum({n}); G.cep = ['anahtar', 'sandikcik', 'lambaY']; oyunda = true; puanCiz(); git('{oda}', ODA['{oda}'].alan[0] + 40, ODA['{oda}'].alan[1] + 10, true); $('geceAd').textContent = GECE[{n}].ad; soyle('<b>' + ESYA.anahtar.ad + '</b> elinde. Neyle kullanacaksın?')")
        for ek in ("", ", elde eşya", ", şafak"):
            if ek == ", şafak" and (oda, n) not in (("harem", 1), ("bahce", 2), ("hazire", 2)): continue
            js(("sec = 'sandikcik'; cepCiz();" if ek == ", elde eşya" else "sec = null; cepCiz();") + ("G.safak = simdi() - 10;" if ek == ", şafak" else ""))
            pg.evaluate(YAZ); pg.wait_for_timeout(200)
            yer = pg.evaluate("""() => { const r = cv.getBoundingClientRect(), l = ODA[G.oda].hs().filter((h) => !h.gizli).sort((a, b) => b.n.length - a.n.length);
              for (const h of l) for (let x = h.r[0] + 2; x < h.r[0] + h.r[2]; x += 6) for (let y = h.r[1] + 2; y < h.r[1] + h.r[3]; y += 6) if (x > 0 && y > 0 && x < W && y < H && (noktaBul(x, y) || {}).n === h.n) {
                cv.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + x / W * r.width, clientY: r.top + y / H * r.height, bubbles: true })); return h.n; } }""")
            m(f"sahne {n}. gece {oda}{ek}", 7, "#etiket", ".app > :not(.perde)", ("→", "→") if "elde" in ek else yer)
    js("zamanlariTemizle(); G = yeniDurum(1); git('sofa', 100, 170, true); const h = ODA.sofa.hs().find((x) => !x.gizli && x.w && x.w !== 'kenar'); Object.assign(G.kahraman, { x: h.w[0], y: h.w[1], tx: h.w[0], ty: h.w[1] }); kyEtiket()")
    m("sahne, klavye işareti", 2, "#etiket b", "#etiket")
    js("Object.defineProperty(ODA.sofa, 'son', { value: (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }, configurable: true, writable: true })"); pg.wait_for_timeout(300)
    m("sahne bembeyazken etiket", 2, "#etiket b", "#etiket"); js("delete ODA.sofa.son; $('etiket').hidden = true")
    js("soyle('Tabağa saldırdı. <em>Çabuk ol!</em> <b>\"Kaç!\"</b>')"); pg.evaluate(YAZ); m("metin kutusu, vurgulu", 3, "#msg em", "#msg")
    js("sayacBasla(60, () => {})"); m("sayaçlı sahne", 6, "#sayac", ".app > :not(.perde)"); js("sayacDur()")
    # Konuşma ve bulmacalar
    js("G = yeniDurum(2); git('sofa', 100, 170, true); G.cep = ['igne']; ODA.sofa.hs().find((x) => x.n === 'Rüstem Efendi').f()"); dlg("konuşma", 6, "Rüstem Efendi")
    bas("#dlgSecim", "Nur hanım kimdi?"); dlg("konuşma, cevap", 3, "Rüstem Efendi"); js("$('dlg').hidden = true")
    js("ESYA.sandikcik.ac()"); dlg("sandıkçık şifresi", 3, "Sedefli sandıkçık"); js("$('dlgEk').querySelector('.kilit button').click()"); dlg("sandıkçık şifresi, bir çini", 3, "Sedefli sandıkçık"); bas("#dlgSecim", "Vazgeç")
    js("G = yeniDurum(1); git('harem', 100, 170, true); bilmeceler()"); dlg("bilmece", 4, ("bilmecesi", "riddle"))
    js("const s = $('dlgMetin').textContent, b = BILMECE.find((x) => x.q === s || DIL.t(x.q) === s); $('dlgSecim').children[(b.a + 1) % b.o.length].click()")
    m("ölüm", 3, "#olum h2", "#olum .kutu", "Öldün!"); js("$('tekrar').click()")
    # Defter, mektuplar, mola, kayıt
    js("const x = meta(); x.defter = []; metaYaz(x); $('defterBtn').click()"); dlg("defter boş", 3, "Defter"); bas("#dlgSecim", "Kapat")
    for k in pg.evaluate("Object.keys(DEFTER)"):
        js(f"deftereEkle('{k}')"); m(f"mektup {k}", 3, "#kagitBaslik", "#kagitP .kagit", pg.evaluate("k => DEFTER[k].baslik", k)); js("$('kagitKapat').click()")
    js("$('defterBtn').click()"); dlg("defter dolu", 5, "Defter"); bas("#dlgSecim", "Kapat")
    js("$('menuBtn').click()"); dlg("mola", 8, "Menü"); bas("#dlgSecim", "Kaydet"); dlg("kaydet", 6, "Kaydet"); js("$('dlgEk').querySelector('button').click(); $('menuBtn').click()")
    bas("#dlgSecim", "Kayıt yükle"); dlg("kayıt yükle", 4, "Kayıt yükle"); bas("#dlgSecim", "Vazgeç")
    js("sayacBasla(60, () => {}); kaydetMenu()"); dlg("kaydedilemez", 3, "Kaydet"); js("sayacDur(); $('dlg').hidden = true")
    js("$('menuBtn').click()"); bas("#dlgSecim", "Nasıl Oynanır"); m("moladan Nasıl Oynanır ve lisanslar", 24, "#rehberP h2", "#rehberP .kutu", "Nasıl Oynanır"); js("$('rehberP').querySelector('[data-a=bastan]').click(); $('rehberP').hidden = true"); m("bilgi yazısı", 1, "#rhTost", "#rhTost")
    js("$('rehberP').querySelector('[data-a=geri]').click(); localStorage.setItem('kirmizi-yali-rehber', JSON.stringify({ gor: {}, kapali: true })); olum('Deneme')"); m("ölüm, kayıt varken", 4, "#olumYukle", "#olum .kutu"); js("$('olum').hidden = true")
    for n in (1, 2, 3):
        js(f"G = yeniDurum({n}); G.puan = 40; oyunda = true; geceBitti()"); m(f"gece sonu {n}", 5, "#kartBaslik", "#kart .kutu", "Son" if n == 3 else "Sabah oldu"); bas("#kartSecim", "Ana menü")
    m("ana menü, ilerlemiş oyuncu", 12, "#baslikSecim", "#baslik .kutu")
    # Yalının Sandıkları
    ad = ("Yalının Sandıkları", "The Yalı's Chests")
    js("const x = meta(); x.sandik = 34; x.sandikYil = '123'.repeat(11) + '2'; metaYaz(x); anaMenu()"); bas("#baslikSecim", ad); dlg("sandık listesi", 40, ad)
    js("$('dlgEk').querySelectorAll('button')[34].click()"); dlg("sandık", 4, ("35. sandık", "Chest 35")); dogru = "SANDIK.A.kod.slice()"
    js(f"const k = {dogru}, y = [k[1], k[0], k[2]]; y.forEach(sandikBas); sandikBas(y[0])"); dlg("sandık, bir deneme ve seçili çini", 5, ("35. sandık", "Chest 35")); js("$('dlg').hidden = true"); m("sandık oynanırken üst çubuk", 3, "#menuBtn", ".bar"); js("$('dlg').hidden = false")
    bas("#dlgSecim", ("❚❚ Mola", "❚❚ Pause")); dlg("sandık molası", 5, ("Mola", "Paused")); bas("#dlgSecim", ("Ana menüye dön", "Back to main menu")); dlg("çıkış sorusu", 4, ("Ana menüye dön", "Back to main menu"))
    js("sandikCiz(); while ($('dlgEk').querySelector('.sdk') && !$('dlg').hidden) { const k = SANDIK.A.kod; [k[1], k[0], k[2]].forEach(sandikBas); }"); dlg("sandık açılmadı", 4, ("Kilit açılmadı", "The lock held"))
    bas("#dlgSecim", ("Yeniden dene", "Try again")); js(f"{dogru}.forEach(sandikBas)"); m("sandık açıldı", 5, "#kartBaslik", "#kart .kutu", ("35. sandık açıldı", "Chest 35 is open"))
    bas("#kartSecim", ("36. sandık", "Chest 36")); m("Tam Sürüm, web kilidi", 5, ".tsKutu h2", ".tsKutu", ("Tam Sürüm", "Full Version")); js("TamSurum.kapat(false)")
    js("SANDIK.A = sandikAyar(1922); Object.assign(SANDIK, { gecmis: [1], secim: [] }); $('baslik').hidden = true; sandikAcildi()"); m("son sandık", 5, "#kartBaslik", "#kart .kutu", ("bütün sandıkları açıldı", "Every chest")); js("anaMenu()")
    # Ana menüden açılanlar
    js("$('ayarBtn').click()"); m("Ayarlar", 14, "#rehberP h2", "#rehberP .kutu", "Ayarlar"); js("['ses', 'muzik', 'efekt'].forEach((a) => $('rehberP').querySelector(`[data-a=${a}]`).click())"); m("Ayarlar, sesler kapalı", 14, "#rehberP h2", "#rehberP .kutu", "Ayarlar")
    js("$('rehberP').querySelector('[data-a=sil]').click()"); m("Verilerimi sil", 5, "#rehberP h2", "#rehberP .kutu", "Verilerimi sil"); js("$('rehberP').querySelector('[data-a=hayir]').click(); $('rehberP').querySelector('[data-a=geri]').click()")
    js("Vitrin.kapat(); $('onerBtn').parentElement.querySelector('.vtEk').click()"); m("Oyunlarımız", 20, ".vtKutu .vtBas b", ".vtKutu", ("Bunlara da göz atın", "You might also like")); ctx.close()


def magaza(o, b):
    ctx, pg, js, bas = sayfa(o, b, kabuk=True); m = lambda ad, *a, **k: o.olc(pg, "mağaza sürümü " + ad, *a, **k); tam = ("Tam Sürüm", "Full Version")
    pg.wait_for_selector("#baslik .tsEk"); m("ana menü", 9, "#baslik .tsEk", "#baslik .kutu"); js("$('baslik').querySelector('.tsEk').click()"); m("Tam Sürüm", 6, ".tsKutu h2", ".tsKutu", tam)
    js("document.querySelector('.tsAl').click()"); pg.wait_for_function("t => document.querySelector('.tsMsj').textContent === t", arg=pg.evaluate("TamSurum.yazi('olmadi')")); m("satın alma tamamlanmadı", 7, ".tsMsj", ".tsKutu"); js("TamSurum.kapat(false)")
    js("$('ayarBtn').click()"); pg.wait_for_selector("#rehberP .tsEk"); m("Ayarlar", 17, "#rehberP .tsEk", "#rehberP .kutu", tam); js("$('rehberP').querySelector('[data-a=geri]').click()")
    js("BildirimOrtak.sor()"); m("bildirim sorusu", 4, "#bilOrtak", "#bilOrtak"); js("$('bilOrtakH').click()")
    js("localStorage.setItem('kirmizi-yali-rehber', JSON.stringify({ gor: {}, kapali: true })); G = yeniDurum(1); geceBitti()"); m("puan sorusu", 5, "#rehberP h2", "#rehberP .kutu", "Yalı hoşuna gitti mi?"); ctx.close()


def kos(dil, boy):
    o = Olcum(dil, boy)
    with sync_playwright() as p:
        yol = os.environ.get("CHROMIUM", "/opt/pw-browsers/chromium"); b = p.chromium.launch(timeout=180000, **({"executable_path": yol} if os.path.isfile(yol) else {}))
        for is_ in (ana, magaza):
            try: is_(o, b)
            except Exception as e: o.hata(is_.__name__, "GEZİNTİ YARIDA KALDI", str(e)[:300])
        b.close()
    return o


if __name__ == "__main__":
    class Sessiz(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Sessiz, directory=WWW)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    ADRES = f"http://127.0.0.1:{srv.server_port}"
    toplam, gorulen = 0, set()
    for boy in BOYLAR:
        for dil in DILLER:
            o = kos(dil, boy)
            for e, y in sorted(set(o.olculemeyen)): o.hata(e, "YAZI ÖLÇÜLEMEDİ: " + y)
            toplam += len(o.sorun); print(f"== {o.ad}: {len(o.say)} ekranda {sum(o.say.values())} yazı ölçüldü, {len(o.sorun)} bulgu", flush=True)
            for ekran, x in o.sorun:
                a = (x["yazi"], x["sinif"], x["renk"], x["zemin"], x["oran"] or ekran)
                if a not in gorulen: gorulen.add(a); print(f"   {ekran}: {x['oran']} < {x['esik']}  {x['sinif']}  \"{x['yazi']}\"  {x['renk']} / {x['zemin']}", flush=True)
    print("okunurluk:", "sorun yok" if not toplam else f"{toplam} bulgu ({len(gorulen)} ayrı)")
    sys.exit(1 if toplam else 0)
