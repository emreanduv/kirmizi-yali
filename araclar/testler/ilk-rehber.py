#!/usr/bin/env python3
"""Üç denetim. (1) İlk rehber: yeni oyuncu Gezinmek, Cep ve Puan kartlarını görür; kaydı olan eski oyuncu görmez; "Rehberi kapat" ve "Rehberi baştan göster" çalışır;
yarım kalan kart Devam et'te yeniden çıkar; Enter, Boşluk ve E kartı kapatır, basılı kalınca arkadaki sahneye dokunmaz; kart açıkken sayaç durur; iCloud'dan gelen eski kayıt eski oyuncudur.
(2) Dil sorusunda English seçilince ana menü hemen İngilizcedir; kilitli satır soluk durur. İngilizce: elde eşya varken sahne etiketi ("X → Y") ve parçalardan kurulan öbür yazılar Türkçe kalmaz.
(3) Yan duran telefon (844x390, 667x375): sahne, metin ve cep ekrana sığar; mola, Ayarlar, gece sonu, ölüm ve mektup pencerelerinin ana düğmeleri kaydırmadan görünür,
geri kalan her düğmeye kaydırınca ulaşılır. Oyun ekrandan uzunsa pencere yine ekrana oturur.
Kullanım: python3 araclar/testler/ilk-rehber.py [www klasörü]   Sorun varsa çıkış 1. KARE=klasör ekran görüntüsü bırakır."""
import os, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
WWW = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "www")
sorun = []


def bak(ad, tamam, ek=""):
    print(("✓ " if tamam else "✗ ") + ad + ("" if tamam else f"  {ek}"), flush=True)
    if not tamam: sorun.append(ad)


def sayfa(b, dil="tr", boy=(390, 844), kayit=None):   # dil=None: ilk açılış, dil sorusu ekranda
    ctx = b.new_context(viewport={"width": boy[0], "height": boy[1]}); ctx.set_default_timeout(60000)
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith((ADRES, "data:", "blob:")) else r.abort())
    if dil: ctx.add_init_script("if (!localStorage.getItem('mranduv.dil')) { localStorage.setItem('mranduv.dil', '%s'); %s }" % (dil, f"localStorage.setItem('kirmizi-yali-v1', '{kayit}')" if kayit else ""))
    pg = ctx.new_page(); pg.on("pageerror", lambda e: bak("sayfa hatası", False, str(e)[:200]))
    pg.goto(ADRES + "/index.html"); pg.wait_for_function("window.__ky && window.TamSurum")
    return ctx, pg


def kart(pg, ms=2500):   # açılan ipucu kartının başlığı; açılmazsa boş
    try: pg.wait_for_selector("#rehberP [data-a=tamam]", timeout=ms); return pg.text_content("#rehberP h2")
    except Exception: return ""


def devam(pg): pg.click("#baslikSecim button >> text=Devam et")


