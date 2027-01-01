// Ana menü: açılış, kapı seçimi, bölüm seçimi, ayarlar, oyunları açıp kapatma
import { buildSahne } from './sahne.js';
import { buildSound } from '../iki-kere/js/sound.js';
import { dil, t, T, cevir, metin, dilSec, dilSatiri } from './dil.js';
import { OYUN, AYAR, tamAd, durum, yaz, ham, ayarYaz, ayarOku, sonOyun, sonYaz, sifirla } from './kayit.js';

const $ = id => document.getElementById(id), stage = $('stage'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, bekle = s => new Promise(r => setTimeout(r, s * 1000));
{ const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); $('grain').style.backgroundImage = `url(${c.toDataURL()})`; }

// ---------- Ses: ilk dokunuşta açılır, oyun açılınca yerini oyunun sesine bırakır
let ctx = null, snd = null, oyunCtx = null, sessiz = null; const AC = window.AudioContext || window.webkitAudioContext;
const yeniCtx = () => { try { const c = new AC(); c.resume?.().catch(() => {}); return c; } catch { return null; } };
function sesAc() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  // Eski iPhone'larda sessiz tuşu sesi kesmesin: arkada sessiz bir medya döner
  if (!sessiz && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)))) try { const n = 4000, b = new DataView(new ArrayBuffer(44 + n)), w = (o, x) => [...x].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, 'data'); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128); sessiz = new Audio(URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }))); sessiz.loop = true; } catch {}
  sessiz?.play().catch(() => {}); if (!AC || (ctx && ctx.state !== 'closed')) { ctx?.resume?.(); return; }
  ctx = yeniCtx(); if (!ctx) return; snd = buildSound(); snd.start(ctx); snd.mute(!AYAR.ses);
}
function sesKapat() { const c = ctx; ctx = snd = null; c?.close?.().catch(() => {}); }
const ses = f => { if (snd && ctx?.state === 'running') f(snd); };
const uyan = () => { if (document.hidden) return; if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); if (oyunCtx && hal !== 'oyun' && oyunCtx.state === 'suspended') oyunCtx.resume().catch(() => {}); sessiz?.play().catch(() => {}); };
for (const n of ['pointerup', 'touchend', 'keydown']) addEventListener(n, uyan, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { ctx?.suspend?.(); sessiz?.pause(); } else uyan(); });

// ---------- Sahne ve görüntü
let hal = 'acilis', aktif = true, secili = -1, bolum = 0, mesgul = false, oran = Math.min(devicePixelRatio || 1, 2);
const sahne = (() => { try { return buildSahne($('c'), { calm }); } catch (e) { metin($('yipucu'), 'Bu cihaz oyunun 3D görüntüsünü açamadı.'); metin($('basla'), 'Tarayıcını güncelleyip yeniden dene'); throw e; } })(), PARLAK = [1.05, 1.4, 1.9]; ilerle(.5);
function parlak() { sahne.renderer.toneMappingExposure = PARLAK[AYAR.light] ?? 1.4; }
function boyut() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h || !aktif) return; stage.style.setProperty('--w', w + 'px'); sahne.renderer.setPixelRatio(oran); sahne.renderer.setSize(w, h, false); sahne.boyut(w, h); sahne.guncelle(0); yerles(); }
new ResizeObserver(boyut).observe(stage); parlak();
function ilerle(k) { $('esik').style.setProperty('--yk', k); }

