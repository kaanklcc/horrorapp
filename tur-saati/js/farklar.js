// Binadaki farklar: oyuncu isterse yaklaşıp bakar. İlk turda dört, ikinci turda üç tane var. Dördünü bulan, Rıza Efendi'ye yeni bir soru sorabilir.
import { t as tr, T as TR, liste, dil, cizgiler } from './dil.js';
import { THREE, V, F, W, G, S, ACT, t, el, snd, man, riza, pl, camera, renderer, cam, calm, vel, goalEl, can, fly, until, wait, say, toast, near, loc, flicker, endStick } from './core.js';
import { boya } from './eller.js';
import { yumusat } from './bulanik.js';

const { sign, F1, speckle } = W.kit, tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---------- Adsız çerçeve: ilk turda boş, ikinci turda içinde sen varsın. İki fotoğraf, açılışta oyunun kendi koridorunda çekilir
const fr = W.portraits[3], fc = tuval(480, 630), ft = new THREE.CanvasTexture(fc), KARE = []; ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 4; fr.material.map = ft;
function resim(m) {
  const g = fc.getContext('2d'), w = 480, h = 630, b = g.createRadialGradient(w / 2, h * .45, 30, w / 2, h / 2, h * .75), k = KARE[m - 1]; b.addColorStop(0, '#5b4a33'); b.addColorStop(1, '#2a2015'); g.fillStyle = b; g.fillRect(0, 0, w, h);
  if (k) { g.fillStyle = '#cdbf98'; g.fillRect(40, 44, 400, 542); g.drawImage(k, 50, 54); } else { g.fillStyle = 'rgba(170,146,104,.28)'; g.fillRect(50, 54, 380, 522); }
  g.fillStyle = '#b39d6f'; for (const [x, y, a, c] of [[34, 38, 1, 1], [446, 38, -1, 1], [34, 592, 1, -1], [446, 592, -1, -1]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + a * 58, y); g.lineTo(x, y + c * 58); g.fill(); }
  g.strokeStyle = k ? 'rgba(235,215,165,.22)' : 'rgba(20,14,8,.4)'; for (let i = 0; i < 26; i++) { g.lineWidth = 1 + i % 3; g.beginPath(); g.moveTo(i * 47 % w, i * 83 % h); g.lineTo(i * 47 % w + i % 7 * 9 - 27, i * 83 % h + 40); g.stroke(); } speckle(g, w, 2500, .2); ft.needsUpdate = true;
}
// Ekrandaki kareyi soluk, kahverengi bir baskıya çevirir
function bas(src, soft) {
  const c = tuval(380, 522), g = c.getContext('2d', { willReadFrequently: true }), a = c.width / c.height, w = Math.min(src.width, src.height * a), h = w / a; g.drawImage(src, (src.width - w) / 2, (src.height - h) / 2, w, h, 0, 0, c.width, c.height); yumusat(c, soft); const I = g.getImageData(0, 0, c.width, c.height), d = I.data;
  for (let i = 0, n = 0; i < d.length; i += 4, n++) { const x = n % c.width / c.width - .5, y = (n / c.width | 0) / c.height - .5, v = Math.min(1, Math.max(0, (d[i] * .4 + d[i + 1] * .45 + d[i + 2] * .15) / 212 * (1 - 1.5 * (x * x + y * y)) + (Math.random() - .5) * .07)) ** .85; d[i] = 30 + v * 206; d[i + 1] = 22 + v * 186; d[i + 2] = 12 + v * 138; } g.putImageData(I, 0, 0); return c;
}
export function cek() {
  const k = camera, p0 = k.position.clone(), q0 = k.quaternion.clone(), f0 = k.fov, pw = W.power, mo = W.moon, key = man.key, kd = key.distance, kh = key.color.getHex(), lp = pl.position.clone(), lt = pl.target.position.clone(), eski = riza.coat, giysi = [];
  riza.g.traverse(m => { if (m.material === eski) giysi.push(m); }); giysi.forEach(m => { m.material = man.coat; });
  try {
    W.power = W.moon = 0; W.update(0, 0); k.position.set(.1, 1.5, 4.2); k.rotation.set(-.035, Math.PI, 0); k.fov = 56; k.updateProjectionMatrix(); k.updateMatrixWorld(true); riza.show(.4, 7.7, 0); riza.walk = 1; riza.torchOn = true; riza.update(1, .38);
    pl.position.copy(k.worldToLocal(V(.1, 1.2, 8.5))); pl.target.position.copy(k.worldToLocal(V(-.1, .7, 15))); pl.shadow.autoUpdate = true; key.distance = 14; key.color.setHex(0xfff2dc);
    const kare = (soft, isik) => { pl.intensity = 70; key.position.set(.45, 1.35, 4.3); key.intensity = isik; k.updateMatrixWorld(true); renderer.render(W.scene, k); return bas(renderer.domElement, soft); };
    KARE[0] = kare(.7, 7); man.show(-.13, 6.25, Math.PI); Object.assign(man, { look: k.position.clone(), smile: 1, smileT: 1, stare: 1, tilt: .22, tiltT: .22 }); man.update(1, 1); KARE[1] = kare(.8, 2.3);
  } catch (e) { console.warn(e); }
  giysi.forEach(m => { m.material = eski; }); riza.walk = 0; riza.hide(); Object.assign(man, { look: null, smile: .15, smileT: .15, tilt: 0, tiltT: 0 }); man.head.rotation.set(0, 0, 0); man.hide(); key.distance = kd; key.color.setHex(kh); pl.intensity = 0; pl.position.copy(lp); pl.target.position.copy(lt); W.power = pw; W.moon = mo; W.update(0, 0); k.position.copy(p0); k.quaternion.copy(q0); k.fov = f0; k.updateProjectionMatrix(); k.updateMatrixWorld(true);
}
sign(.3, .062, -1.132, 1.447, 12.3, Math.PI / 2, (g, w, h) => { g.fillStyle = '#b08f4a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(20,14,6,.7)'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#1a130a'; g.font = `700 ${h * .64}px ${F1}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tr('Gece bekçisi'), w / 2, h * .55, w * .9); }, { k: 320 });

// ---------- Banyo aynası: buğunun üstüne parmakla yazılmış
const ay = sign(.44, .6, -6.3165, 1.55, 16.5, Math.PI / 2, () => {}, { k: 256, alpha: 1 }); ay.renderOrder = 2; ay.material.depthWrite = false; ay.visible = false;
function ayna(m) {
  ay.visible = m > 0; if (!m) return; const c = ay.material.map.image, g = c.getContext('2d'), w = c.width, h = c.height; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(186,204,204,.78)'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${i % 2 ? '235,245,245' : '120,140,140'},.09)`; g.beginPath(); g.arc(i * 73 % w, i * 131 % h, 8 + i % 5 * 7, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'destination-out'; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.95)'; const L = (P, b = 15) => { g.lineWidth = b; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, akan = P => { for (const [x, y, l] of P) L([[x, y], [x + 1, y + l]], 4); };
  L([[62, 92], [84, 68], [84, 176]]); g.lineWidth = 15; g.beginPath(); g.arc(150, 94, 25, -2.5, 1.35); g.stroke(); g.beginPath(); g.arc(150, 146, 29, -1.45, 2.5); g.stroke(); akan([[84, 176, 56], [150, 175, 78], [126, 160, 40]]);
  if (m > 1 && dil !== 'tr') { const P = cizgiler({ de: 'DU', fr: 'TOI', nl: 'JIJ' }[dil] || 'YOU', dil === 'de' ? 82 : 66, 232, dil === 'de' ? 96 : 128, 52); P.forEach(p => L(p, 11)); akan(P.map(p => p.reduce((a, b) => b[1] > a[1] ? b : a)).slice(0, 3).map(([x, y], i) => [x, y, 28 + i * 5])); }
  else if (m > 1) { L([[92, 236], [70, 228], [60, 244], [90, 262], [82, 282], [58, 278]], 11); L([[142, 230], [112, 230], [112, 282], [142, 282]], 11); L([[112, 256], [136, 256]], 11); L([[164, 284], [164, 230], [198, 284], [198, 230]], 11); akan([[76, 282, 30], [128, 284, 38], [198, 284, 26]]); } ay.material.map.needsUpdate = true;
}

// ---------- Duran saatin altındaki kâğıt, duvardaki ıslak çizgi
sign(.2, .13, 3.6, 1.92, 6.432, Math.PI, (g, w, h) => { g.fillStyle = '#cfc3a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c1d15'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${h * .42}px ${F1}`; g.fillText(tr('KURMAYIN'), w / 2, h * .54, w * .9); speckle(g, w, 500, .2); }, { k: 256 });
const damla = sign(.07, .34, 6.3305, 1.325, 7.634, -Math.PI / 2, (g, w, h) => { g.clearRect(0, 0, w, h); g.lineCap = 'round'; for (const [x, y, l, b] of [[.5, .03, .36, .2], [.42, .3, .3, .07], [.58, .34, .52, .08], [.5, .36, .2, .06]]) { g.strokeStyle = 'rgba(150,16,12,.97)'; g.lineWidth = w * b; g.beginPath(); g.moveTo(w * x, h * y + w * b); g.lineTo(w * x, h * (y + l)); g.stroke(); } g.strokeStyle = 'rgba(255,160,140,.5)'; g.lineWidth = w * .03; g.beginPath(); g.moveTo(w * .46, h * .08); g.lineTo(w * .46, h * .32); g.stroke(); }, { k: 96, alpha: 1 }); damla.visible = false;

// ---------- Liste. k: kayıt adı, s: duraklatma ekranındaki cümle, yer: bitiş ekranında ipucu, v: [kamera, bakış, yakınlık]
const el1 = (a, P, N, U, pose) => ({ a, put: q => el.to(q, V(...P), V(...N), V(...U), pose) });
export const FARK = [
  { k: 'saat', tur: 1, r: 's', yer: 'salon', s: 'Salonda 03.31’de durmuş saat', p: V(3.6, 1.95, 6.3), d: 2.5, v: [V(3.6, 1.62, 5.25), V(3.6, 2.06, 6.42), 42], l: ['Salondaki saat 03.31’de durmuş.', 'Altındaki kâğıtta “Kurmayın” yazıyor.'], fx: 'tik' },
  { k: 'cerceve', tur: 1, r: 'h', yer: 'koridor', s: 'Koridorda “Gece bekçisi” yazan boş çerçeve', p: V(-1.1, 1.6, 12.3), d: 1.5, v: [V(-.36, 1.6, 12.3), V(-1.13, 1.63, 12.3), 50], l: ['Resimlerin altında hep bir isim ve bir yıl var. Burada yalnızca “Gece bekçisi” yazıyor.', 'Çerçeve boş. Sanki birini bekliyor.'], h: el1('L', [-1.124, 1.412, 12.35], [.35, 1, 0], [-1, .3, .1], 'goster') },
  { k: 'ayna', tur: 1, r: 'w', yer: 'banyo', s: 'Banyo aynasında kendi kendine çıkan yazı', p: V(-6.28, 1.5, 16.5), d: 1.7, v: [V(-5.62, 1.55, 16.42), V(-6.33, 1.5, 16.5), 52], l: ['Ayna buğulu. Biri parmağıyla “13” yazmış.', 'Altına bir kelime daha yazıldı. Oysa banyoda tek başımayım.'], fx: 'ayna', on: () => ay.visible },
  { k: 'takvim', tur: 1, r: 'h', yer: 'koridorun sonu', s: 'Takvimin arkasından sarkan zincir', p: V(-1.08, 1.12, 20.3), d: 1.5, v: [V(-.36, 1.42, 20.24), V(-1.1, 1.14, 20.32), 52], l: ['Takvimin arkasından bir zincir sarkıyor.', 'Çektim, gelmedi. Öbür ucu duvardaki bir şeye bağlı.'], h: el1('L', [-1.104, 1.052, 20.3], [1, .1, 0], [-.2, 1, .1], 'cimdik'), fx: 'zincir' },
  { k: 'bacak', tur: 2, r: 'A', yer: 'Oda 1', s: 'Kadri Bey’in yürüyen takma bacağı', p: V(-3.4, .75, 6.2), d: 2.3, v: [V(-3.05, 1.42, 7.55), V(-3.38, .5, 6.25), 56], l: ['Kadri Bey’in takma bacağı odanın ortasında duruyor. İlk turda yatağına dayalıydı.', 'Işık gidip geldi, bacak bana bir adım yaklaştı.'], fx: 'bacak' },
  { k: 'cizgi', tur: 2, r: 'B', yer: 'Oda 2', s: 'Oda 2’nin duvarındaki ıslak çizgi', p: V(6.26, 1.55, 7.64), d: 2.3, v: [V(5.62, 1.52, 8.12), V(6.33, 1.47, 7.62), 50], l: ['Biri duvara her gece on iki çizgi çekmiş, bir de ayrı kırmızı çizgi.', 'En yeni kırmızı çizgi ıslak. Parmağıma bulaştı.'], h: el1('R', [6.322, 1.435, 7.64], [-.35, 1, .2], [.82, .3, -.5], 'goster'), fx: 'boya' },
  { k: 'resim', tur: 2, r: 'h', yer: 'koridor', s: 'Boş çerçevede beliren fotoğraf', p: V(-1.1, 1.6, 12.3), d: 1.5, v: [V(-.36, 1.6, 12.3), V(-1.13, 1.66, 12.3), 50], l: ['Bekçi yazan çerçevede şimdi bir fotoğraf var. Arkadan çekilmiş. Bu benim.', 'Işık gidip geldi. Fotoğrafta arkamda biri daha var.'], fx: 'resim' },
];
const tur = () => S.cp === 'tur1' || S.cp === 'ara' ? 1 : S.cp === 'tur2' ? 2 : 0;
const kaydet = k => { S.iz.push(k); if (G.saved) { G.saved.iz = S.iz.slice(); try { localStorage.setItem(G.key, JSON.stringify(G.saved)); } catch {} } };

async function bak(z) {
  if (F.iz || !can()) return; F.iz = true; F.busy = 'iz'; endStick(); vel.set(0, 0, 0); const p0 = cam.pos.clone(), y0 = cam.yaw, q0 = cam.pitch, x = z.fx, yon = loc(z.p)[1]; kaydet(z.k);
  const zoom = (f, s) => { const a = cam.fov, t0 = t; until(() => { const k = Math.min(1, (t - t0) / s); cam.fov = a + (f - a) * k * k * (3 - 2 * k); return k >= 1; }); };
  snd.duck(1, .3); zoom(z.v[2], 1.2); F.close = .5; await fly(z.v[0], z.v[1], 1.25); if (z.h) { el.on(el[z.h.a], z.h.put, 4); wait(.5).then(() => x === 'zincir' && snd.chain(yon)); } snd.low(); await say(z.l[0], 'think', .2);
  if (x === 'tik') { snd.hush = 1.4; await wait(.7); snd.tick(.5, 0, 1); await wait(.5); snd.scared(.5); }
  if (x === 'zincir') { const t0 = t; until(() => { const k = Math.min(1, (t - t0) / 1.4); W.cal.rotation.z = calm ? 0 : .035 * Math.sin((t - t0) * 17) * (1 - k); return k >= 1; }); snd.chain(yon); await wait(.6); }
  if (x === 'ayna') { snd.hush = 1.8; await wait(.6); await flicker(4); ayna(2); snd.rub(0, .8); await wait(.35); snd.rub(0, .7); snd.sting(.5); snd.scared(.8); await wait(.7); }
  if (x === 'bacak') { snd.hush = 1.6; await wait(.6); W.flick = .02; snd.clunk(.5); await wait(.35); W.leg.position.x += .13; W.leg.position.z += .4; W.leg.rotation.y = .25; W.refresh(); snd.step(1, yon, false, true); await wait(.4); W.flick = 1; snd.tube(.4); snd.sting(.5); snd.scared(.9); await wait(.8); }
  if (x === 'boya') { boya.visible = true; snd.drip(yon, .4); await wait(.4); el.hop(el.R); el.on(el.R, q => el.to(q, cam.pos.clone().add(V(.365, -.085, -.21)), V(.82, .1, -.58), V(-.05, 1, .12), 'goster'), 6); boya.visible = true; await wait(.5); }
  if (x === 'resim') { snd.hush = 1.8; await wait(.7); W.flick = .02; snd.clunk(.5); await wait(.4); resim(2); W.flick = 1; snd.tube(.4); snd.sting(.6); snd.mbreath(.6, 0); await wait(.9); }
  await say(z.l[1], 'think', .25); el.off(5); toast(`Fark ettiklerin: ${S.iz.length}/${FARK.length}`, 'iz'); F.close = 0; zoom(76, .8); const b = fly(p0, null, .85); cam.turn = { y0: cam.yaw, p0: cam.pitch, y1: near(y0, cam.yaw), p1: q0, k: 0, s: .85 }; await b; F.iz = false; if (F.busy === 'iz') F.busy = false;
}
for (const z of FARK) ACT.push({ r: z.r, p: z.p, d: z.d, l: 'Buna bak', iz: 1, k: z.k, on: () => F.tour && z.tur === tur() && !F.quiet && !F.creep && !F.iz && !!goalEl.textContent && !!S.iz && !S.iz.includes(z.k) && (!z.on || z.on()), do: () => bak(z) });

// Sahnenin o anki hâli. a: 1 ilk tur, 2 ikinci tur ve sonrası
export const fark = {
  ayna,
  kur(a) { resim(a > 1 ? S.iz?.includes('resim') ? 2 : 1 : 0); ayna(0); damla.visible = a > 1; W.setLeg(a > 1 ? 1 : 0); W.cal.rotation.z = 0; },
  // Duraklatma ekranı
  liste: () => { const L = S.iz || []; return L.length ? `<li>Fark ettiklerin: ${L.length}/${FARK.length}</li>` + L.map(k => FARK.find(x => x.k === k)).filter(Boolean).map(x => `<li class="no">${x.s}</li>`).join('') : ''; },
  // Bitiş ekranı: kaç tane bulundu, kalanlar nerede
  sonuc: () => { const L = S.iz || [], m = [...new Set(FARK.filter(x => !L.includes(x.k)).map(x => x.yer))]; return `<h2>Fark ettiklerin: ${L.length}/${FARK.length}</h2><p><span>${m.length ? TR`Göremediklerin: ${liste(m)}.` : 'Binadaki her tuhaflığı gördün.'}</span> <span>${L.length >= 4 ? 'Bölüm 2’de Rıza Efendi’ye yeni bir soru sorabilirsin.' : 'Dördünü bulursan Bölüm 2’de Rıza Efendi’ye yeni bir soru sorabilirsin.'}</span></p>`; },
};
resim(0);
