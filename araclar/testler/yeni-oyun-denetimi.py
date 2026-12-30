#!/usr/bin/env python3
"""Yeni oyun denetimi: "Devam et"te ilerlemiş bir gece varsa Yeni oyun ve gece düğmeleri önce sorar; Vazgeç seçilidir, ikinci basış onaylamaz,
Vazgeç'ten sonra seçim düğmeye döner; kaybolacak bir şey yoksa sorulmaz. Eşitleme: sahte iCloud ve iki cihaz; silinen gece geri gelmez,
öbür cihazda daha ileri oynanmış gece kaybolmaz (son ikisi esitle.js v2 ister, v1'de atlanır ve yazılır).
Kullanım: python3 araclar/testler/yeni-oyun-denetimi.py   (CHROMIUM=yol: hazır tarayıcı, KOK=yol: başka www klasörü)"""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright

KOK = os.environ.get("KOK") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "www")
EVET, HAYIR, YENI = "#rehberP [data-a=evet]", "#rehberP [data-a=hayir]", "#baslikSecim button >> text=/^(Yeni oyun|New game)$/"
A = "kirmizi-yali-v1"
KABUK = """(() => { const P = { Esitle: { yaz: a => __bulutYaz(JSON.stringify(a.degerler)), oku: async () => ({ icloud: true, degerler: JSON.parse(await __bulutOku()) }), addListener() {} } };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', isPluginAvailable: n => !!P[n], Plugins: P, registerPlugin: n => P[n] }; })();"""
KOL = "() => { window.__pad = { id: 'deneme', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [__pad]; }"
hata = 0


def h(ok, ad):
    global hata; hata += not ok; print(("tamam  " if ok else "HATA   ") + ad, flush=True)


def gece(n=2, puan=25, oda="hamam", cep=("kibrit",), F=None):
    return json.dumps(dict(gece=n, oda=oda, cep=list(cep), F=F or dict(x=1), puan=puan, kahraman=dict(x=100, y=150, tx=100, ty=150, yon=1), safak=-1))
def kayit(k=None, **ek): return json.dumps({**dict(acik=3, puan={"1": 40}, defter=["x"], yuva=[dict(t=1, gece=1, oda="rihtim", puan=5, kayit=gece(1, 5, "rihtim"))], kayit=k or gece()), **ek})


class Sunucu(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


class Cihaz:
    def __init__(self, b, port, dil="tr", boy=(390, 844), k=None, bulut=None, dokunma=False):
        self.bulut, self.kes = bulut, False; self.ctx = b.new_context(viewport=dict(width=boy[0], height=boy[1]), service_workers="block", has_touch=dokunma); c = self.ctx
        c.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("http://127.0.0.1", "data:", "blob:")) else r.abort())
        if bulut is not None:
            c.expose_function("__bulutYaz", self.yaz); c.expose_function("__bulutOku", self.oku); c.add_init_script(KABUK)
        c.add_init_script("if (!localStorage.__e) { const k = %s; for (const a in k) Storage.prototype.setItem.call(localStorage, a, k[a]); Storage.prototype.setItem.call(localStorage, '__e', '1'); }" % json.dumps({"mranduv.dil": dil, "kirmizi-yali-rehber": '{"gor":{},"kapali":true}', "kirmizi-yali-tam": '{"goc":1}', **({A: k} if k else {})}))
        self.port = port; self.pg = c.new_page(); self.hata = []; self.pg.on("pageerror", lambda e: self.hata.append(str(e))); self.ac()
    def yaz(self, j):
        if self.kes: raise RuntimeError("internet yok")
        self.bulut.update(json.loads(j))
    def oku(self):
        if self.kes: raise RuntimeError("internet yok")
        return json.dumps(self.bulut)
    def ac(self, bekle=1500): self.pg.goto(f"http://127.0.0.1:{self.port}/index.html"); self.pg.wait_for_function("() => window.__ky && window.TamSurum", polling=100); self.pg.wait_for_timeout(bekle)
    def js(self, k, *a): return self.pg.evaluate(k, *a)
    def soru(self): return self.pg.locator(HAYIR).count() > 0 and self.pg.locator(HAYIR).is_visible()
    def suren(self): m = json.loads(self.js("() => localStorage.getItem('%s')" % A) or "{}"); return json.loads(m.get("kayit") or "{}")
    def kart(self): return self.js("() => !$('kart').hidden")
    def yeni(self): return self.pg.locator(YENI).first
    def odak(self): return self.js("() => document.activeElement.textContent")
    def __enter__(self): return self
    def __exit__(self, *a): h(not self.hata, "sayfa hatası yok " + " | ".join(self.hata[:2])) if self.hata else None; self.ctx.close()