// ---------- Kapıların üstündeki düğmeler
const dugme = OYUN.map((o, i) => { const b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('small'); n.innerHTML = o.ad.join('<br>'); cevir(n); b.append(n, s); b.onclick = () => { if (!mesgul) hikaye(i); }; b.onpointerenter = b.onpointerdown = b.onfocus = () => { sahne.vurgu = i; }; b.onpointerleave = b.onpointerup = b.onpointercancel = b.onblur = () => { if (sahne.vurgu === i) sahne.vurgu = -1; }; $('kapilar').append(b); return b; });
function yerles() { if (sahne.sec !== -1 || sahne.cam.k < 1) return; const w = stage.clientWidth, h = stage.clientHeight, A = [0, 1, 2].map(i => sahne.alan(i)), alt = Math.max(...A.map(a => a.b)) * h; A.forEach((a, i) => { const c = (a.l + a.r) / 2 * w, g = w * .32, t = a.t * h - 8; Object.assign(dugme[i].style, { left: Math.max(3, Math.min(w - g - 3, c - g / 2)) + 'px', width: g + 'px', top: t + 'px', height: alt - t + w * .107 + 44 + 'px' }); }); }
const kisa = (o, d) => d.tamam ? 'Bitti' : d.yarim[0] || d.yarim[1] ? 'Yarıda' : d.bitti[0] ? 'Bölüm 2 bekliyor' : '';
function yenile() {
  OYUN.forEach((o, i) => { const d = durum(i), s = dugme[i].querySelector('small'), k = kisa(o, d); metin(s, k || (o.bolum[1].yakinda ? '1 bölüm' : '2 bölüm')); s.className = k && !d.tamam ? 'dur' : ''; dugme[i].setAttribute('aria-label', `${t(tamAd(o))}, ${s.textContent}`); });
  const p = oneri(); metin($('devam').querySelector('b'), p.bas); $('devam').querySelector('span').textContent = p.alt; $('devam').onclick = () => { if (mesgul) return; oyna(p.i, p.b, p.yeni); };
  metin($('sesAc'), AYAR.ses ? 'Ses açık' : 'Ses kapalı');
}
// Büyük düğme her zaman bir sonraki doğru adımı gösterir
function oneri() {
  const D = OYUN.map((_, i) => durum(i)), son = sonOyun(), ad = (i, b, yer) => yer ? T`${tamAd(OYUN[i])}, Bölüm ${b + 1}: ${yer}` : T`${tamAd(OYUN[i])}, Bölüm ${b + 1}`;
  const yarim = [son?.i, 0, 1, 2].find(i => i !== undefined && i >= 0 && (D[i].yarim[0] || D[i].yarim[1])); if (yarim !== undefined) { const b = son?.i === yarim && D[yarim].yarim[son.b] ? son.b : D[yarim].yarim[1] ? 1 : 0; return { i: yarim, b, bas: 'Devam et', alt: ad(yarim, b, D[yarim].yarim[b]) }; }
  const iki = [son?.i, 0, 1, 2].find(i => i !== undefined && D[i].bitti[0] && !D[i].bitti[1] && !OYUN[i].bolum[1].yakinda); if (iki !== undefined) return { i: iki, b: 1, yeni: true, bas: 'Bölüm 2’ye geç', alt: T`${tamAd(OYUN[iki])}: ${OYUN[iki].bolum[1].ad}` };
  const ilk = D.findIndex(d => !d.basladi); if (ilk >= 0) return { i: ilk, b: 0, yeni: true, bas: ilk ? 'Sıradaki hikâye' : 'Başla', alt: ad(ilk, 0) };
  return { i: 0, b: 0, yeni: true, bas: 'Yeniden oyna', alt: ad(0, 0) };
}

