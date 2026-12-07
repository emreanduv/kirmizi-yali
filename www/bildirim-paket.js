// Kırmızı Yalı: Boğaz'dan haberler (G109; çekirdek bildirim-ortak.js)
BildirimOrtak.kur({
  urun: 'kirmiziyali',
  dil: () => (window.DIL && DIL.kod) || 'tr',
  mesajlar: {
    tr: [
      ['Yalıda bir ışık yandı', 'Kimsenin oturmadığı üst katta bir lamba yanıp söndü. Sır hâlâ çözülmeyi bekliyor.'],
      ['Boğaz’da sis', 'Vapur düdüğü sisin içinden geldi. Kırmızı Yalı’nın kayıkhanesinde bir şey kıpırdıyor.'],
      ['Eski bir mektup', 'Konsolun çekmecesinden sararmış bir zarf düştü. Mühür kırılmamış.'],
      ['Saat on ikiyi vurdu', 'Sofadaki duvar saati yıllardır ilk kez çaldı. Gece yeniden başlıyor.'],
      ['Rıhtımda ayak sesleri', 'Bekçi, gece yarısı rıhtımda birini gördüğünü söylüyor. İz sürmenin vakti.'],
      ['Lodos esiyor', 'Yalının kepenkleri çarpıyor. Kapanmamış bir kapı var.'],
      ['Mahzen kapısı aralık', 'Kilitli olması gereken kapı bu sabah açık bulundu.']
    ],
    en: [
      ['A light in the mansion', 'A lamp flickered on the empty top floor. The secret still waits to be solved.'],
      ['Fog on the Bosphorus', 'A ferry horn sounded through the fog. Something is moving in the boathouse of the Red Mansion.'],
      ['An old letter', 'A yellowed envelope fell from the console drawer. The seal is unbroken.'],
      ['The clock struck twelve', 'The hall clock chimed for the first time in years. The night begins again.'],
      ['Footsteps on the quay', 'The watchman says he saw someone on the quay at midnight. Time to follow the trail.'],
      ['The southwester blows', 'The mansion’s shutters are banging. There is a door left open.'],
      ['The cellar door is ajar', 'The door that should be locked was found open this morning.']
    ]
  },
  ayarSatiri: '[data-a="oner"]',
  kayitAnahtari: /^kirmizi-yali/,
  renk: { zemin: '#1a0f12', yazi: '#f3e6e0', vurgu: '#c8453a' }
});
if (window.Vitrin) /* Vitrin (P06): Diğer oyunlarımız */ Vitrin.kur({ urun: 'kirmiziyali', dil: () => (window.DIL && DIL.kod) || 'tr', menuDugmesi: '#onerBtn', ayarSatiri: '[data-a="oner"]', renk: { zemin: '#1a0f12', yazi: '#f3e6e0', vurgu: '#c8453a' } });
if (window.TamSurum) /* Tam Sürüm (G70) */ TamSurum.kur({ urun: 'com.anduv.kirmiziyali.tamsurum', anahtar: 'kirmizi-yali-tam', dil: () => (window.DIL && DIL.kod) || 'tr', menuDugmesi: '#onerBtn', ayarSatiri: '[data-a="oner"]', goc: () => { try { const m = JSON.parse(localStorage.getItem('kirmizi-yali-v1') || '{}'); return (m.acik || 1) >= 2 || (m.sonraki || 0) >= 2; } catch (e) { return false; } }, yazi: { tr: { bolumSonu: 'Birinci Gece bitti, sabah oldu. İkinci ve Üçüncü Gece Tam Sürüm\'le açılır; defterin ve puanın kayıtlı.' }, en: { bolumSonu: 'The First Night is over and morning has come. The Second and Third Nights unlock with the Full Version; your notebook and score are saved.' } }, renk: { zemin: '#1a0f12', yazi: '#f3e6e0', vurgu: '#c8453a' } });
