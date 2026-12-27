/* Kırmızı Yalı — ses. Her şey Web Audio ile anlık üretilir; dosya yok. */
'use strict';
const SES = (() => {
  let AC = null, M = null, NB = null, amb = null, acik = true, basladi = false, sarkiBitis = 0;
  try { acik = localStorage.getItem('ky-ses') !== '0'; } catch (e) {}
  let sonraki = {};

  function init() {
    if (!basladi) return null;
    if (AC) return AC;
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(AC.destination);
    M = AC.createGain(); M.gain.value = acik ? 0.85 : 0; M.connect(comp);
    NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = AC.createBufferSource(); s.buffer = NB; s.loop = true;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.7;
    const gD = AC.createGain(), gR = AC.createGain(); gD.gain.value = 0; gR.gain.value = 0;
    s.connect(lp); lp.connect(gD); gD.connect(M); s.connect(bp); bp.connect(gR); gR.connect(M); s.start();
    amb = { gD, gR, bp };
    return AC;
  }
  // Uygulamadan çıkıp dönünce motor ölü kalırsa sıfırdan kurulsun
  window.SesKurtarici && SesKurtarici.yenidenKur(() => { AC = null; amb = null; });

  function baslat() { basladi = true; const a = init(); if (a && a.state !== 'running') a.resume().catch(() => {}); }
  function ac(v) { acik = v; try { if (!window.__silindi) localStorage.setItem('ky-ses', v ? '1' : '0'); } catch (e) {} if (init()) M.gain.setTargetAtTime(v ? 0.85 : 0, AC.currentTime, 0.05); }
  const ok = () => { const a = init(); return a && a.state === 'running'; };
  // Ayarlar › Müzik / Ses efektleri ayrı ayrı kapanır (ortak ses-ayar.js, G150): şarkı ve kanun açılışı müzik, gerisi efekt
  let muzikCal = false;
  const izin = () => !window.SesAyar || (muzikCal ? SesAyar.muzik() : SesAyar.efekt());

  function ton(tip, f0, f1, sure, v, gec = 0, filtre = 0, tipF = 'lowpass') {
    if (!ok() || !izin()) return;
    const t = AC.currentTime + gec, o = AC.createOscillator(), g = AC.createGain();
    o.type = tip; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + sure);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.04, sure / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    let n = o; if (filtre) { const f = AC.createBiquadFilter(); f.type = tipF; f.frequency.value = filtre; o.connect(f); n = f; }
    n.connect(g); g.connect(M); o.start(t); o.stop(t + sure + 0.05);
  }
  function gurultu(sure, v, tipF, frek, gec = 0, q = 1, atak = 0.01) {
    if (!ok() || !izin()) return;
    const t = AC.currentTime + gec, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = NB; s.loop = true; f.type = tipF; f.frequency.value = frek; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + atak); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    s.connect(f); f.connect(g); g.connect(M); s.start(t, Math.random()); s.stop(t + sure + 0.05);
  }
  function kanun(f, gec, v = 0.12, sure = 0.9) { ton('triangle', f, 0, sure, v, gec, 2600); ton('sine', f * 2, 0, sure * 0.5, v * 0.3, gec); }

  const efekt = {
    al() { ton('square', 660, 990, 0.09, 0.05); ton('square', 990, 1320, 0.09, 0.04, 0.08); },
    kapi() { ton('sawtooth', 95, 55, 0.8, 0.07, 0, 700); gurultu(0.5, 0.03, 'bandpass', 300, 0.1, 3); },
    miyav() { ton('triangle', 620, 880, 0.15, 0.1); ton('triangle', 880, 520, 0.35, 0.1, 0.15); },
    marti() { for (let i = 0; i < 3; i++) ton('sine', 2300 - i * 120, 1300, 0.2, 0.04, i * 0.24); },
    vapur(v = 0.08) { if (!ok()) return; const t = AC.currentTime;
      [110, 139].forEach(f => { const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter();
        o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 520;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.25); g.gain.setValueAtTime(v, t + 1.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
        o.connect(lp); lp.connect(g); g.connect(M); o.start(t); o.stop(t + 2.5); }); },
    horoz() { if (!ok()) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), bp = AC.createBiquadFilter();
      o.type = 'sawtooth'; bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 3;
      [[0, 520], [0.15, 760], [0.35, 900], [0.7, 860], [1.1, 600]].forEach(([d, f]) => o.frequency.linearRampToValueAtTime(f, t + d));
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.08); g.gain.setValueAtTime(0.16, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
      o.connect(bp); bp.connect(g); g.connect(M); o.start(t); o.stop(t + 1.3); },
    kibrit() { gurultu(0.18, 0.12, 'highpass', 2500, 0, 1, 0.005); gurultu(0.6, 0.06, 'lowpass', 900, 0.12, 1, 0.05); },
    hayalet() { ton('sine', 300, 180, 1.6, 0.05, 0, 0); ton('sine', 303, 182, 1.6, 0.05, 0.05); gurultu(1.4, 0.03, 'bandpass', 600, 0, 2, 0.4); },
    homurti() { ton('sawtooth', 70, 50, 0.9, 0.12, 0, 260); gurultu(0.8, 0.08, 'lowpass', 300, 0, 1, 0.05); },
    olum() { ton('square', 300, 80, 0.9, 0.08); ton('square', 200, 60, 1.1, 0.06, 0.2); },
    cark() { for (let i = 0; i < 12; i++) { ton('sine', 523, 0, 1.2, 0.06, i * 0.42); ton('sine', 1046, 0, 0.6, 0.02, i * 0.42); } },
    kurma() { for (let i = 0; i < 8; i++) gurultu(0.05, 0.07, 'highpass', 3000, i * 0.11, 1, 0.003); },
    su() { gurultu(0.6, 0.1, 'lowpass', 1200, 0, 1, 0.01); ton('sine', 300, 120, 0.3, 0.05); },
    damla() { const f = 900 + Math.random() * 700; ton('sine', f, f * 0.55, 0.18, 0.05); },
    cam() { for (let i = 0; i < 9; i++) ton('triangle', 1800 + Math.random() * 2600, 0, 0.3 + Math.random() * 0.4, 0.04, i * 0.03); gurultu(0.6, 0.08, 'highpass', 3500); },
    guvercin() { for (let i = 0; i < 3; i++) ton('sine', 330, 260, 0.28, 0.05, i * 0.33, 900); },
    kanat() { for (let i = 0; i < 6; i++) gurultu(0.07, 0.07, 'bandpass', 1500, i * 0.07, 1, 0.005); },
    baykus() { ton('sine', 420, 380, 0.35, 0.04); ton('sine', 400, 360, 0.6, 0.04, 0.5); },
    ates() { gurultu(1.5, 0.06, 'bandpass', 900, 0, 0.8, 0.3); for (let i = 0; i < 10; i++) gurultu(0.03, 0.05, 'highpass', 4000, Math.random() * 1.4, 1, 0.002); },
    kazi() { for (let i = 0; i < 3; i++) gurultu(0.22, 0.09, 'bandpass', 500, i * 0.35, 1.5, 0.02); },
    tas() { ton('sawtooth', 60, 40, 1.2, 0.08, 0, 300); gurultu(1.1, 0.08, 'lowpass', 400, 0, 1, 0.1); },
    zincir() { for (let i = 0; i < 7; i++) ton('triangle', 2200 + i * 90, 0, 0.12, 0.04, i * 0.08); },
    sayfa() { gurultu(0.25, 0.06, 'highpass', 2000, 0, 1, 0.02); },
    kilit() { ton('square', 1200, 0, 0.05, 0.05); ton('square', 900, 0, 0.08, 0.05, 0.1); },
    ruzgar() { gurultu(2.2, 0.06, 'bandpass', 500, 0, 0.5, 0.8); }
  };

  // Hicaz havasında, kendi bestemiz: "Paşama" plağı
  function sarki(v = 1) {
    if (!ok() || (window.SesAyar && !SesAyar.muzik())) { sarkiBitis = performance.now() / 1000 + 9; return 9; }
    const N = { D: 293.66, Eb: 311.13, Fs: 369.99, G: 392, A: 440, Bb: 466.16, C: 523.25, D5: 587.33 };
    const mel = [['A', 1], ['Bb', .5], ['A', .5], ['G', 1], ['Fs', 1], ['G', .5], ['Fs', .5], ['Eb', 1], ['D', 2],
      ['D', .5], ['Eb', .5], ['Fs', 1], ['G', 1], ['A', 1], ['Bb', .5], ['C', .5], ['Bb', 1], ['A', 2],
      ['G', .5], ['A', .5], ['Bb', .5], ['A', .5], ['G', 1], ['Fs', .5], ['Eb', .5], ['Fs', 1], ['G', 1], ['Fs', .5], ['Eb', .5], ['D', 3]];
    const b = 0.32; let t = AC.currentTime + 0.3;
    mel.forEach(([n, l]) => {
      const o = AC.createOscillator(), g = AC.createGain(), vb = AC.createOscillator(), vg = AC.createGain(), lp = AC.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = N[n]; vb.frequency.value = 5.5; vg.gain.value = 4; vb.connect(vg); vg.connect(o.frequency);
      lp.type = 'lowpass'; lp.frequency.value = 1800;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13 * v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + l * b * 1.1);
      o.connect(lp); lp.connect(g); g.connect(M); o.start(t); vb.start(t); o.stop(t + l * b * 1.2); vb.stop(t + l * b * 1.2); t += l * b;
    });
    const top = t - AC.currentTime;
    const s = AC.createBufferSource(), hp = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = NB; s.loop = true; hp.type = 'highpass'; hp.frequency.value = 3000; g.gain.value = 0.022;
    s.connect(hp); hp.connect(g); g.connect(M); s.start(); s.stop(AC.currentTime + top + 0.5);
    sarkiBitis = performance.now() / 1000 + top;
    return top;
  }
  // Başlık ekranı için kısa kanun açılışı
  function acilis() { const n = [293.66, 311.13, 369.99, 392, 440, 392, 369.99, 311.13, 293.66]; muzikCal = true; try { n.forEach((f, i) => kanun(f, i * 0.28, 0.1)); kanun(146.83, 0, 0.08, 2.6); } finally { muzikCal = false; } }

  const PROFIL = { // derin dalga, rüzgâr
    deniz: [0.3, 0.02], ic: [0.05, 0.015], kayik: [0.22, 0.01], bahce: [0.06, 0.05], hamam: [0.02, 0.01],
    sarnic: [0.04, 0.01], cati: [0.03, 0.07], sessiz: [0, 0], sabah: [0.25, 0.01]
  };
  function ortam(t, profil, sabah) {
    if (!ok() || !amb) return;
    const p = window.SesAyar && !SesAyar.efekt() ? PROFIL.sessiz : (PROFIL[profil] || PROFIL.ic);
    amb.gD.gain.setTargetAtTime(p[0] * (0.6 + 0.4 * Math.sin(t * 0.7)), AC.currentTime, 0.3);
    amb.gR.gain.setTargetAtTime(p[1] * (0.5 + 0.5 * Math.sin(t * 0.23)), AC.currentTime, 0.5);
    const zaman = (k, a, b) => { if (!sonraki[k]) sonraki[k] = t + a * Math.random(); if (t > sonraki[k]) { sonraki[k] = t + a + Math.random() * b; return true; } return false; };
    if (profil === 'deniz' || profil === 'sabah') { if (zaman('vapur', 18, 14)) efekt.vapur(0.08); if (zaman('marti', 6, 8)) efekt.marti(); }
    if (profil === 'ic' && zaman('vapur', 24, 14) && !sabah) efekt.vapur(0.025);
    if (profil === 'kayik' && zaman('damla', 1.5, 3)) efekt.damla();
    if (profil === 'bahce') { if (zaman('cir', 0.4, 0.6)) { for (let i = 0; i < 3; i++) ton('sine', 4200 + Math.random() * 300, 0, 0.04, 0.012, i * 0.06); } if (zaman('baykus', 9, 10)) efekt.baykus(); }
    if (profil === 'hamam' && zaman('damla', 0.8, 2)) efekt.damla();
    if (profil === 'sarnic' && zaman('damla', 0.6, 1.6)) efekt.damla();
    if (profil === 'cati' && zaman('guv', 5, 6)) efekt.guvercin();
  }
  return { baslat, ac, acikMi: () => acik, efekt, sarki, acilis, ortam, sarkiCaliyor: () => performance.now() / 1000 < sarkiBitis };
})();