// ---------- Ekranlar
function ekran(h) { hal = h; $('ana').hidden = h !== 'ana'; $('hik').hidden = h !== 'hik'; $('yuk').hidden = h !== 'yuk' && h !== 'acilis'; stage.className = h === 'hik' || h === 'gec' ? 'hik' : h === 'yuk' ? 'yuk' : ''; }
async function anaMenu(s = 1) { const onceki = secili; ekran('ana'); secili = -1; yenile(); $('ana').style.opacity = 0; ses(x => { x.step(.2, 0, 0, 1); x.festAt?.(.02, .6, 200); }); if (s) sahne.titre(3); await sahne.git(-1, calm ? 0 : s); sahne.guncelle(0); yerles(); if (klavye) dugme[onceki]?.focus({ preventScroll: true }); belir($('ana')); olay.k = sahne.t + 2; }
const belir = (e, s = .45) => { e.style.opacity = 1; e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: s * 1000, easing: 'ease-out' }); };
function hikaye(i, s = 1.05) {
  if (olay.yan) yansi(false); sahne.vurgu = -1; const ayni = secili === i; secili = i; const o = OYUN[i], d = durum(i); bolum = d.sirada; ekran('hik'); olay.k = sahne.t + 2.4; olay.n = 0;
  metin($('had'), tamAd(o)); metin($('kanca'), o.kanca);
  $('bol').replaceChildren(...o.bolum.map((b, k) => { const e = document.createElement('button'), n = document.createElement('i'), t = document.createElement('div'), m = document.createElement('em'), u = document.createElement('span'), a = document.createElement('b'); metin(u, `Bölüm ${k + 1}`); metin(a, b.ad); t.append(u, a); metin(m, b.yakinda ? 'Yakında' : d.yarim[k] || (d.bitti[k] ? 'Bitti' : `${b.dk} dakika`)); m.className = d.yarim[k] ? 'dur' : ''; e.setAttribute('role', 'radio'); e.disabled = !!b.yakinda; e.append(n, t, m); e.onclick = () => { bolum = k; ses(x => x.tick(.25, 0)); sec(); }; return e; }));
  const s2 = []; if (o.iz) s2.push(`${t('Tuhaflıklar')} <b>${d.iz}/${o.iz}</b>`); if (o.son) s2.push(`${t('Sonlar')} <b>${d.son}/${o.son}</b>`); $('sayac').innerHTML = d.basladi ? s2.join(' &nbsp;·&nbsp; ') : '';
  function sec() { [...$('bol').children].forEach((e, k) => e.setAttribute('aria-checked', k === bolum)); const y = d.yarim[bolum]; metin($('oyna'), y ? 'Devam et' : bolum && !d.bitti[0] ? 'Yine de Bölüm 2’yi oyna' : d.bitti[bolum] ? 'Yeniden oyna' : 'Oyna'); $('bastan').hidden = !y; }
  sec(); $('oyna').onclick = () => { if (!mesgul) oyna(i, bolum, !d.yarim[bolum]); }; $('bastan').onclick = () => { if (!mesgul) oyna(i, bolum, true); };
  if (klavye) $('oyna').focus({ preventScroll: true }); belir($('hik'), .5); if (!ayni) { ses(x => { x.cloth(0, .35); x.step(.26, (i - 1) * .4, 0, i !== 2); }); if (s) sahne.titre(2); } return sahne.git(i, calm ? 0 : s);
}
$('geri').onclick = () => { if (!mesgul) anaMenu(); }; $('sol').onclick = () => { if (!mesgul) hikaye((secili + 2) % 3); }; $('sag').onclick = () => { if (!mesgul) hikaye((secili + 1) % 3); };
{ let x0 = null, y0 = 0; const h = $('hik'); h.style.pointerEvents = 'auto'; h.addEventListener('pointerdown', e => { x0 = e.target.closest('button,input') ? null : e.clientX; y0 = e.clientY; }); h.addEventListener('pointerup', e => { if (x0 === null || mesgul) return; const d = e.clientX - x0; if (Math.abs(d) > 44 && Math.abs(d) > Math.abs(e.clientY - y0) * 1.3) hikaye((secili + (d < 0 ? 1 : 2)) % 3); x0 = null; }); }
let klavye = false; addEventListener('pointerdown', () => { klavye = false; }, true); addEventListener('keydown', () => { klavye = true; }, true);
addEventListener('keydown', e => { if (e.key === 'Tab' || e.target.closest?.('.diller')) return; if (hal === 'acilis' && !$('basla').disabled) return giris(); if (!$('ayar').hidden) { if (e.key === 'Escape') ayar(false); return; } if (mesgul) return; if (hal === 'hik') { if (e.key === 'Escape') anaMenu(); if (e.key === 'ArrowLeft') hikaye((secili + 2) % 3); if (e.key === 'ArrowRight') hikaye((secili + 1) % 3); } });

