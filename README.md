# Kırmızı Yalı

Boğaz'da bir yalıda geçen, üç gecelik dokun-ilerle pixel macera oyunu (iOS + Android, Capacitor). Bir Mr. Anduv! yapımıdır.

- `www/` → oyunun kendisi. `js/motor.js` motor, `js/ses.js` ses, `js/gece1-3.js` geceler, `fonts/` yerel yazı tipleri (OFL)
- `HIKAYE.md` → hikâye ve bulmaca kitabı
- `assets/` → ikon, açılış ekranı, Google Play öne çıkan görsel (`python3 araclar/gorseller.py` ile üretilir, sonra `npm run ikonlar`)
- `store/` → mağaza metinleri, form cevapları, ekran görüntüleri
- `.github/workflows/` → iOS'u App Store Connect'e (TestFlight) yükler, Android `.aab` paketini `builds` dalına koyar

## Yeni sürüm
1. `www/` içinde değişikliği yap.
2. iOS: Actions → "iOS (App Store Connect / TestFlight)" → sürüm adını artır. Depoda `ASC_KEY_P8` sırrı olmalı.
3. Android: Actions → "Android (Google Play paketi)" → `builds` dalındaki imzasız `.aab`'yi Mac'teki `imza-anahtari/kirmiziyali-upload.jks` ile imzala, Play Console'a yükle.
