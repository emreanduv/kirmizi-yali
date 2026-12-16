# Kırmızı Yalı

<!-- mr-anduv:bas -->
> **Boğaz'da bir yalıda geçen, üç gecelik dokun-ilerle piksel macera oyunu. iOS ve Android.**
>
> [Gizlilik](https://emreanduv.github.io/kirmizi-yali/) · [Bütün oyunlarımız](https://emreanduv.github.io/)
>
> Fiyat: 1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm), reklamsız. *Bir Mr. Anduv! yapımıdır.*
<!-- mr-anduv:son -->

Boğaz'da bir yalıda geçen, üç gecelik dokun-ilerle pixel macera oyunu (iOS + Android, Capacitor). Bir Mr. Anduv! yapımıdır.

- `www/` → oyunun kendisi. `js/motor.js` motor, `js/ses.js` ses, `js/gece1-3.js` geceler, `fonts/` yerel yazı tipleri (OFL)
- `www/js/rehber.js` → oyuncu rehberi (ilk karşılaşmada ipucu), Nasıl Oynanır, Ayarlar: puan ver (`@capacitor-community/in-app-review`), arkadaşına öner (`@capacitor/share`), bize yaz, verilerimi sil. App Store kimliği bilinince içindeki `APP_STORE_ID` doldurulur.
- `HIKAYE.md` → hikâye ve bulmaca kitabı
- `assets/` → ikon, açılış ekranı, Google Play öne çıkan görsel (`python3 araclar/gorseller.py` ile üretilir, sonra `npm run ikonlar`)
- `store/` → mağaza metinleri, form cevapları, ekran görüntüleri
- `.github/workflows/` → iOS'u App Store Connect'e (TestFlight) yükler, Android `.aab` paketini `builds` dalına koyar

## Yeni sürüm
1. `www/` içinde değişikliği yap.
2. iOS: Actions → "iOS (App Store Connect / TestFlight)" → sürüm adını artır. Depoda `ASC_KEY_P8` sırrı olmalı.
3. Android: Actions → "Android (Google Play paketi)" → `builds` dalındaki imzasız `.aab`'yi Mac'teki `imza-anahtari/kirmiziyali-upload.jks` ile imzala, Play Console'a yükle.