// ---------- Dil: seçilince her yazı yerinde değişir, oyunlar da bu dilde açılır. Adın içindeki | aralık kalmış kapıdır
const AD = { tr: ['Kapıy|', 'Açma'], en: ['Don’t', 'Open |t'], de: ['N|cht', 'aufmachen'], fr: ['N’ouvre', 'pas|'], nl: ['N|et', 'opendoen'] };
function logo() { [...$('logo').children].forEach((e, i) => { const [a, b] = AD[dil][i].split('|'), k = document.createElement('i'); k.id = 'aralik'; e.replaceChildren(a, ...(b === undefined ? [] : [k, b])); }); }
const dilleriCiz = () => { for (const k of ['dilAcilis', 'dilAyar']) $(k).replaceChildren(...dilSatiri(dilDegistir).children); };
async function dilDegistir(k) { await dilSec(k); document.title = t('Kapıyı Açma'); for (const b of dugme) cevir(b); cevir(document.body); logo(); dilleriCiz(); yenile(); sahne.dilCiz(); ses(x => x.tick(.25, 0)); if (!$('ayar').hidden) ayar(true); }
logo(); dilleriCiz();

// ---------- Ayarlar: üç oyunda ortak
function ayar(v) {
  $('ayar').hidden = !v; stage.classList.toggle('ayarli', v); if (!v) { yenile(); $('ayarAc').focus?.({ preventScroll: true }); return; } const S = $('sil'); S.className = 'ikinci'; metin(S, 'Bütün ilerlemeyi sil'); dilleriCiz();
  const L = [['ses', 'Ses', ['Kapalı', 'Açık']], ['look', 'Bakış hızı', ['Yavaş', 'Normal', 'Hızlı']], ['light', 'Parlaklık', ['Koyu', 'Normal', 'Aydınlık']], ['vib', 'Titreşim', ['Kapalı', 'Açık']]]; if (document.fullscreenEnabled) L.push(['tam', 'Tam ekran', ['Kapalı', 'Açık']]);
  const ciz = () => $('aset').replaceChildren(...L.map(([k, l, o]) => { const d = document.createElement('div'), s = document.createElement('span'), g = document.createElement('div'); d.className = 'set'; metin(s, l); g.className = 'seg'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', t(l)); const v = k === 'tam' ? (document.fullscreenElement ? 1 : 0) : AYAR[k]; o.forEach((x, i) => { const b = document.createElement('button'); metin(b, x); b.setAttribute('aria-pressed', v === i); b.onclick = async () => { if (k === 'tam') { try { i ? await document.documentElement.requestFullscreen() : await document.exitFullscreen(); } catch {} } else { AYAR[k] = i; ayarYaz(); parlak(); snd?.mute(!AYAR.ses); if (k === 'vib' && i) navigator.vibrate?.(60); } ses(x => x.tick(.25, 0)); ciz(); }; g.append(b); }); d.append(s, g); return d; })); ciz(); $('akapat').focus?.({ preventScroll: true });
  let em = 0; S.onclick = () => { if (!em) { em = 1; metin(S, 'Emin misin? Silmek için bir daha bas'); S.className = 'ikinci emin'; setTimeout(() => { if (em === 1) { em = 0; metin(S, 'Bütün ilerlemeyi sil'); S.className = 'ikinci'; } }, 4000); return; } em = 2; sifirla(); metin(S, 'Silindi'); S.className = 'ikinci'; };
}
$('ayarAc').onclick = () => ayar(true); $('akapat').onclick = () => ayar(false); $('sesAc').onclick = () => { AYAR.ses = AYAR.ses ? 0 : 1; ayarYaz(); snd?.mute(!AYAR.ses); yenile(); };

// ---------- Menü yaşar: ayaklar gezinir, kapı çalınır, lamba titrer
const olay = { k: 4, tit: 5, y: 17, n: 0, son: -1, yan: false }, PAN = [-.65, 0, .65];
const yuru = (i, dur, s = 3.2) => { const y = sahne.ayak(i, dur, s), n = dur ? 3 : 6, ar = dur ? s * .3 / 3 : s / 6.5; for (let q = 0; q < n; q++) setTimeout(() => { if (hal === 'ana' || hal === 'hik') ses(x => i === 1 ? x.slipper(.26, PAN[i] + y * (.3 - q * .1)) : x.step(i === 2 ? .2 : .3, PAN[i] + y * (.3 - q * .1), 0, i === 0)); }, q * ar * 1000 + 120); if (dur) setTimeout(() => { for (let q = 0; q < 3; q++) setTimeout(() => ses(x => i === 1 ? x.slipper(.22, PAN[i]) : x.step(.22, PAN[i], 0, i === 0)), q * 260); }, s * 820); };
const kolla = i => { const k = sahne.kapi[i], v = i === 2 ? .35 : -.4; k.kolH = 3; k.kolT = v; ses(x => x.lock(.5)); setTimeout(() => { if (hal === 'ana' || hal === 'hik') { k.kolT = 0; k.kolH = 9; ses(x => x.lock(.35)); } }, 1300); }; // biri kolu yokluyor
const cal = (i, n, v) => { sahne.vur(i, 1); ses(x => x.knock(n, PAN[i] * (hal === 'hik' ? .3 : 1), v, .3)); for (let q = 1; q < n; q++) setTimeout(() => sahne.vur(i, 1), q * 300); };
// Koridorda kimse yok ama ıslak zeminde biri duruyor
const yansi = v => { if (!sahne.yansi(2, v)) return; olay.yan = v; if (v) { sahne.titre(3); ses(x => { x.tube(.2); x.whisper(0, .07); }); setTimeout(() => { if (olay.yan) { sahne.titre(4); ses(x => x.tube(.25)); yansi(false); } }, 4200); } };
function yasam(dt) {
  const t = sahne.t; if (hal !== 'ana' && hal !== 'hik') return; if (hal === 'ana' && t > olay.y && sahne.cam.k >= 1 && $('ayar').hidden) { olay.y = t + 26 + Math.random() * 16; yansi(true); } if (t > olay.tit) { olay.tit = t + 5 + Math.random() * 7; sahne.titre(4 + Math.random() * 4 | 0); ses(x => { x.tube(.16); if (Math.random() < .5) x.tube(.1); }); }
  if (t < olay.k || !$('ayar').hidden) return; const yakin = hal === 'hik', i = yakin ? secili : (() => { let q; do q = Math.random() * 3 | 0; while (q === olay.son); return olay.son = q; })(); olay.n++;
  if (yakin) { const n = olay.n % 3; olay.k = t + 7 + Math.random() * 3;
    if (i === 0) { yuru(0, true, 5.4); if (n === 1) { setTimeout(() => { if (hal === 'hik' && secili === 0) { sahne.kapi[0].karanlik = 2.2; ses(x => x.mbreath?.(.5, 0)); } }, 1700); } else if (n === 2) { setTimeout(() => { if (hal === 'hik' && secili === 0) kolla(0); }, 1900); } else setTimeout(() => { if (hal === 'hik' && secili === 0) cal(0, 3, .75); }, 1900); }
    if (i === 1) { yuru(1, n !== 1, n !== 1 ? 5.2 : 3.4); sahne.sall = .5; ses(x => x.keys(-.3, .22)); if (n === 2) setTimeout(() => { if (hal === 'hik' && secili === 1) { ses(x => x.cough(.1, .4)); kolla(1); } }, 2300); }
    if (i === 2) { if (n === 1) { yuru(2, true, 5.2); setTimeout(() => ses(x => x.whisper(0, .13)), 1900); } else if (n === 2) { cal(2, 2, .7); } else yuru(2, false, 3); } }
  else { olay.k = t + 4.5 + Math.random() * 3.5; const r = Math.random(); if (r < .62) yuru(i, false, 2.8 + Math.random()); else if (r < .84) cal(i, 2 + (Math.random() * 2 | 0), .5); else { yuru(i, true, 4.6); if (i === 0) setTimeout(() => { sahne.kapi[0].karanlik = 1.5; }, 1600); if (i === 1) sahne.sall = .5; } }
}

// ---------- Oyunu aç
let cer = null, cerI = 0, hazirEt = null, ogut = 0, ilerledi = false, hataGoster = null;
async function oyna(i, b, yeni) {
  if (mesgul) return; mesgul = true; if (olay.yan) yansi(false); sonYaz(i, b); oyunCtx = AC ? yeniCtx() : null; // dokunuşun içinde açılmalı: iPhone sonradan izin vermez
  const gelen = sahne.kisiYukle(i).catch(() => {}); if (secili !== i || hal !== 'hik') { ekran('gec'); await sahne.git(i, calm ? 0 : .9); } else ekran('gec'); secili = i; await Promise.race([gelen, bekle(1)]); const m = sahne.goster(i); if (m) { m.smile = m.smileT = i === 1 ? .35 : .8; m.tilt = m.tiltT = i === 2 ? -.3 : .12; m.headDown = 0; }
  const k = sahne.kapi[i]; k.ayak = null; ses(x => x.lock(1.2)); k.kolT = i === 2 ? .5 : -.62; k.sondur = 1; if (i === 0) k.karanlik = 9; await bekle(.42); sahne.gucT = .3; sahne.ac(i, 1.3, .95); ses(x => { x.creak(0, .16, 15); x.low(); }); sahne.git(i, calm ? 0 : 1.9, .55); await bekle(1.05); sahne.yuzK = 2.4; ses(x => x.whisper(0, .1)); await bekle(.75);
  sahne.gucT = sahne.guc = sahne.yuzK = 0; ses(x => x.hit(.4)); await yukleEkrani(i, b); ac(i, b, yeni);
}
async function yukleEkrani(i, b) { const o = OYUN[i]; metin($('yust'), tamAd(o)); metin($('yad'), o.bolum[b].ad); metin($('yipucu'), ham('kapi-ilk') ? o.ipucu[ogut++ % o.ipucu.length] : 'Soldaki çubukla yürü, ekranı sürükleyerek etrafa bak.'); yaz('kapi-ilk', '1'); $('hata').hidden = true; ilerle(.03); ekran('yuk'); belir($('yuk'), .25); aktif = false; adimlar(); await bekle(.12); }
// Yüklenirken yaklaşan adımlar: hepsi baştan kurulur, sayfa meşgulken de çalar
function adimlar() { if (!snd || !ctx || !AYAR.ses) return; try { const g = ctx.createGain(); g.gain.value = 1; g.connect(ctx.destination); adimlar.g = g; const nb = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / ctx.sampleRate * 16); for (let q = 0; q < 12; q++) { const t = ctx.currentTime + .7 + q * .78, v = .03 + q * .012, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), k = ctx.createGain(), o = ctx.createOscillator(), h = ctx.createGain(); s.buffer = nb; f.type = 'lowpass'; f.frequency.value = 240 + q * 40; k.gain.value = v * 3; s.connect(f).connect(k).connect(g); s.start(t); o.frequency.setValueAtTime(74, t); o.frequency.exponentialRampToValueAtTime(36, t + .2); h.gain.setValueAtTime(.0001, t); h.gain.exponentialRampToValueAtTime(v * 3, t + .008); h.gain.exponentialRampToValueAtTime(.0001, t + .24); o.connect(h).connect(g); o.start(t); o.stop(t + .3); } } catch {} }
function ac(i, b, yeni) {
  cerI = i; const t0 = performance.now(); cer?.remove(); KAPI.git = { b: b + 1, yeni: !!yeni }; cer = document.createElement('iframe'); cer.title = t(tamAd(OYUN[i])); cer.allow = 'autoplay; fullscreen; gyroscope; accelerometer'; cer.style.opacity = 0; cer.src = OYUN[i].yol + 'index.html'; $('oyun').hidden = false; $('oyun').style.visibility = 'hidden'; $('oyun').append(cer); const ben = cer;
  ilerledi = false; hataGoster = y => { if (cer === ben && hazirEt && $('hata').hidden) { clearTimeout(gec); $('hata').hidden = false; metin($('yipucu'), y); try { adimlar.g?.gain.setTargetAtTime(0, ctx.currentTime, .12); } catch {} } }; const gec = setTimeout(() => hataGoster('Açılması uzun sürdü. İnternet bağlantını kontrol et.'), 30000); cer.onload = () => setTimeout(() => { if (!ilerledi) hataGoster('Açılmadı. İnternet bağlantını kontrol et.'); }, 1200); $('tekrar').onclick = () => { clearTimeout(gec); $('hata').hidden = true; ac(i, b, yeni); }; $('vazgec').onclick = () => { clearTimeout(gec); don(); };
  hazirEt = async () => { clearTimeout(gec); hazirEt = null; ilerle(1); await bekle(Math.max(.35, 1.9 - (performance.now() - t0) / 1000)); if (cer !== ben) return new Promise(() => {}); try { adimlar.g?.gain.setTargetAtTime(0, ctx.currentTime, .12); } catch {} $('oyun').style.visibility = ''; cer.style.opacity = 1; $('oyun').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450 }); try { cer.contentWindow.focus(); } catch {} setTimeout(() => { if (cer === ben) { sesKapat(); sahne.renderer.setSize(2, 2, false); } }, 700); // oyundayken menü belleği bırakır
    hal = 'oyun'; mesgul = false; };
}
// Oyunların menüyle konuştuğu yer. Oyun aynı sayfanın içindeki çerçevede açılır
const KAPI = window.KAPI = {
  git: null, get dil() { return dil; }, ses: () => oyunCtx, get sessiz() { return !AYAR.ses; }, sesYaz(v) { ayarOku(); AYAR.ses = v ? 1 : 0; ayarYaz(); }, yukle(k) { ilerledi = true; ilerle(.03 + .97 * k); }, hata(y) { console.warn('oyun:', y); hataGoster?.('Bir şeyler ters gitti. Yeniden dener misin?'); }, hazir: () => hazirEt ? hazirEt() : Promise.resolve(), don: j => don(j),
  // Bir hikâye bitince önerilecek öbür hikâye
  sonraki() { const j = [1, 2].map(q => (cerI + q) % 3).find(q => !durum(q).tamam); return j === undefined ? null : { j, ad: tamAd(OYUN[j]) }; },
};
// ---------- Oyundan dön
async function don(j) {
  const i = j ?? cerI, eski = oyunCtx; oyunCtx = null; ayarOku(); sesKapat(); sesAc(); $('perde').style.opacity = 1; try { cer?.contentWindow?.game?.kapat?.(); } catch {} cer?.remove(); cer = null; hazirEt = null; $('oyun').hidden = true; try { eski?.close?.().catch(() => {}); } catch {}
  sahne.kapat(); for (const k of sahne.kapi) { k.kolT = 0; k.karanlik = 0; } parlak(); aktif = true; mesgul = false; boyut(); sahne.guc = sahne.gucT = 1; hikaye(i, 0); yenile(); sahne.guncelle(0); ses(x => { x.slam(.55); x.lock(.8); }); sahne.vur(i, 1); await bekle(.25); $('perde').style.opacity = 0; $('perde').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700 });
}