def rehber(b):
    ctx, pg = sayfa(b)
    pg.click("#baslikSecim button >> text=Yeni oyun"); pg.click("#kartSecim button")
    bak("yeni oyuncu: ilk kart Gezinmek", kart(pg, 20000) == "Gezinmek")
    pg.reload(); pg.wait_for_function("window.__ky && window.TamSurum"); devam(pg); bak("kart kapatılmadan çıkıldıysa Devam et'te yeniden çıkar", kart(pg, 20000) == "Gezinmek")
    for tus, k in (("Enter", "defter"), ("Space", "olum"), ("KeyE", "kayit")):   # yazı akarken bile E kartı kapatır
        if kart(pg, 500): pg.click("#rehberP [data-a=tamam]")
        pg.evaluate("k => REHBER.ipucu(k)", k); acildi = kart(pg, 20000) != ""; pg.evaluate("soyle('Uzun yazı. '.repeat(400))"); pg.keyboard.press(tus)
        bak(f"kart {tus} ile kapanır", acildi and pg.evaluate("k => $('rehberP').hidden && REHBER.durum().gor[k] === 1", k))
    pg.evaluate("sayacBasla(60, () => {})"); kart(pg, 20000); kalan = "60 - (simdi() - sayac.bas)"; once = pg.evaluate(kalan); pg.wait_for_timeout(3000); pg.click("#rehberP [data-a=tamam]"); sonra = pg.evaluate(kalan)
    bak("kart açıkken geçen süre bir kez geri verilir", once - 2 < sonra < once + 0.7, (once, sonra)); pg.evaluate("sayacDur()")
    for k, is_ in (("Cep", "al('kibrit')"), ("Puan", "puan(1)")):
        if kart(pg, 500): pg.click("#rehberP [data-a=tamam]")
        pg.evaluate(is_); bak(f"yeni oyuncu: {k} kartı", kart(pg, 20000) == k)
    if kart(pg, 500): pg.click("#rehberP [data-a=kapat]")
    pg.evaluate("REHBER.ipucu('sayac')"); bak("Rehberi kapat: yeni kart çıkmaz", kart(pg) == "")
    pg.evaluate("anaMenu()"); pg.click("#nasilBtn"); pg.click("#rehberP [data-a=bastan]"); pg.click("#rehberP [data-a=geri]")
    pg.click("#baslikSecim button >> text=Yeni oyun"); pg.click("#kartSecim button"); bak("Rehberi baştan göster: Gezinmek yeniden çıkar", kart(pg, 20000) == "Gezinmek")
    pg.reload(); pg.wait_for_function("window.__ky && window.TamSurum"); devam(pg); bak("baştan göster, sonra Devam et: Gezinmek çıkar", kart(pg, 20000) == "Gezinmek"); pg.click("#rehberP [data-a=tamam]")
    pg.reload(); pg.wait_for_function("window.__ky && window.TamSurum"); devam(pg); bak("Gezinmek'i görmüş oyuncu: Devam et'te çıkmaz", kart(pg) == ""); ctx.close()
    ctx, pg = sayfa(b, kayit='{"acik":2,"puan":{"1":40},"sonraki":2}')
    pg.click("#baslikSecim button >> text=Yeni oyun"); pg.click("#kartSecim button"); pg.evaluate("al('kibrit'); puan(1)")
    bak("eski oyuncu: temel kartlar çıkmaz", kart(pg) == ""); ctx.close()
    # Yeni cihaz: oyun açılmış, sonra iCloud'dan rehber kaydı olmayan eski sürüm kaydı gelmiş (esitle.js yazar, sayfa yenilenir)
    ctx, pg = sayfa(b); pg.click("#baslikSecim button >> text=Yeni oyun"); pg.click("#kartSecim button")
    pg.evaluate("() => { const x = meta(); delete x.yeni; Object.assign(x, { acik: 2, puan: { 1: 40 } }); metaYaz(x); }"); pg.reload(); pg.wait_for_function("window.__ky && window.TamSurum"); devam(pg); pg.evaluate("al('kibrit'); puan(1)")
    bak("iCloud'dan gelen eski kayıt: temel kartlar çıkmaz", kart(pg) == ""); ctx.close()


