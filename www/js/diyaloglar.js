/* Kırmızı Yalı konuşmaları (veri). Çalıştırıcı: js/diyalog.js. Yeni konuşma: buraya düğüm ekle, araclar/ceviri/sozluk4.py'ye İngilizcesini yaz,
 * `node araclar/diyalog-denetim.js` ile denetle. Karakterler evren kitabıyla tutarlı; uydurma inanç, söz yok. */
window.KY_DIYALOG = {
  // İkinci gece, sofa: Rüstem Efendi'ye sorulacaklar (eşyaya göre değişen ipuçları)
  rustem2: {
    baslik: 'Rüstem Efendi',
    bas: 'giris',
    dugum: {
      giris: {
        s: '"Nur hanım bu bahçeyi çok severdi beyim. Gittiği günden beri bu kapı açılmadı. Bahçenin dibindeki hazireye sakın yalnız gitmeyin; orada bir Gulyabani dolanır."',
        sec: [
          { t: 'Nur hanım kimdi?', to: 'nur' },
          { t: 'Gulyabaniyi nasıl atlatırım?', to: 'gulyabani', if: '!F.kole' },
          { t: 'Bu iğneyi ne yapayım?', to: 'igne', if: "has('igne') && !F.kole" },
          { t: 'Hoşça kal.', to: 'veda' }
        ]
      },
      nur: { s: '"Paşamın kızıydı beyim. Erguvan açınca biri onu bekleyecekti. O gün bu kapı kapandı, bir daha da açılmadı."', next: 'baska' },
      gulyabani: { s: '"Helva... Hazirede helva kokusu duyan Gulyabani her şeyi unutur."', next: 'baska' },
      igne: { s: '"İğne mi? Gulyabaninin yakasına iğne batıran onu kendine köle edermiş derler beyim. Ama önce sırtını dönmesi gerek."', next: 'baska' },
      baska: {
        s: '"Başka bir şey var mı beyim?"',
        sec: [
          { t: 'Nur hanım kimdi?', to: 'nur' },
          { t: 'Gulyabaniyi nasıl atlatırım?', to: 'gulyabani', if: '!F.kole' },
          { t: 'Bu iğneyi ne yapayım?', to: 'igne', if: "has('igne') && !F.kole" },
          { t: 'Hoşça kal.', to: 'veda' }
        ]
      },
      veda: { son: 'Kâhya yine camdan bahçeye bakmaya döndü.' }
    }
  }
};
