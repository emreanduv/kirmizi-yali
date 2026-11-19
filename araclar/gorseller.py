# İkon, açılış ekranı, öne çıkan görsel ve mağaza ekran görüntülerini üretir.
# Çalıştır: python3 araclar/gorseller.py   (Playwright + Chromium gerekir)
import asyncio, os, pathlib, subprocess, time
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent.parent
CHROME = '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'

async def main():
    for d in ['assets', 'store/screenshots', 'store/screenshots-ios']: (R / d).mkdir(parents=True, exist_ok=True)
    srv = subprocess.Popen(['python3', '-m', 'http.server', '8790', '--bind', '127.0.0.1'], cwd=R, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    U = 'http://127.0.0.1:8790'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None)
        async def ikon(tur, out, size, saydam=False):
            pg = await b.new_page(viewport={'width': size, 'height': size})
            await pg.goto(f'{U}/araclar/ikon.html?tur={tur}'); await pg.wait_for_timeout(600)
            await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(200)
            if tur == 'splash': await pg.evaluate('location.reload()'); await pg.wait_for_timeout(900)
            await pg.locator('canvas').screenshot(path=str(R / out), omit_background=saydam); await pg.close()
        await ikon('icon', 'assets/icon-only.png', 1024)
        await ikon('fg', 'assets/icon-foreground.png', 1024, True)
        await ikon('splash', 'assets/splash.png', 2732)
        await ikon('splash', 'assets/splash-dark.png', 2732)
        from PIL import Image
        Image.open(R / 'assets/icon-only.png').convert('RGB').resize((512, 512), Image.NEAREST).save(R / 'store/play-icon-512.png')

        async def oyun(w, h, dsf, kur, out):
            pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=dsf)
            await pg.goto(f'{U}/www/index.html'); await pg.evaluate('''()=>{ localStorage.clear(); localStorage.setItem('mranduv.dil','tr'); localStorage.setItem('kirmizi-yali-rehber', JSON.stringify({gor:{oyun:1,cep:1,puan:1,defter:1,sayac:1,olum:1,kayit:1},kapali:true})); }'''); await pg.reload(); await pg.wait_for_timeout(500)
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
        sahneler = [('01-baslik', baslik), ('02-rihtim', rihtim), ('03-karakoncolos', harem), ('04-bahce', bahce), ('05-gulyabani', hazire), ('06-sarnic', sarnic), ('07-safak', final)]
        for ad, kur in sahneler:
            await oyun(430, 932, 3, kur, f'store/screenshots-ios/iphone-{ad}.png')      # 1290x2796 (6.9")
            await oyun(1024, 1366, 2, kur, f'store/screenshots-ios/ipad-{ad}.png')      # 2048x2732 (13")
            await oyun(360, 640, 3, kur, f'store/screenshots/android-{ad}.png')         # 1080x1920
        # Öne çıkan görsel 1024x500
        pg = await b.new_page(viewport={'width': 1024, 'height': 500})
        await pg.goto(f'{U}/www/index.html'); await pg.wait_for_timeout(600); await pg.evaluate('document.fonts.ready')
        await pg.evaluate('''()=>{ document.body.innerHTML=''; document.body.style.padding='0'; const c=document.createElement('canvas'); c.width=1024; c.height=500; document.body.appendChild(c);
          const g=c.getContext('2d'); g.imageSmoothingEnabled=false; G=yeniDurum(1); const bg=arkaPlan(ODA.rihtim);
          const k=document.createElement('canvas'); k.width=320; k.height=200; const kg=k.getContext('2d'); kg.drawImage(bg,0,0); ODA.rihtim.on(kg, 3.2);
          g.drawImage(k, 0, 22, 320, 156, 0, 0, 1024, 500);
          g.fillStyle='rgba(5,4,12,.55)'; g.fillRect(0,0,560,500);
          g.fillStyle='#000'; g.font='700 92px "Pixelify Sans"'; g.fillText('Kırmızı Yalı', 54, 236);
          g.fillStyle='#d0462a'; g.fillText('Kırmızı Yalı', 48, 230);
          g.fillStyle='#efe6d2'; g.font='40px VT323'; g.fillText('Boğaz\\'da bir yalı. Üç gece. Bir sır.', 52, 290);
          g.fillStyle='#d9a84a'; g.font='32px VT323'; g.fillText('Bir Mr. Anduv! yapımıdır.', 52, 340); }''')
        await pg.wait_for_timeout(300); await pg.locator('canvas').screenshot(path=str(R / 'assets/feature-graphic.png')); await pg.close()
        await b.close()
    srv.terminate()
asyncio.run(main())