def basili(b):
    ctx, pg = sayfa(b); pg.evaluate("() => { localStorage.setItem('kirmizi-yali-rehber', JSON.stringify({ gor: Object.fromEntries(Object.keys(REHBER.IPUCU).map((k) => [k, 1])), kapali: false })); geceBasla(1); $('kartSecim').querySelector('button').click(); }")
    # Basılı tutulan tuş (Playwright'ta ikinci down e.repeat'tir): kartı kapatır ama arkadaki kovadan hamsiyi almaz; kart açılmadan önce basılmışsa kartı kapatmaz
    for tus in ("Enter", "KeyE", "Space"):
        ac = lambda k: (pg.evaluate("k => { const x = REHBER.durum(); delete x.gor[k]; localStorage.setItem('kirmizi-yali-rehber', JSON.stringify(x)); REHBER.ipucu(k); }", k), kart(pg, 20000) != "")[1]
        pg.evaluate("() => { G = yeniDurum(1); git('rihtim', 100, 170, true); const h = ODA.rihtim.hs().find((x) => x.n === 'Balıkçı kovası'); Object.assign(G.kahraman, { x: h.w[0], y: h.w[1], tx: h.w[0], ty: h.w[1] }); soyle(''); yaziGoster = 0; }"); pg.wait_for_timeout(300)
        a = ac("defter"); pg.keyboard.down(tus)
        for _ in range(4): pg.keyboard.down(tus)
        pg.keyboard.up(tus)
        bak(f"{tus} basılı kalınca arkadaki eşya alınmaz", a and pg.evaluate("$('rehberP').hidden && !G.cep.includes('hamsi')"))
        pg.evaluate("() => { bekleyen = null; G.F = {}; G.cep = []; Object.assign(G.kahraman, { x: ODA.rihtim.alan[0], y: ODA.rihtim.alan[3], tx: ODA.rihtim.alan[0], ty: ODA.rihtim.alan[3] }); }")
        pg.keyboard.down(tus); a = ac("defter")
        for _ in range(4): pg.keyboard.down(tus)
        bak(f"{tus} önceden basılıysa kart okunmadan kapanmaz", a and not pg.evaluate("$('rehberP').hidden")); pg.keyboard.up(tus)
        if kart(pg, 500): pg.click("#rehberP [data-a=tamam]")
    pg.evaluate("() => { const h = ODA.rihtim.hs().find((x) => x.n === 'Balıkçı kovası'); Object.assign(G.kahraman, { x: h.w[0], y: h.w[1], tx: h.w[0], ty: h.w[1] }); G.F = {}; G.cep = []; yaziGoster = yaziHedef.length; }"); pg.keyboard.press("KeyE"); bak("tek basış kovadan hamsiyi alır", pg.evaluate("G.cep.includes('hamsi')"), pg.evaluate("[$('msg').textContent, G.cep]"))
    pg.evaluate("Object.assign(G.kahraman, { x: 60, y: 170, tx: 60, ty: 170 })"); x = pg.evaluate("G.kahraman.x"); pg.keyboard.down("KeyD")
    for _ in range(8): pg.wait_for_timeout(120); pg.keyboard.down("KeyD")
    bak("basılı D ile yürünür", pg.evaluate("G.kahraman.x") > x + 10); pg.keyboard.up("KeyD")
    ctx.close()