// ---------- Kare döngüsü
let last = 0, yavas = 0, sayi = 0;
function kare(ms) {
  requestAnimationFrame(kare); const raw = ms - last, dt = Math.min(.05, raw / 1000 || 0); last = ms; if (!aktif || document.hidden) return; yasam(dt); const L = sahne.guncelle(dt); $('logo').style.setProperty('--isik', hal === 'acilis' ? 1 : L.toFixed(3)); sahne.ciz();
  if (snd) { snd.tension = hal === 'gec' ? .5 : .1; snd.update(dt, sahne.t, { open: false, tv: [0, 0], tap: [0, 0] }); if (hal === 'ana' || hal === 'hik') snd.festAt(hal === 'hik' && secili === 2 ? .2 : .035, hal === 'hik' && secili === 2 ? .1 : .6, hal === 'hik' && secili === 2 ? 520 : 210); }
  if (raw < 130 && ++sayi > 40) { yavas = yavas * .95 + raw * .05; if (yavas > 40 && oran > 1) { oran = Math.max(1, oran * .8); yavas = 18; sayi = 0; boyut(); } }
}
// ---------- Açılış
async function giris() {
  if ($('basla').disabled || hal !== 'acilis') return; $('basla').disabled = true; sesAc(); sahne.guc = 0; sahne.gucT = 0; yenile(); $('yuk').style.pointerEvents = 'none'; await bekle(.05); ses(x => x.knock(3, 0, 1, .34)); $('esik').style.opacity = 0; $('yipucu').style.opacity = $('basla').style.opacity = $('uyari').style.opacity = 0; await bekle(1.25);
  hal = 'gec'; $('yuk').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500 }).onfinish = () => { $('yuk').hidden = true; for (const n of ['esik', 'yipucu', 'basla', 'uyari']) $(n).style.opacity = ''; $('yuk').style.pointerEvents = ''; }; await bekle(.85); sahne.gucT = sahne.guc = 1; if (calm || !sahne.kisi?.[0]) { sahne.titre(8); ses(x => { x.tube(.4); x.low(); }); await bekle(.6); } else { $('logo').style.visibility = 'hidden'; sahne.tit = [[.13, .8, () => ses(x => x.tube(.4))], [.42, 0], [.24, 1, () => { sahne.siluet(true); ses(x => { x.tube(.3); x.hit(.5); }); }], [.62, 0, () => { sahne.siluet(false); $('logo').style.visibility = ''; }], [.07, .8, () => ses(x => { x.tube(.4); x.low(); })], [.06, .1], [.05, .7], [.09, .2]]; await bekle(1.69); } ekran('ana'); belir($('ana'), .7); olay.k = sahne.t + 2.2; olay.tit = sahne.t + 6; olay.y = sahne.t + 15; onyukle().then(async () => { for (const q of [0, 1, 2]) { await bekle(1.2); while (hal !== 'ana' && hal !== 'hik') await bekle(1); await sahne.kisiYukle(q).catch(() => {}); } });
}
$('yuk').onclick = () => { if (hal === 'acilis') giris(); };
// Oyun dosyalarını boşta önceden indir: kapı açılınca beklenmesin
async function onyukle() { for (const o of OYUN) try { const h = await (await fetch(o.yol + 'index.html')).text(); for (const m of h.matchAll(/(?:modulepreload|stylesheet)" href="([^"]+)"/g)) if (!/^https?:/.test(m[1])) await fetch(o.yol + m[1], { priority: 'low' }).then(r => r.arrayBuffer()); } catch {} }
async function hazirla() {
  for (const w of ['500', '600', '800', 'italic 500']) document.fonts?.load(w + ' 20px "Barlow Condensed"', 'aığşİäöüßéèêçœ’')?.catch(() => {}); boyut(); ilerle(.7); try { await sahne.renderer.compileAsync(sahne.scene, sahne.camera); } catch {} if (!calm) try { await sahne.kisiYukle(0); } catch {} sahne.guc = sahne.gucT = 1; sahne.guncelle(0); sahne.ciz(); ilerle(1); requestAnimationFrame(kare); $('basla').disabled = false; metin($('basla'), 'Başlamak için dokun');
}
{ const q = matchMedia('(orientation:landscape) and (max-height:480px)'); q.onchange = () => { if (q.matches && hal === 'oyun') cer?.contentWindow?.game?.hold?.(true); }; } // yan çevrilince oyun durur
window.menu = { sahne, get hal() { return hal; }, get secili() { return secili; }, get mesgul() { return mesgul; }, get snd() { return snd; }, get ctx() { return ctx; }, get oyunCtx() { return oyunCtx; }, get cer() { return cer; }, giris, hikaye, anaMenu, oyna, don, ayar, olay, yuru, cal, oneri, durum };
hazirla();
