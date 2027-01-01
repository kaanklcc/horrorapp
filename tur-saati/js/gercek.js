// Gerçek kayıtlar: nefes, kapı, ayak sesi. Hepsi ses/sesler.mp3 içinde yan yana durur, parça yerleri js/harita.js'de.
// Dosya inmezse ya da açılmazsa sound.js'deki üretilmiş sesler çalmaya devam eder. Kaynaklar: ses/kaynaklar.md
import H from './harita.js';
const kis = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a);

// S: sound.js'in sesleri. yol(): {out, wet, bg}. ton: çığlığın perdesi (1 kadın, .7 erkek), nef: nefesin, gic: gıcırtının şiddeti
export function gercekSesler(S, yol, { ton = 1, nef = 1, gic = 1 } = {}) {
  let C = null, buf = null, kay = 0, ev = null, ruz = null, sonNefes = -9, sonAdim = -9; const son = {}, grup = {};
  const ham = fetch(new URL('../ses/sesler.mp3', import.meta.url)).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); S.indi = ham;

  // ad: parça, v: şiddet, rate: hız, bas: parçanın içinden başlangıç, sn: en uzun süre, lp: uzaklık boğukluğu, g: aynı ağızdan iki ses çıkmasın
  function cal(ad, { v = 1, pan = 0, delay = 0, rate = 1, j = .04, bas = 0, sn = 99, send = .3, lp = 0, gir = .004, cik = .05, g = '', to, at } = {}) {
    const L = H.h[ad]; if (!buf || !L) return false; let i = Math.random() * L.length | 0; if (L.length > 1 && i === son[ad]) i = (i + 1) % L.length; son[ad] = i;
    const { out, wet } = yol(), [o, d] = L[i], t = at ?? C.currentTime + delay, s = C.createBufferSource(), k = C.createGain(), p = C.createStereoPanner(); rate *= rnd(1 - j, 1 + j); const uz = Math.min(sn, (d - bas) / rate);
    s.buffer = buf; s.playbackRate.value = rate; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + gir); k.gain.setValueAtTime(v, Math.max(t + gir, t + uz - cik)); k.gain.linearRampToValueAtTime(0, t + uz);
    let n = s; if (lp && lp < 14000) { const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; n = n.connect(f); } n.connect(k); p.pan.value = kis(pan, -1, 1);
    if (to) k.connect(to); else { k.connect(p); p.connect(out); if (send) { const w = C.createGain(); w.gain.value = send; p.connect(w).connect(wet); } }
    if (g) { const e = grup[g]; if (e && e.bit > t) { e.k.gain.cancelScheduledValues(t); e.k.gain.setTargetAtTime(0, t, .03); } grup[g] = { k, bit: t + uz }; }
    s.start(t, Math.max(0, o + kay + bas), uz * rate + .02); return uz;
  }
  // Uzaktaki ses kısık değil boğuk da gelir; yaklaştıkça açılır, yankısı azalır
  const uzak = (v, a, b) => { const k = kis((v - a) / (b - a), 0, 1); return { lp: 700 + 13500 * k * k, send: .75 - .5 * k }; };
  const sar = (ad, f) => { const y = S[ad]; if (y) S[ad] = (...a) => buf ? f(y, ...a) : y(...a); };
  const say = (n, gap, f) => { for (let i = 0; i < n; i++) f(i * gap + rnd(0, .015), i); };

  // ---------- Nefes
  sar('mbreath', (y, v = .4, pan = 0) => { const t = C.currentTime, ara = t - sonNefes; sonNefes = t; S.duck(2, .3); const g = v * nef * (.55 + .7 * kis((v - .15) / .55, 0, 1)), o = { pan, g: 'adam', j: .05, ...uzak(v, .15, .7) }; ara < 1.3 ? cal('nefesKisa', { ...o, v: g * 1.2, rate: 1.1 }) : cal('nefes', { ...o, v: g * 1.45 }); });
  sar('breath', (y, ic, v = 1) => cal(ic ? 'ic' : 'dis', { v: v * .5, send: .08, g: 'ben', j: .06 }));
  sar('scared', (y, v = 1) => cal('korku', { v: v * .9, send: .1, g: 'ben', j: .05 }));
  sar('gasp', () => cal('hih', { v: .95, send: .15, g: 'ben', rate: 1.05 }));

  // ---------- Ayak sesi
  sar('boot', (y, v = .6, pan = 0, tile) => {
    S.duck(.45, .2); const t = C.currentTime, kos = t - sonAdim < .32, o = { pan, j: .07, ...uzak(v, .2, .95) }; sonAdim = t;
    if (H.h.terlik) { cal('terlik', { ...o, v: v * 1.1, bas: .26, gir: .03 }); cal(kos ? 'botKos' : 'agirAdim', { ...o, v: v * 2, delay: kos ? 0 : .1, rate: .92 }); } // sürüyen terlik, arkasından ağır gövde
    else if (!H.h.bot) cal('agirAdim', { ...o, v: v * 2.2 });
    else cal(kos ? 'botKos' : !tile && Math.random() < .3 ? 'agirAdim' : 'bot', { ...o, v: v * 2.1, rate: tile ? 1.08 : .96 });
  });
  sar('bare', (y, v = .6, pan = 0, soil) => soil ? y(v, pan, soil) : (S.duck(.45, .2), cal('ciplak', { v: v * 1.9, pan, j: .1, ...uzak(v, .2, .95) }), Math.random() < .3 && cal('agirAdim', { v: v * .8, pan, j: .1, ...uzak(v, .2, 1.1) })));
  sar('slipper', (y, v = .5, pan = 0) => { S.duck(.5, .25); cal('terlik', { v: v * 2.4, pan, j: .06, ...uzak(v, .1, .7) }) || y(v, pan); });
  sar('step', (y, v = .2, pan = 0, wetS, tile, soil) => { if (wetS || tile || soil || !cal(H.h.adim ? 'adim' : 'ciplak', { v: v * .8 * rnd(.8, 1.1), pan, j: .12, send: .3, lp: 5200 })) return y(v, pan, wetS, tile, soil); if (Math.random() < .1) S.creak(pan, .035, 4); });
  sar('above', (y, v = .3) => cal('ust', { v: v * 1.6, pan: rnd(-.4, .4), send: .5, lp: 1800, g: 'ust' }));

  // ---------- Kapı
  sar('creak', (y, pan = 0, v = .06, n = 11) => { const [, d] = H.h.gicirti[0], sn = n * .088 + .12, r = n > 8 ? .86 : 1.06; cal('gicirti', { v: v * 3.4 * gic, pan, rate: r, j: .1, sn, bas: Math.random() * Math.max(0, d - sn * r * 1.12), gir: .03, cik: .09, send: .5 }); });
  S.demirKapi = (pan = 0, v = .2) => { S.duck(2, .3); cal('demirKapi', { v: v * 3.5, pan, rate: .82, send: .6, g: 'demir' }) || S.creak(pan, v, 16); };
  sar('knock', (y, n = 3, pan = 0, v = .8, gap = .27) => { S.duck(n * gap + .25, .4); say(n, gap, d => cal('tik', { v: v * 1.15, pan, delay: d, rate: 1.1, j: .05, send: .45 })); });
  sar('pound', (y, n = 3, pan = 0, v = 1, gap = .36) => { S.duck(n * gap + .7, .1); say(n, gap, d => { const q = v * rnd(.9, 1.08); cal('yumruk', { v: q * 1.9, pan, delay: d, j: .06, send: .45 }); cal('kol', { v: q * .32, pan, delay: d + .03, sn: .32, cik: .2, send: .4 }); }); });
  sar('rattle', (y, pan = 0, v = .3) => { S.duck(1.1, .12); cal('kol', { v: v * 2, pan, j: .07, send: .4, g: 'kol' }); });
  sar('slam', (y, v = 1) => { S.duck(1, .12); cal('carpma', { v: v * 2, j: .06, send: .5 }); });
  S.cizik = S.nail; // cama ve demire sürten tırnak: üretilmiş tiz ses
  sar('nail', (y, pan = 0, v = .3) => { S.duck(2.6, .1); say(3, .84, d => cal('tirmik', { v: v * 1.35, pan, delay: d, j: .1, send: .35 })); });

  // ---------- Korkutma
  sar('scream', (y, pan = 0, v = 1, low) => { y(pan, v * .7, low); cal('ciglik', { v: v * 2.3, pan, rate: low ? .58 + .08 * ton : ton, j: .09, bas: .22, sn: low ? 1.15 : 1.5, gir: .02, cik: .5, send: .55, g: 'ciglik' }); });
  sar('kemik', (y, n = 4, pan = 0, v = 1) => { y(n, pan, v * .45); let d = 0; for (let i = 0; i < n; i++) { cal('kemik', { v: v * rnd(.9, 1.6), pan, delay: d, j: .16, send: .3 }); d += rnd(.035, .1); } });
  S.demir = (v = 1) => { S.onhit?.(.8); cal('demir', { v: v * 1.7, send: .5 }) || S.dip(v); };
  if (H.h.davul) sar('drum', (y, v = 1) => cal('davul', { v: v * 1.3, send: .3, j: .03 })); sar('dog', (y, pan = 0, v = .4) => { S.duck(1.6, .5); cal('kopek', { v: v * 1.8, pan, send: .45, g: 'kopek' }) || y(pan, v); });

  // ---------- Ortam: evin uğultusu ve rüzgâr. Gerilim arttıkça ev yaklaşır, sessizlik anında ikisi de susar
  const dongu = ad => { const L = H.h[ad]; if (!L) return null; const [o, d] = L[0], s = C.createBufferSource(), g = C.createGain(), f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0; s.buffer = buf; s.loop = true; s.loopStart = o + kay; s.loopEnd = o + kay + d; s.connect(f).connect(g).connect(yol().bg); s.start(0, o + kay + Math.random() * d); return { g, f }; };
  const eskiU = S.update; S.update = (dt, t, o) => {
    eskiU(dt, t, o); if (!buf) return; const n = C.currentTime, h = (S.hush > 0 ? .03 : 1) * (S.day ? .25 : 1), T = S.tension, a = S.hush > 0 ? .12 : .6;
    if (ev) { ev.g.gain.setTargetAtTime((.2 + .85 * T) * (o.open && ruz ? .35 : 1) * h * (1 - .5 * S.focus), n, a); ev.f.frequency.setTargetAtTime(420 + 1500 * T, n, .6); }
    if (ruz) { ruz.g.gain.setTargetAtTime((o.open ? .9 : .28) * (.6 + .4 * Math.sin(t * .31)) * h, n, a); ruz.f.frequency.setTargetAtTime(o.open ? 3200 : 650, n, .5); }
  };
  const eskiB = S.start; S.start = (...a) => {
    eskiB(...a); if (C || !S.ctx) return; C = S.ctx;
    S.acildi = ham.then(b => b && new Promise((ok, no) => { const p = C.decodeAudioData(b.slice(0), ok, no); p?.catch?.(no); })).then(x => { if (!x) return false; const d = x.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .3) i++; kay = i / x.sampleRate - H.isaret; if (Math.abs(kay) > .2) kay = 0; buf = x; ev = dongu('ev'); ruz = dongu('ruzgar'); return true; }).catch(() => false);
  };
  S.gercek = () => !!buf; S.calKayit = cal; return S;
}