def ingilizce(b):
    ctx, pg = sayfa(b, "en")
    kalan = pg.evaluate("""() => { // adı İngilizcede de aynı kalanlar (Nur, Rüstem Efendi) sözlükte kendisi olarak durur
      const k = new Set(), deger = new Set(Object.values(DIL_EN)), bak = (x) => { if (DIL.t(x) === x && !(deger.has(x.split(' → ')[1]) && deger.has(x.split(' → ')[0]))) k.add(x); };
      for (const n of [1, 2, 3]) for (const o in ODA) for (const F of [{}, { kole: 1, nurGorundu: 1 }]) { G = yeniDurum(n); G.oda = o; G.F = F; let l = []; try { l = ODA[o].hs(); } catch (e) {} for (const h of l) for (const e in ESYA) bak(ESYA[e].ad + ' → ' + h.n); }
      return [k.size, ...[...k].slice(0, 3)]; }""")
    bak("İngilizce: her eşya → her nokta çevrilir", kalan[0] == 0, kalan)
    ctx.close(); ctx, pg = sayfa(b, None); pg.click("#dilSoru [data-k=en]"); pg.wait_for_timeout(500)
    y = pg.text_content("#baslikSecim .gecebtn:disabled"); bak("ilk açılışta English seçilince kilitli satır İngilizce", "First Night" in y and "Birinci" not in y, y)
    kenar = "e => getComputedStyle(e).borderTopColor"; e = pg.locator("#baslikSecim .gecebtn:disabled"); once = e.evaluate(kenar); pg.mouse.move(*[e.bounding_box()[k] + 20 for k in "xy"]); pg.wait_for_timeout(200)
    bak("kilitli satır: üstüne gelince çerçeve değişmez", e.evaluate("e => e.matches(':hover')") and e.evaluate(kenar) == once)
    bak("kilitli satır: iki yazı da soluk", e.evaluate("e => [e, e.firstElementChild].every((x) => getComputedStyle(x).color === 'rgb(143, 138, 168)')")); e2 = pg.locator("#baslikSecim .gecebtn:enabled").first; e2.hover(); bak("açık satır: üstüne gelince altın çerçeve", e2.evaluate(kenar) == "rgb(217, 168, 74)")
    pg.evaluate("() => { oyunda = true; $('baslik').hidden = true; G = yeniDurum(1); G.cep = ['kibrit']; git('rihtim', 100, 170, true); sec = 'kibrit'; const h = ODA.rihtim.hs().find((x) => x.n === 'Balıkçı kovası'), r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + (h.r[0] + h.r[2] / 2) / W * r.width, clientY: r.top + (h.r[1] + h.r[3] / 2) / H * r.height })); }")
    pg.wait_for_timeout(200); y = pg.text_content("#etiket"); bak("İngilizce: ekrandaki etiket", y == "Matches → Fisherman's bucket", y)
    y = pg.evaluate("DIL.t('1. ' + yuvaEtiket({ t: Date.UTC(2026, 11, 26, 12), gece: 1, oda: 'sofa', puan: 5 }))"); bak("İngilizce: kayıt yuvası", y.startswith("1. Night One · ") and " · 5 points · 26/12" in y, y)
    ctx.close()


def perde(b):   # oyun ekrandan uzunken (844x600) pencere sayfaya değil ekrana oturur
    ctx, pg = sayfa(b, "tr", (844, 600)); pg.evaluate("() => { localStorage.setItem('kirmizi-yali-rehber', JSON.stringify({ gor: {}, kapali: true })); geceBasla(1); $('kartSecim').querySelector('button').click(); }")
    uzun = pg.evaluate("document.documentElement.scrollHeight > innerHeight + 50")
    for y in (0, 9999):
        pg.evaluate("y => { scrollTo(0, y); $('menuBtn').click(); }", y); pg.wait_for_timeout(200)
        r = pg.evaluate("() => { const r = $('dlg').getBoundingClientRect(); return [r.left, r.top, r.right - innerWidth, r.bottom - innerHeight].map(Math.round); }"); h = pg.evaluate(GOR, "#dlgSecim button:last-child")
        bak(f"uzun sayfada mola penceresi ekrana oturur (kaydırma {y})", uzun and max(map(abs, r)) <= 20 and not h, (uzun, r, h)); pg.evaluate("$('dlg').hidden = true")
    ctx.close()


GOR = """(s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); if (!e) return s + ' yok'; const r = e.getBoundingClientRect(), k = [[r.left + 3, r.top + 3], [r.right - 3, r.bottom - 3], [(r.left + r.right) / 2, (r.top + r.bottom) / 2]];
  return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && k.every(([x, y]) => { const o = document.elementFromPoint(x, y); return o && (e.contains(o) || o === e); }) ? '' : s + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round); }"""


