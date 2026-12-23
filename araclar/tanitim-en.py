# İngilizce mağaza ham kareleri (store/tanitim/ham-en), gorseller.py sahneleriyle.
# Çalıştır: python3 araclar/tanitim-en.py   (Playwright + Chromium gerekir)
import asyncio, os, pathlib, subprocess, time
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent.parent
CHROME = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'

async def main():
    for d in ['store/tanitim/ham-en']: (R / d).mkdir(parents=True, exist_ok=True)
    srv = subprocess.Popen(['python3', '-m', 'http.server', '8791', '--bind', '127.0.0.1'], cwd=R, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    U = 'http://127.0.0.1:8791'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None)
        async def ikon(tur, out, size, saydam=False):
            pg = await b.new_page(viewport={'width': size, 'height': size})
            await pg.goto(f'{U}/araclar/ikon.html?tur={tur}'); await pg.wait_for_timeout(600)
            await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(200)
            if tur == 'splash': await pg.evaluate('location.reload()'); await pg.wait_for_timeout(900)
            await pg.locator('canvas').screenshot(path=str(R / out), omit_background=saydam); await pg.close()
        async def oyun(w, h, dsf, kur, out):
            pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=dsf)
            await pg.goto(f'{U}/www/index.html'); await pg.evaluate("localStorage.clear();localStorage.setItem('mranduv.dil','en')"); await pg.reload(); await pg.wait_for_timeout(500)
            await pg.evaluate('document.fonts.ready')
            await kur(pg); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>{ $('msg').innerHTML=yaziHedef; yaziGoster=yaziHedef.length; $('etiket').hidden=true; }")
            await pg.screenshot(path=str(R / out)); await pg.close()
        async def gece(pg, n, oda, x, y, cep, F, mesaj):
            await pg.evaluate('''([n,oda,x,y,cep,F,mesaj])=>{ geceBasla(n); $('kart').hidden=true; oyunda=true;
              G.oda=oda; Object.assign(G.kahraman,{x,y,tx:x,ty:y,yon:1}); G.cep=cep; Object.assign(G.F,F); G.puan=n===1?25:30; puanCiz(); cepCiz(); soyle(mesaj); }''', [n, oda, x, y, cep, F, mesaj])
        async def baslik(pg): await pg.wait_for_timeout(300)
        async def rihtim(pg): await gece(pg, 1, 'rihtim', 150, 172, ['hamsi'], {'hamsi': 1}, 'Rıhtım. Boğaz\'dan serin bir rüzgâr esiyor. Karşıda kırmızı yalı karanlıkta bekliyor.')
        async def harem(pg): await gece(pg, 1, 'harem', 120, 176, ['lambaY', 'sirik'], {'kahyaGitti': 1}, 'Yaldızlı aynanın yanında kocaman, kıllı bir şey kıpırdıyor: Karakoncolos! <b>"Hoo! Gece yarısı kim gezer burada?"</b>')
        async def hazire(pg): await gece(pg, 2, 'hazire', 140, 184, ['helva', 'igne', 'kibrit'], {'uyari': 1}, 'Gulyabani doğrulup ayağa kalktı, iki katın boyunda! <b>"Hırrr... Bir adım daha atarsan..."</b>')
        async def bahce(pg): await gece(pg, 2, 'bahce', 150, 176, ['igne', 'helva', 'dal'], {'bahceAcik': 1}, 'Bahçe. Mevsim değil, ama erguvan açmış. Cırcır böcekleri, uzakta bir baykuş.')
        async def sarnic(pg): await gece(pg, 3, 'sarnic', 180, 184, ['yuzuk', 'lambaY', 'sirik'], {'saatKuruldu': 1, 'gecit': 1}, 'Sarnıç. Suyun içinden yükselen sütunlar karanlığa kadar sıra sıra gidiyor.')
        async def final(pg):
            await gece(pg, 3, 'final', 196, 174, [], {'finalBasladi': 1, 'nerminCikti': 1, 'nurGitti': 1}, 'Rıhtımda şafak sökmüş. Sisin içinden fenerli bir kayık yaklaşıyor. Kürekte kasketli bir delikanlı.')
            await pg.evaluate('()=>{ G.F.finalT=simdi()-13; G.safak=simdi()-13; mesgul=true; }')
        sahneler = [('02-rihtim', rihtim), ('03-karakoncolos', harem), ('04-bahce', bahce), ('05-gulyabani', hazire), ('06-sarnic', sarnic), ('07-safak', final)]
        for ad, kur in sahneler:
            await oyun(430, 932, 3, kur, f'store/tanitim/ham-en/iphone-{ad}.png')      # 1290x2796 (6.9")
            await oyun(1024, 1366, 2, kur, f'store/tanitim/ham-en/ipad-{ad}.png')      # 2048x2732 (13")
            await oyun(360, 640, 3, kur, f'store/tanitim/ham-en/android-{ad}.png')         # 1080x1920
        await b.close()
    srv.terminate()
asyncio.run(main())