def main():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sunucu, directory=KOK)); threading.Thread(target=s.serve_forever, daemon=True).start(); port = s.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None, args=["--mute-audio"]); C = lambda **k: Cihaz(b, port, **k)

        for dil, boy in (("tr", (390, 844)), ("en", (844, 390)), ("tr", (1280, 800))):
            ad = f"{dil} {boy[0]}x{boy[1]}: "
            with C(dil=dil, boy=boy, k=kayit()) as o:
                o.yeni().click(); o.pg.wait_for_timeout(200); metin = o.js("() => document.querySelector('#rehberP').innerText"); vaz = "Vazgeç" if dil == "tr" else "Cancel"
                h(o.soru() and o.suren()["puan"] == 25 and "25" in metin, ad + "soruldu, gece ve puan yazıyor"); h(o.odak() == vaz, ad + "seçim Vazgeç'te")
                h(dil == "tr" or not any(x in metin for x in "ğışĞŞİ"), ad + "Türkçe kalan yok: " + metin.replace("\n", " ")[:400])
                g = o.js("([e, y]) => [e, y].every(q => { const x = document.querySelector(q), r = x.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === x; })", [EVET, HAYIR]); h(g, ad + "iki düğme de ekranda")
                o.pg.locator(HAYIR).click(); h(not o.soru() and o.suren()["puan"] == 25 and o.odak() == ("Yeni oyun" if dil == "tr" else "New game"), ad + "Vazgeç: gece durur, seçim Yeni oyun'da")
                # aynı yere art arda ya da yavaş ikinci dokunuş, düğmenin her yerinde
                r = o.yeni().bounding_box(); kotu = []
                for oran in (.05, .2, .35, .5, .65, .8, .95):
                    for ara in (0, 90, 800):
                        x, y = r["x"] + r["width"] * oran, r["y"] + r["height"] / 2; o.pg.mouse.click(x, y); o.pg.wait_for_timeout(ara); o.pg.mouse.click(x, y); o.pg.wait_for_timeout(60)
                        if o.suren().get("puan") != 25 or o.kart(): kotu.append((oran, ara))
                        if o.soru(): o.pg.locator(HAYIR).click()
                h(not kotu, ad + f"aynı yere ikinci dokunuş onaylamadı {kotu}")
                n2 = o.pg.locator("#baslikSecim button >> text=/^(Üçüncü Gece|Night Three)/").first; n2.click(); h(o.soru(), ad + "Üçüncü Gece de sorar"); o.pg.locator(HAYIR).click()
                o.yeni().click(); o.pg.wait_for_timeout(700); o.pg.locator(EVET).click(); o.pg.wait_for_timeout(200); m = json.loads(o.js("() => localStorage.getItem('%s')" % A))
                h(o.kart() and o.suren()["gece"] == 1 and o.suren()["puan"] == 0, ad + "Evet: yeni gece başladı"); h(m["puan"] == {"1": 40} and m["defter"] == ["x"] and bool(m["yuva"][0]) and m["acik"] == 3, ad + "yuva, puan, defter ve açık geceler kaldı")

        with C(k=kayit()) as o:   # klavye
            o.yeni().focus(); o.pg.keyboard.press("Enter"); o.pg.wait_for_timeout(700); h(o.soru(), "klavye: Enter sordu"); o.pg.keyboard.press("Enter"); o.pg.wait_for_timeout(100)
            h(not o.soru() and o.suren()["puan"] == 25 and o.odak() == "Yeni oyun", "klavye: ikinci Enter vazgeçti, seçim Yeni oyun'da"); ac = 0
            for _ in range(12): o.pg.keyboard.down("Enter"); o.pg.wait_for_timeout(80); ac += o.soru()
            o.pg.keyboard.up("Enter"); h(ac == 12 and o.suren()["puan"] == 25, f"klavye: basılı tutulan Enter soruyu bir kez açar ({ac}/12)")
            for t in ["Tab"] * 3: o.pg.keyboard.press(t)
            h(o.js("() => $('rehberP').contains(document.activeElement)"), "klavye: Tab sorunun içinde")
        with C(k=kayit()) as o:   # oyun kolu
            def a(i=0, ms=120): o.js("i => { __pad.buttons[i] = { pressed: true, value: 1 }; }", i); o.pg.wait_for_timeout(ms); o.js("i => { __pad.buttons[i] = { pressed: false, value: 0 }; }", i); o.pg.wait_for_timeout(150)
            kol = "() => (document.querySelector('.kol-odak') || {}).textContent"
            o.js(KOL); o.pg.wait_for_timeout(300)
            for _ in range(4):
                if o.js(kol) == "Yeni oyun": break
                a(13)
            a(0, 1500); h(o.soru() and o.js(kol) == "Vazgeç" and o.suren()["puan"] == 25, "kol: basılı tutulan A yalnız sordu, seçim Vazgeç'te"); a(); h(not o.soru() and o.suren()["puan"] == 25 and o.js(kol) == "Yeni oyun", "kol: ikinci A vazgeçti, seçim Yeni oyun'da: " + str(o.js(kol)))
            a(); o.pg.wait_for_timeout(300); a(1); h(not o.soru() and o.js("() => !$('baslik').hidden") and o.js(kol) == "Yeni oyun", "kol: B vazgeçti")

        bos = "() => { const g = yeniDurum(1); return JSON.stringify(g); }"
        with C() as o:
            taze = o.js(bos); o.yeni().click(); h(o.kart() and not o.soru(), "hiç kayıt yok: sorulmadı")
        for ad, k in (("yeni başlanmış, ilerleme yok", kayit(taze)), ("gece bitmiş, süren gece yok", kayit("x", kayit=None, sonraki=2)), ("bozuk kayıt", kayit("{"))):
            with C(k=k) as o: o.yeni().click(); h(o.kart() and not o.soru(), ad + ": sorulmadı")
        with C(k=kayit()) as o:   # soru açıkken başka kayıt geldi (iCloud)
            o.yeni().click(); o.js("k => Storage.prototype.setItem.call(localStorage, '%s', k)" % A, kayit(gece(3, 45, "kutuphane"))); o.pg.wait_for_timeout(700); o.pg.locator(EVET).click(); o.pg.wait_for_timeout(100)
            h(o.soru() and "45" in o.js("() => $('rehberP').innerText") and o.suren()["puan"] == 45, "soru açıkken gelen daha ileri gece silinmedi, yeniden soruldu")

        # Kayıt yükle: ana menüden, oyun içinden, ölüm ekranından
        YUKLE, SATIR = "#baslikSecim button >> text=/^(Kayıt yükle|Load game)$/", "#dlgEk .defter-liste button"
        for dil, boy in (("tr", (390, 844)), ("en", (844, 390))):
            with C(dil=dil, boy=boy, k=kayit()) as o:
                ad = f"Kayıt yükle {dil} {boy[0]}x{boy[1]}: "; o.pg.locator(YUKLE).first.click(); satir = o.pg.locator(SATIR).first; r = satir.bounding_box(); satir.click(); metin = o.js("() => $('rehberP').innerText")
                h(o.soru() and "25" in metin and o.suren()["puan"] == 25, ad + "soruldu"); h(dil == "tr" or not any(x in metin for x in "ğışĞŞİ"), ad + "Türkçe kalan yok: " + metin.replace("\n", " ")[:300]); o.pg.locator(HAYIR).click()
                h(o.js("q => document.activeElement === document.querySelector(q)", SATIR) and o.suren()["puan"] == 25, ad + "Vazgeç: seçim kayıt satırında, gece durur"); kotu = []
                for oran in (.05, .25, .5, .75, .95):
                    for ara in (0, 90, 800):
                        x, y = r["x"] + r["width"] * oran, r["y"] + r["height"] / 2; o.pg.mouse.click(x, y); o.pg.wait_for_timeout(ara); o.pg.mouse.click(x, y); o.pg.wait_for_timeout(60)
                        if o.suren()["puan"] != 25: kotu.append((oran, ara))
                        if o.soru(): o.pg.locator(HAYIR).click()
                h(not kotu, ad + f"ikinci dokunuş onaylamadı {kotu}"); satir.click(); o.pg.wait_for_timeout(700); o.pg.locator(EVET).click(); h(o.js("() => oyunda && $('dlg').hidden") and o.suren()["puan"] == 5, ad + "Evet: kayıt açıldı")
        ayni = [dict(t=1, gece=1, oda="rihtim", puan=5, kayit=gece(1, 5, "rihtim")), dict(t=2, gece=2, oda="hamam", puan=25, kayit=gece())]
        with C(k=kayit(yuva=ayni)) as o: o.pg.locator(YUKLE).first.click(); o.pg.locator(SATIR).first.click(); h(not o.soru() and o.suren()["puan"] == 5, "Kayıt yükle: süren gece bir yuvada duruyor, sorulmadı")
        with C(k=kayit(yuva=ayni)) as o: o.yeni().click(); h(not o.soru() and o.kart(), "Yeni oyun: süren gece bir yuvada duruyor, sorulmadı")
        with C(k=kayit(taze)) as o: o.pg.locator(YUKLE).first.click(); o.pg.locator(SATIR).first.click(); h(not o.soru() and o.suren()["puan"] == 5, "Kayıt yükle: ilerleme yok, sorulmadı")
        with C(k=kayit(gece(1, 5, "rihtim", ["kibrit"]))) as o:   # oyun içinde: canlı durum sayılır, elle kaydedince sorulmaz
            o.pg.locator("#baslikSecim button").first.click(); o.pg.wait_for_timeout(300); ac = lambda: (o.js("() => yukleMenu()"), o.pg.locator(SATIR).first.click(), o.pg.wait_for_timeout(100))
            o.js("() => puan(7)"); ac(); h(o.soru() and "12" in o.js("() => $('rehberP').innerText"), "oyun içinde: kaydedilmemiş puan soruldu"); o.pg.locator(HAYIR).click(); o.js("() => { $('dlg').hidden = true; kaydetMenu(); }"); o.pg.locator(SATIR).nth(1).click()
            h(o.suren()["puan"] == 12, "Kaydet'ten sonra Devam et de o andan sürer"); o.js("() => anaMenu()"); o.yeni().click(); h(not o.soru() and o.kart(), "elle kaydedip ana menüye dönünce Yeni oyun sormadı")
            o.ac(); o.js("() => yukleMenu()"); o.pg.locator(SATIR).nth(1).click(); h(o.js("() => G.puan") == 12, "elle kaydedilen gece yuvada duruyor"); ac(); h(not o.soru() and o.js("() => G.puan") == 5, "oyun içinde: yuvadaki gece değişmemiş, sorulmadı")
        with C(k=kayit()) as o:   # ölüm ekranı
            o.pg.locator("#baslikSecim button").first.click(); o.pg.wait_for_timeout(300); o.js("() => olum('Deneme')"); o.pg.locator("#olumYukle").click(); o.pg.locator(SATIR).first.click(); h(o.soru(), "ölüm ekranı: soruldu"); o.pg.locator(HAYIR).click(); o.pg.locator("#dlgSecim button").first.click(); h(o.js("() => !$('olum').hidden") and o.suren()["puan"] == 25, "ölüm ekranı: vazgeçince geri döndü")

        # Ana menüye dön, oyundan çıkma ve dolu cihaz
        CIK, DOLU = "#dlgSecim button >> text=/^(Ana menüye dön|Back to main menu|Return to main menu)$/", "() => { const s = Storage.prototype.setItem; window.__bosalt = () => { Storage.prototype.setItem = s; }; Storage.prototype.setItem = function (k, v) { if (this === localStorage && !/·/.test(k)) throw new DOMException('dolu', 'QuotaExceededError'); return s.call(this, k, v); }; }"
        gorunen = "() => document.querySelector('#rehberP').innerText"; turkce = lambda m: any(x in m for x in "ğışĞŞİ")
        for dil in ("tr", "en"):
            with C(dil=dil, k=kayit()) as o:
                ad = dil + " "; devam = lambda: (o.pg.locator("#baslikSecim button").first.click(), o.pg.wait_for_timeout(300)); menuden = lambda: (o.js("() => $('menuBtn').onclick()"), o.js("() => [...$('dlgSecim').querySelectorAll('button')].slice(-2)[0].click()"), o.pg.wait_for_timeout(100)); anamenu = lambda: o.js("() => !$('baslik').hidden")
                devam(); o.js("() => { puan(7); al('lamba', false); }"); menuden(); h(anamenu() and not o.soru() and o.suren()["puan"] == 32 and "lamba" in o.suren()["cep"], ad + "ana menüye dön: odada kazanılan (25 → 32) kaydedildi, sorulmadı"); o.ac(); devam(); h(o.js("() => G.puan") == 32, ad + "yeniden açılınca Devam et 32'den sürer")
                once = o.js("() => localStorage.getItem('%s')" % A); o.js("() => { G.kahraman.x += 20; }"); menuden(); h(o.js("() => localStorage.getItem('%s')" % A) == once, ad + "yalnız yürüyünce kayıt değişmez"); devam()
                o.js("() => { puan(3); Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }"); h(o.suren()["puan"] == 35, ad + "arka plana geçince de kaydedildi"); o.js("() => { $('dlg').hidden = true; }")
                o.js("() => { puan(2); olum('Deneme'); Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }"); h(o.suren()["puan"] == 35, ad + "ölüm ekranındaki durum kaydedilmez"); o.pg.locator("#tekrar").click()
                o.js("() => { puan(9); mesgul = true; }"); p0 = o.js("() => G.puan"); menuden(); m = o.js(gorunen); h(o.soru() and not anamenu() and o.odak() == ("Vazgeç" if dil == "tr" else "Cancel") and (dil == "tr" or not turkce(m)), ad + "kaydedilemeyen anda soruldu: " + m.replace("\n", " ")[:260])
                o.pg.locator(HAYIR).click(); h(o.js("() => !$('dlg').hidden && $('dlgSecim').contains(document.activeElement) && G.puan") == p0, ad + "Vazgeç: Menü'ye döndü, oyun duruyor: " + o.odak()); o.js("() => { $('dlg').hidden = true; mesgul = false; }")
                o.js(DOLU); eski = o.js("() => localStorage.getItem('%s')" % A); o.js("() => kaydetMenu()"); o.pg.locator("#dlgEk .defter-liste button").nth(1).click(); m = o.js("() => $('dlg').innerText"); yazi = o.js("() => yaziHedef")
                h("kaydedildi" not in yazi and "saved to" not in yazi and ("yer kalmadı" in m or "No space" in m) and o.js("() => localStorage.getItem('%s')" % A) == eski and (dil == "tr" or not turkce(m)), ad + "cihaz dolu: kaydedilmediği söylendi, eski kayıt durur: " + m.replace("\n", " ")[:330])
                o.js("() => { $('dlg').hidden = true; }"); menuden(); m = o.js(gorunen); h(o.soru() and (dil == "tr" or not turkce(m)), ad + "cihaz dolu: ana menüye dönmeden soruldu: " + m.replace("\n", " ")[:260]); o.pg.locator(HAYIR).click(); o.js("() => { $('dlg').hidden = true; kaydet(); yerYok = false; kaydet(); }")
                o.pg.wait_for_timeout(200); m = o.js("() => { const t = document.getElementById('rhTost'); return t && !t.hidden ? t.innerText : ''; }"); h(bool(m) and (dil == "tr" or not turkce(m)), ad + "cihaz dolu: kendiliğinden kayıt da söyler: " + m)
                o.js("() => { __bosalt(); kaydetMenu(); }"); o.pg.locator("#dlgEk .defter-liste button").nth(1).click(); h(("kaydedildi" in o.js("() => yaziHedef") or "saved" in o.js("() => yaziHedef")) and o.suren()["puan"] == p0, ad + "yer açılınca kaydedildi"); menuden(); h(anamenu() and not o.soru(), ad + "sonra sorulmadan ana menü")

        # iki cihaz, sahte iCloud
        def basla(o): o.yeni().click(); o.pg.wait_for_timeout(700); o.pg.locator(EVET).click(); o.pg.wait_for_timeout(2500)
        k0 = kayit(); bulut = {A: json.dumps(dict(t=1, v=k0))}
        with C(k=k0, bulut=bulut) as x, C(k=k0, bulut=bulut) as y:
            v2 = x.js("() => parseInt(ESITLE.surum, 10) >= 2"); x.yeni().click(); h("iCloud" in x.js("() => $('rehberP').innerText"), "eşitleme: soru öbür cihazları söylüyor"); x.pg.locator(HAYIR).click()
            basla(x); h(json.loads(json.loads(json.loads(bulut[A])["v"])["kayit"])["gece"] == 1, "eşitleme: yeni oyun iCloud'a gitti")
            for _ in range(2): x.ac(2500)
            h(x.suren()["gece"] == 1, "eşitleme: silinen gece iCloud'dan geri gelmedi"); y.ac(3000); h(y.suren()["gece"] == 1 and not y.pg.locator("#esitle-soru").count(), "eşitleme: öbür cihaz yeni oyunu aldı"); y.ac(2500); x.ac(2500); h(x.suren()["gece"] == 1, "eşitleme: öbür cihaz eski geceyi geri göndermedi")
        if not v2: print("ATLANDI esitle.js v1: öbür cihazda internetsiz ilerleyen gece korunamaz (v1 en son yazanı alır), v2 ile denenir")
        else:
            for once in (True, False):   # y internetsiz ilerledi; önce x yeni oyun başlattı / önce y gönderdi, x habersiz
                bulut = {A: json.dumps(dict(t=1, v=k0))}; ileri = "k => { const m = meta(); m.kayit = k; metaYaz(m); }"; ad = "eşitleme v2, " + ("öbür cihaz internetsiz ilerlemiş: " if once else "bu cihaz internetsizken öbürü ilerlemiş: ")
                with C(k=k0, bulut=bulut) as x, C(k=k0, bulut=bulut) as y:
                    gec, erken = (y, x) if once else (x, y); gec.kes = True
                    def ilerle(): y.pg.mouse.click(5, 5); y.js(ileri, gece(3, 45, "kutuphane")); y.pg.wait_for_timeout(2500)
                    if once: ilerle(); basla(x)
                    else: ilerle(); basla(x)
                    gec.kes = False; gec.ac(3000); h(gec.pg.locator("#esitle-soru").count() == 1, ad + "iki kayıt soruldu"); on = json.loads(json.loads(bulut[A])["v"])["kayit"]
                    h((gec.suren()["puan"] == 45) if once else json.loads(on)["puan"] == 45, ad + "ileri gece duruyor")
                    gec.pg.wait_for_timeout(500); gec.pg.locator(f"#esitle-soru [data-secim={'cihaz' if once else 'bulut'}]").click(); gec.pg.wait_for_timeout(3500); x.ac(3000); y.ac(3000); h(x.suren()["puan"] == 45 and y.suren()["puan"] == 45, ad + "ileri gece seçilince iki cihazda da o")
            # Tam Sürüm yalnız iCloud kopyasında; oyuncu "Bu cihaz" der (sinir: bu cihazda kilit sınırı da yazılmış)
            K = "kirmizi-yali-tam"; tam = lambda o: bool(json.loads(o.js("() => localStorage.getItem('%s')" % K) or "{}").get("tam")); bulutta = lambda: bool(json.loads(json.loads(bulut[K])["v"] or "{}").get("tam"))
            for sinir in (False, True):
                for sec in ("cihaz", "sonra", "bulut"):
                    ad = f"Tam Sürüm yalnız iCloud'da{', sınır yazılı' if sinir else ''}, {sec}: "; bulut = {}
                    with C(k=k0, bulut=bulut) as x:
                        x.kes = True; x.pg.mouse.click(5, 5); x.js("k => { const m = meta(); m.kayit = k; metaYaz(m); }", gece(2, 45, "kutuphane"))
                        if sinir: x.js("() => TamSurum.sinir(1)")
                        x.pg.wait_for_timeout(2500); t = x.js("() => Date.now()") - 60000
                        bulut.update({A: json.dumps(dict(t=t, v=kayit(gece(3, 30, "hamam")), c={"y": 1})), K: json.dumps(dict(t=t, v='{"goc":1,"tam":true,"neden":"satin"}', c={"y": 1}))}); x.kes = False
                        x.ac(400); x.pg.mouse.click(5, 5); x.pg.wait_for_selector("#esitle-soru", timeout=9000); x.pg.wait_for_timeout(700); x.pg.keyboard.press("Escape") if sec == "sonra" else x.pg.locator(f"#esitle-soru [data-secim={sec}]").click(); x.pg.wait_for_timeout(500 if sec != "bulut" else 3000)
                        h(tam(x), ad + "yeniden açmadan açık"); x.pg.wait_for_timeout(2500); h(bulutta(), ad + "iCloud'daki hak duruyor")
                        x.js("() => { REHBER.verileriSil(); setTimeout(() => location.reload(), 900); }"); x.pg.wait_for_timeout(5500); h(tam(x) and bulutta(), ad + "Verilerimi sil'den sonra da açık"); h(x.suren() == {}, ad + "oyun kaydı silindi")
            bulut = {}
            with C(k=k0, bulut=bulut) as x: x.pg.mouse.click(5, 5); x.pg.wait_for_timeout(4000); h(not tam(x), "satın alınmamışsa Tam Sürüm açılmaz"); x.js("() => REHBER.verileriSil()"); x.ac(4000); h(not tam(x), "satın alınmamışsa silmeyle de açılmaz")
        b.close()
    print(f"yeni-oyun-denetimi hata={hata}"); sys.exit(1 if hata else 0)


main()
