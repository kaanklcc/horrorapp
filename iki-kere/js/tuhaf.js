// Tuhaflıklar: 2. bölümde bulunabilen yedi ayrıntı. Bulmak zorunlu değil; yedisini bulan, sabah sofrasında ekmeğin altını görür.
import { dil, T as TR, liste } from './dil.js';
import { THREE, $, V, F, G, W, S, t, ACT, snd, cam, can, until, wait, fly, say, near, loc, endStick, vel, toast, calm } from './core.js';

const K = W.kit, M = W.M, ekle = m => { W.scene.add(m); return m; }, grup = () => { const g = new THREE.Group(); g.visible = false; return ekle(g); };
const cizim = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g); g.filter = 'none'; const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x; };

// Düğün resmi: gelinin yüzü kazınmış
const resim = grup(); {
  K.box(.36, .46, .025, 0, 0, 0, M.dark, resim); const p = new THREE.Mesh(new THREE.PlaneGeometry(.3, .4), K.lam(0xffffff, cizim(192, 256, g => {
    g.fillStyle = '#a08d68'; g.fillRect(0, 0, 192, 256); const r = g.createRadialGradient(96, 120, 30, 96, 120, 150); r.addColorStop(0, 'rgba(255,240,205,.35)'); r.addColorStop(1, 'rgba(40,24,10,.65)'); g.fillStyle = r; g.fillRect(0, 0, 192, 256);
    g.fillStyle = '#2a2219'; g.beginPath(); g.moveTo(20, 256); g.quadraticCurveTo(24, 132, 62, 126); g.quadraticCurveTo(98, 132, 98, 256); g.fill(); g.fillStyle = '#d8cbb0'; g.fillRect(56, 130, 13, 60); g.fillStyle = '#c4aa80'; g.beginPath(); g.ellipse(62, 98, 17, 23, 0, 0, 7); g.fill(); g.fillStyle = '#241a10'; g.fillRect(42, 74, 40, 12); g.fillRect(51, 106, 22, 5); g.fillRect(53, 92, 5, 4); g.fillRect(66, 92, 5, 4);
    g.fillStyle = '#e6dcc4'; g.beginPath(); g.moveTo(92, 256); g.quadraticCurveTo(98, 140, 130, 132); g.quadraticCurveTo(168, 140, 176, 256); g.fill(); g.fillStyle = 'rgba(240,232,212,.95)'; g.beginPath(); g.moveTo(98, 200); g.quadraticCurveTo(100, 76, 130, 74); g.quadraticCurveTo(160, 76, 164, 200); g.fill(); g.fillStyle = '#c4aa80'; g.beginPath(); g.ellipse(130, 108, 16, 21, 0, 0, 7); g.fill();
    g.lineCap = 'round'; for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${i % 3 ? '244,238,222' : '20,10,4'},${.5 + Math.random() * .5})`; g.lineWidth = 1 + Math.random() * 3; const x = 130 + (Math.random() - .5) * 30, y = 108 + (Math.random() - .5) * 42, a = -.7 + Math.random() * .5 + (i % 2) * 1.5; g.beginPath(); g.moveTo(x - Math.cos(a) * 15, y - Math.sin(a) * 15); g.lineTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15); g.stroke(); }
  }))); p.position.z = .0135; resim.add(p); resim.position.set(-2.72, 1.42, 7.115); resim.rotation.set(0, Math.PI, .05);
}
// Yataktaki saman
const saman = grup(); for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, r = Math.random() ** .6, x = Math.cos(a) * r * .34, z = Math.sin(a) * r * .2, b = Math.random() * 3.14, l = .05 + Math.random() * .09, y = .6 + Math.random() * .035; const m = K.rod(.0028, [x - Math.cos(b) * l, y, z - Math.sin(b) * l], [x + Math.cos(b) * l, y + (Math.random() - .5) * .03, z + Math.sin(b) * l], M.straw, saman); m.castShadow = false; } saman.position.set(-3.45, 0, 6.52);
// Dolabın kapağına sıkışmış kumaş
const dolap = grup(); { K.box(.007, 1.72, .008, -2, .95, 3.802, M.black, dolap); for (const s of [-1, 1]) K.ball(.018, -2 + s * .06, 1.02, 3.815, M.brass, dolap); }
const kumas = (() => { const G0 = new THREE.PlaneGeometry(.17, .52, 8, 12), p = G0.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .085, y = p.getY(i); p.setXYZ(i, x * (1 - .35 * (y + .26)), y - x * .5, .006 + x * .16 + .012 * Math.sin(x * 60 + y * 9)); } G0.computeVertexNormals(); const m = new THREE.Mesh(G0, new THREE.MeshStandardMaterial({ color: 0x6a1013, roughness: .8, side: 2 })); m.castShadow = true; m.position.set(-2, .72, 3.806); dolap.add(m); return m; })();
// Ahırdaki tek tek çocuk ayakkabıları
const pabuc = grup(); [0x7a2a22, 0x2d4a63, 0x8a7434, 0x33302c, 0x9a8f7c].forEach((c, i) => { const g = new THREE.Group(), m = K.std(c, .85); K.box(.068, .02, .16, 0, .01, 0, M.black, g); K.box(.062, .022, .15, 0, .03, 0, m, g); K.ball(.033, 0, .034, .038, m, g, .97, 1, 1.35); K.cyl(.03, .032, .04, 0, .065, -.042, m, g, 14); K.cyl(.022, .022, .004, 0, .086, -.042, M.black, g, 12); g.position.set(-1.42 - i * .19, 0, -20.32 + (i % 2) * .03); g.rotation.y = Math.PI + (i * 37 % 11 - 5) * .05; pabuc.add(g); });
// Direğe kazınmış yazı
const direk = grup(); { const p = new THREE.Mesh(new THREE.PlaneGeometry(.15, .5), new THREE.MeshBasicMaterial({ color: 0x8a7450, transparent: true, depthWrite: false, map: cizim(96, 320, g => { g.lineCap = 'round'; const H = { A: [[20, 60, 46, 6], [46, 6, 74, 62], [31, 40, 64, 42]], N: [[22, 62, 24, 8], [24, 8, 70, 60], [70, 60, 72, 6]], E: [[26, 6, 24, 62], [26, 6, 68, 10], [25, 34, 58, 34], [24, 62, 70, 60]], M: [[18, 62, 24, 8], [24, 8, 46, 42], [46, 42, 68, 6], [68, 6, 74, 60]] }, soz = { tr: 'ANNE', fr: 'MAMAN' }[dil] || 'MAMA'; g.scale(1, 4 / soz.length); soz.split('').forEach((h, i) => { for (const [a, b, c, d] of H[h]) for (const [o, w, s] of [[2.5, 9, 'rgba(12,6,2,.9)'], [0, 5, 'rgba(222,186,130,.95)']]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(a + o, b + i * 78 + 5 + o); g.lineTo(c + o, d + i * 78 + 5 + o); g.stroke(); } }); }) })); direk.add(p); direk.position.set(-3, 1.16, -21.9125); }
// Sabah holde ıslak ayak izleri: parmaklar dış kapıya bakar
const iz = grup(); { const m = new THREE.MeshStandardMaterial({ transparent: true, roughness: .25, depthWrite: false, opacity: .85, map: cizim(96, 192, g => { g.filter = 'blur(1.5px)'; g.fillStyle = 'rgba(26,18,12,.92)'; g.beginPath(); g.ellipse(48, 152, 21, 29, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(53, 112, 14, 34, .06, 0, 7); g.fill(); g.beginPath(); g.ellipse(48, 72, 27, 25, -.15, 0, 7); g.fill(); [[24, 36, 9, 13], [40, 28, 7, 11], [54, 28, 6.5, 10], [66, 33, 6, 9], [77, 42, 5.5, 8]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }); }) }); for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.125, .25), m); p.rotation.set(-Math.PI / 2, 0, 0); p.scale.x = i % 2 ? 1 : -1; p.position.set((i % 2 ? .12 : -.12), .0165, .55 + i * .46); p.receiveShadow = true; iz.add(p); } m.side = 2; }

export const FARK = [
  { k: 'resim', cp: 'baba', r: 'e', yer: 'yatak odası', p: V(-2.72, 1.42, 7), d: 2.1, v: [V(-2.62, 1.2, 5.38), V(-2.72, 1.42, 7.1), 30], l: ['Annemle babamın düğün resmi.', 'Annemin yüzünü kazımışlar.'], s: 'Düğün resmi', g: resim },
  { k: 'saman', cp: 'baba', r: 'e', yer: 'yatak odası', p: V(-3.45, .66, 6.45), d: 1.9, v: [V(-3.4, 1.2, 5.38), V(-3.45, .6, 6.52), 46], l: ['Annemin yatağında saman var.', 'Ahırdan biri burada yatmış.'], s: 'Yataktaki saman', g: saman },
  { k: 'dolap', cp: 'baba', r: 'e', yer: 'yatak odası', p: V(-2, .8, 3.9), d: 1.9, v: [V(-1.95, 1.08, 4.85), V(-1.97, .78, 3.8), 40], l: ['Dolaba kırmızı bir kumaş sıkışmış.', 'Dolabın içinde biri var.'], s: 'Dolaptaki kumaş', g: dolap, fx: 'dolap' },
  { k: 'pabuc', cp: 'halay', r: 'b', yer: 'ahır', p: V(-1.8, .12, -20.4), d: 1.5, v: [V(-1.75, .98, -21.05), V(-1.8, .04, -20.32), 48], l: ['Küçük ayakkabılar. Hepsi tek.', 'Buraya başka çocuklar da gelmiş.'], s: 'Çocuk ayakkabıları', g: pabuc },
  { k: 'direk', cp: 'halay', r: 'b', yer: 'ahır', p: V(-3, 1.2, -21.86), d: 1.35, v: [V(-2.93, 1.16, -21.12), V(-3, 1.16, -21.91), 46], l: ['Direğe bıçakla “anne” yazmışlar.', 'Bu, babamın yazısı.'], s: 'Direkteki yazı', g: direk },
  { k: 'cizim', cp: 'sabah', r: 'c', yer: 'çocuk odası', p: V(2.95, 1.42, 4.34), d: 1.9, v: [V(2.92, 1.3, 5.7), V(2.92, 1.42, 4.28), 54], l: ['Resmimde dört kişi var.', 'Ben üç kişi çizmiştim.'], s: 'Duvardaki resmim' },
  { k: 'iz', cp: 'sabah', r: 'h', yer: 'hol', p: V(0, .06, 2.3), d: 1.7, v: [V(0, 1.12, 3.25), V(0, .02, 1.9), 60], l: ['Çıplak ayak izleri. Dış kapıya doğru gidiyor.', 'Ama onların ayakları ters. Yani biri içeri girmiş.'], s: 'Holdeki izler', g: iz },
];

export const farkKur = () => { for (const z of FARK) if (z.g) z.g.visible = S.cp === z.cp || (z.cp === 'baba' && S.cp === 'sandik'); kumas.visible = !S.iz?.includes('dolap'); kumas.scale.x = 1; };
export const farkSil = () => { for (const z of FARK) if (z.g) z.g.visible = false; };
export const hepsi = () => (S.iz || []).length >= FARK.length;
// Bitiş kartı
export const sonuc = () => { const L = S.iz || [], m = [...new Set(FARK.filter(x => !L.includes(x.k)).map(x => x.yer))]; return `<h2>Fark ettiklerin: ${L.length}/${FARK.length}</h2><p>${m.length ? TR`Göremediklerin: ${liste(m)}. Yedisini de bulursan sabah başka biter.` : 'Köydeki her tuhaflığı gördün.'}</p>`; };
const kaydet = k => { (S.iz ||= []).push(k); if (G.saved) { G.saved.iz = [...S.iz]; try { localStorage.setItem(G.key, JSON.stringify(G.saved)); } catch {} } };

async function bak(z) {
  if (F.iz || !can()) return; F.iz = true; F.busy = 'iz'; endStick(); vel.set(0, 0, 0); const p0 = cam.pos.clone(), y0 = cam.yaw, q0 = cam.pitch, yon = loc(z.p)[1]; kaydet(z.k);
  const zoom = (f, s) => { const a = cam.fov, t0 = t; until(() => { const k = Math.min(1, (t - t0) / s); cam.fov = a + (f - a) * k * k * (3 - 2 * k); return k >= 1; }); };
  snd.duck(1, .3); zoom(z.v[2], 1.2); await fly(z.v[0], z.v[1], 1.25); snd.low(); await say(z.l[0], 'think', .2);
  if (z.fx === 'dolap') { snd.hush = 1.6; await wait(.8); snd.cloth(yon, 1); snd.sting(.6); cam.shake = calm ? 0 : .02; const t0 = t; await until(() => { const k = Math.min(1, (t - t0) / .28); kumas.scale.x = 1 - k; return k >= 1; }); kumas.visible = false; snd.scared(.9); snd.creak(yon, .16, 5); await wait(.6); }
  await say(z.l[1], 'think', .3); toast(`Fark ettiklerin: ${S.iz.length}/${FARK.length}`, 'iz'); zoom(76, .8); const b = fly(p0, null, .85); cam.turn = { y0: cam.yaw, p0: cam.pitch, y1: near(y0, cam.yaw), p1: q0, k: 0, s: .85 }; await b; F.iz = false; if (F.busy === 'iz') F.busy = false;
}
for (const z of FARK) ACT.push({ r: z.r, p: z.p, d: z.d, l: 'Buna bak', iz: 1, k: z.k, on: () => S.ch === 2 && S.cp === z.cp && !F.iz && !F.sus && !F.tok && !!$('goal').textContent && !!S.iz && !S.iz.includes(z.k), do: () => bak(z) });
