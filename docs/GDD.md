# Kırmızı Yalı — Oyun Tasarım Belgesi (GDD)

**Version:** 1.0 · **Updated:** 2026-12-06 · [Features](#feature-index) · [Decisions](#decisions) · [Change log](#change-log)

Tek sayfa: oyun bütün olarak. Kurallar önce evrendedir (emreanduv/emreanduv-tamga-yolu `evren/`), bu belge oyuna özgü olanı tutar. Sayılar koddadır; burada yalnız özet.

## Summary
Nermin rıhtımdaki kırmızı yalıya girip çıkmadı; Cemil üç gece boyunca yalının on beş odasında eşya toplar, bulmaca çözer, Karakoncolos ve Gulyabani'den kurtulur. Mektuplar defterde birikir, sır parça parça açılır.

| | |
|---|---|
| Genre and camera | Dokun-ilerle piksel macera ve bulmaca |
| Audience | Her yaş, gündelik oyuncu; Türkçe + İngilizce |
| Platforms and input | iOS, Android, (Steam, Quest uygun olanlarda) · Dokunmatik; WASD ile yürüme, E/Boşluk etkileşim |
| Session | Gece 30–60 dk; üç gece |
| Engine | Web (tuval) + Capacitor; ayrıca `unity/` ve `unreal/` iskeleti (G115) |
| Scope | Yayında / yayına hazırlanıyor; 1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm) |
| References | Klasik dokun-ilerle macera oyunları |

## Pillars
1. **Her oda bir bulmaca.** Eşya doğru yerde kullanılır; mantık adil.
2. **Gece Boğaz'ı.** Atmosfer: vapur, köprü ışığı, kendi müziği.
3. **Masal, korku değil.** Hafif ürperti; komik ölümler.

## Core loop
```
bak → eşya topla → birleştir/kullan → oda açılır → mektup → sonraki gece
```

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Üç gece | implemented | MVP | 15 oda | — |
| Envanter | implemented | MVP | Eşya birleştirme | — |
| Mektup defteri | implemented | MVP | Hikâye parçaları | — |
| Diyaloglar | implemented | MVP | Ink biçiminde veri dosyası (G119) | — |
| Dil sorusu ve rehber | implemented | MVP | İlk açılışta dil; ilk karşılaşmada ipucu kartı; Nasıl Oynanır (Standart 1-2, 9) | — |
| Puan, paylaş, bize yaz, verilerimi sil | implemented | MVP | Test geri bildirim standardı (Standart 3-6) | — |
| Ses koruyucu, ekran uyanık, kayıt eşitleme, bildirim | implemented | MVP | Ortak çekirdek dosyalar (G75, G84, G90, G109) | — |
| Oyun hissi (his.js) | idea | later | Yumuşak sarsıntı, vuruş duraklaması (G117) | — |

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-06 | Fiyat: ücretsiz indirme + ilk bölüm sonunda oyun içinde tek seferlik Tam Sürüm 1,99 $ | Peşin ücret; reklam | Önce dene, sonra al; reklamsız kalır (Emre, 17 ve 30 Kas 2026) | Tam Sürüm, mağaza |
| D-002 | 2026-12-06 | Mr. Anduv! evreninde yaşar: Türk / Türk-İslam kaynağı, ortak karakterler, 1923 ve imza | Bağımsız tema | Her ürün ötekinin kapısı (EVREN.md) | İçerik, metin, çizim |
| D-003 | 2026-12-06 | Önce evren ve kurallarımız, sonra yardımcılar (ChatGPT, Gemini, gamedev tarifleri) | — | HUKUK.md 15. madde | Bütün işler |

## Open questions
- **Risks:** Test geri bildirimi gelince bu belgede ilgili satır güncellenir.

## Change log
**1.0 (2026-12-06):** ilk tek sayfalık belge, mağaza metni ve koddan (gamedev game-docs, G118).