def yan(b, boy, dil):
    ctx, pg = sayfa(b, dil, boy); ad = f"{boy[0]}x{boy[1]} {dil}: "; kare = os.environ.get("KARE")
    pg.evaluate("localStorage.setItem('kirmizi-yali-rehber', JSON.stringify({ gor: {}, kapali: true }))")
    def pencere(isim, js, kok, gorunen):
        pg.evaluate("() => { " + js + " }"); pg.wait_for_timeout(350)
        if kare: pg.screenshot(path=os.path.join(kare, (ad + isim).replace(" ", "-").replace(":", "") + ".png"))
        h = [x for x in [pg.evaluate(GOR, kok + " " + g) if isinstance(g, str) else pg.evaluate(GOR, g[0]) for g in gorunen] if x]
        # kaydırınca her düğme görünür mü
        for i in range(pg.locator(kok + " button").count()):
            h += pg.evaluate("([k, i]) => { const b = document.querySelectorAll(k + ' button')[i]; if (!b.getClientRects().length || b.disabled) return []; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), o = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return b.contains(o) ? [] : ['ulaşılmıyor: ' + b.textContent]; }", [kok, i])
        bak(ad + isim, not h, h)
    pencere("ana menü", "const m = meta(); m.acik = 3; m.puan = { 1: 40, 2: 40, 3: 40 }; metaYaz(m); G = yeniDurum(2); kaydet(); anaMenu()", "#baslik", ["#baslikSecim button:first-child"])
    pg.evaluate("() => { geceBasla(1); $('kartSecim').querySelector('button').click(); G.cep = Object.keys(ESYA).slice(0, 8); cepCiz(); }"); pg.wait_for_timeout(300)
    if kare: pg.screenshot(path=os.path.join(kare, f"{ad}sahne.png".replace(" ", "-").replace(":", "")))
    h = [x for x in [pg.evaluate(GOR, s) for s in ("#sahne", "#msg", "#menuBtn", "#defterBtn", "#cep .slot:last-child")] if x] + ([] if pg.evaluate("document.documentElement.scrollHeight <= innerHeight && $('msg').clientHeight > 70") else ["sayfa kayıyor ya da metin kutusu dar"])
    bak(ad + "sahne, metin ve cep sığar", not h, h)
    pencere("mola", "$('menuBtn').click()", "#dlg", ["#dlgSecim button:last-child", "#dlgSecim button:first-child", "#dlgSecim button:nth-child(6)"]); pg.evaluate("$('dlg').hidden = true")
    pencere("Ayarlar", "REHBER.ayarlar()", "#rehberP", ["[data-a=geri]", "[data-a=ses]"]); pg.evaluate("$('rehberP').querySelector('[data-a=geri]').click()")
    pencere("Nasıl Oynanır", "REHBER.nasil()", "#rehberP", ["[data-a=geri]", "[data-a=bastan]"]); pg.evaluate("$('rehberP').querySelector('[data-a=geri]').click()")
    pencere("mektup", "kagit('mektup1')", "#kagitP", ["#kagitKapat"]); pg.evaluate("$('kagitKapat').click()")
    pencere("ölüm", "olum('Deneme')", "#olum", ["#tekrar"]); pg.evaluate("$('olum').hidden = true")
    for n in (1, 2, 3): pencere(f"gece sonu {n}", f"G = yeniDurum({n}); G.puan = 40; geceBitti()", "#kart", ["#kartSecim button:first-child", "#kartSecim button:last-child"]); pg.evaluate("$('kart').hidden = true")
    ctx.close()


if __name__ == "__main__":
    class Sessiz(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Sessiz, directory=WWW)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    ADRES = f"http://127.0.0.1:{srv.server_port}"
    with sync_playwright() as p:
        yol = os.environ.get("CHROMIUM", "/opt/pw-browsers/chromium"); b = p.chromium.launch(timeout=180000, **({"executable_path": yol} if os.path.isfile(yol) else {}))
        for is_, *a in [(rehber,), (basili,), (ingilizce,), (perde,)] + [(yan, boy, dil) for boy in ((844, 390), (667, 375)) for dil in ("tr", "en")]:
            try: is_(b, *a)
            except Exception as e: bak(f"{is_.__name__} yarıda kaldı", False, str(e)[:150])
        b.close()
    print("ilk rehber, İngilizce, yan telefon:", "sorun yok" if not sorun else f"{len(sorun)} sorun"); sys.exit(1 if sorun else 0)
