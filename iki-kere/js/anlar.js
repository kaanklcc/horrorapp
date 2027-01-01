// Bu oyunun korku anları. Hiçbiri öbürüne benzemez: her birinin yeri, hareketi ve sesi ayrıdır
import { t as tr } from './dil.js';
import { $, V, W, G, THREE, cam, F, snd, hid, KO, cin, yenge, crowd, UP } from './core.js';
import { yum, hiz, kar } from './korku.js';
import { face } from './people.js';

const { an, ez, koy, bugu, bak, sars, titre, ek, yon } = KO, q = V(), n = V();
const kez = () => { const L = new Set(); return (s, t, f) => { const k = t + '' + f; if (s >= t && !L.has(k)) { L.add(k); f(); } }; };

// 1. bölüm, açılış: yatağın kenarından önce eli iner, sonra başı ters sarkar
export const yatakBasi = () => { const de = kez(), P = V(3.33, .25, 6.1); return an('yatak', { m: cin, sn: 1.75, renk: 0xd6dbe2, kur(a) { Object.assign(cin, { light: .5, smile: .1, smileT: .1 }); a.p.set(P.x, 1.2, P.z); a.roll = Math.PI; a.iy = .2; a.iz = .34; },
  kare(s, a) {
    de(s, 0, () => { snd.springs(.1, .7); }); de(s, .2, () => { snd.bare(1.3, .2); sars(.05); }); de(s, .8, () => { snd.kemik(5, 0, 1); snd.tiz(1, 900, 1500, .8); snd.demir(.9); snd.slam(1.1); snd.scream(0, .7); sars(.14); cin.scream = 1; cin.smileT = 1; });
    const e = hiz(s / .2); koy(0, q.set(3.5, .006 + .42 * (1 - e), 6.24), UP, n.set(.1, 0, 1), { poz: 'sal', dir: V(-.05, 1, -.22), boy: .5 }); const k = hiz((s - .8) / .1), sal = Math.exp(-Math.max(0, s - .9) * 3.4) * Math.sin((s - .9) * 13);
    a.p.y = kar(1.1, P.y, k) + .02 * sal * k; a.p.z = P.z + .1 * yum((s - 1.05) / .6); a.yaw = Math.atan2(cam.pos.x - a.p.x, cam.pos.z - a.p.z) + titre(s, .05) * k; a.roll = Math.PI + .16 * sal * k + titre(s + 1, .04) * k; bak(s < .8 ? q.set(3.5, .1, 6.2) : a.p, s < .8 ? .12 : .35); cam.fov += ((s < .8 ? 70 : 56) - cam.fov) * .2; } }); };

// Ahırın aralığı kararır, karanlıkta bir göz açılır
export const aralik = () => { const de = kez(); return an('aralik', { m: yenge, sn: 2.5, kes: .25, renk: 0xe8dcc0, kur(a) { Object.assign(yenge, { light: 0, smile: .1, smileT: .1 }); a.p.set(.42, 1.07, -20.17); a.kapak = .46; a.ix = 0; a.iy = -.05; a.iz = .15; a.goz = [.1, .5]; },
  kare(s, a) {
    const k = yum(s / .7); a.p.x = kar(.42, .034, k); a.p.z = -20.17 + .02 * k; bak(q.set(0, 1.09, -20.2), .12); cam.fov += (52 - cam.fov) * .06;
    de(s, 0, () => snd.cloth(.3, .4)); de(s, .75, () => snd.mbreath(.9, 0)); de(s, 1.55, () => { a.kapak = -.8; a.goz = 0; yenge.light = .13; snd.tiz(1.2, 2100, 1250, .5); snd.dip(1.3); snd.pound(1, 0, 1.3); sars(.09); }); if (s > 1.55) { yenge.light = .13 + .02 * titre(s); a.p.z = -20.15 + .045 * hiz((s - 1.55) / .12); a.yaw = titre(s, .03); }
    if (s > 1.95) { const e = hiz((s - 1.95) / .12); de(s, 1.95, () => { snd.nail(0, .6); snd.scream(0, .75, true); }); koy(1, q.set(-.034 + .03 * (1 - e), 1.1, -19.912), n.set(-1, 0, .1), V(0, .35, 1), { poz: 'kanca', dir: V(.1, -.3, -1), boy: .3, olc: .9 }); } } }); };

// Pencere: yüzü cama çarpar, burnu dudağı yassılır; avuçlar iki yanda, soluğu camı buğular
export const camYuz = () => { const de = kez(), G = 5.62, Z = 5.565; return an('cam', { m: cin, sn: 2.3, kes: .35, renk: 0xb9cde0, kur(a) { Object.assign(cin, { light: .34, smile: .5, smileT: .35 }); a.x0 = cam.pos.x; a.p.set(6.1, 1.36, Z); a.yaw = -Math.PI / 2; a.ix = -.24; a.iy = .1; a.iz = .17; },
  kare(s, a) {
    cam.pos.x = a.x0 - .1 * hiz((s - .06) / .3); const c = hiz(s / .07), kay = yum((s - .5) / 1.8), d = kar(.108, .08, yum((s - .07) / .3)); a.p.x = s < .07 ? kar(6.1, G + .115, c) : G + d * a.olc; a.p.y = 1.34 - .055 * kay; a.p.z = Z + .012 * Math.sin(s * 5); a.roll = .1 + .16 * kay + titre(s, .012);
    de(s, .05, () => { snd.camYuz(1.4); sars(.13); cin.scream = .75; }); if (s >= .07) ez(d); de(s, .34, () => { snd.palm(.3, 1.2); sars(.07); }); de(s, .52, () => { snd.palm(-.3, 1.3); sars(.07); snd.scream(0, .75); }); de(s, 1.2, () => { snd.cizik(0, .5); snd.mbreath(1, 0); });
    for (const [i, t0, z, y] of [[0, .34, .125, 1.36], [1, .52, -.125, 1.44]]) if (s > t0 - .06) { const e = hiz((s - t0 + .06) / .06); koy(i, q.set(G + .006 + .2 * (1 - e), y - .1 * kay, Z + z), n.set(1, 0, 0), V(0, 1, z * -.8), { dir: V(.6, -1, z * 1.6), boy: .4, olc: 1.05 }); }
    bugu.visible = true; bugu.position.set(G - .012, a.p.y - .1, a.p.z); bugu.rotation.set(0, -Math.PI / 2, s); bugu.scale.setScalar(.12 + .24 * yum((s - .3) / 1.6)); bugu.material.opacity = .55 * yum((s - .25) / 1) * (.75 + .25 * Math.sin(s * 7)); bak(q.set(G, a.p.y - .01, a.p.z), .3); cam.fov += (54 - cam.fov) * .25; } }); };

// Yatağın altından çekilmek: yüz de çığlık da yok, yalnız eli. Sessizce yakalar ve sürükler
export const surukle = () => { const de = kez(), P0 = V(), Y = V(2.7, .16, 5.2); return an('surukle', { m: cin, sn: 1.9, kara: true, sessiz: true, renk: 0xc9d2da, kur(a) { a.p.set(0, -40, 0); a.isik = V(); cin.light = .5; P0.copy(cam.pos); },
  kare(s, a) {
    const e = hiz(s / .16), k = s < .55 ? 0 : yum((s - .55) / 1.0) ** 1.4, c = V(-Math.sin(cam.yaw), 0, -Math.cos(cam.yaw)); de(s, .02, () => { snd.bare(1.4, 0); snd.gasp(); }); de(s, .16, () => { snd.dip(.6); snd.cloth(0, .8); sars(.05); }); de(s, .55, () => { snd.nail(-.2, .8); snd.springs(0, .7); snd.cloth(0, 1); snd.scared(1); });
    cam.pos.lerpVectors(P0, Y, k); cam.pos.y += .02 * Math.sin(s * 31) * (k > 0 && k < 1 ? KO.j : 0); if (k > 0) { sars(.05); cam.pitch = .05 + .1 * Math.sin(s * 9); }
    q.copy(cam.pos).addScaledVector(c, kar(.75, .2, e)); q.y = cam.pos.y + kar(.16, -.045, e); koy(0, q, V(-c.x * .2, 1, -c.z * .2), V(-c.x, -.12, -c.z), { poz: s < .16 ? 'sal' : 'kanca', dir: V(c.x, .45, c.z), boy: .75, olc: 1.25 }); a.isik.copy(cam.pos).addScaledVector(c, .1).setY(cam.pos.y + .3); cam.fov += (70 - cam.fov) * .2; } }); };

// Kucakta: başı gövdesi dönmeden arkaya döner
export const boyun = () => { const de = kez(), g = cin.g.position.clone(), B = V(g.x - .04, 1.6, g.z); return an('boyun', { m: cin, sn: 3.1, kara: true, renk: 0xe2d8c4, kur(a) { cin.dy = 0; cin.g.position.set(g.x, 0, g.z); cin.g.rotation.y = Math.PI / 2; Object.assign(cin, { light: .5, smile: .3, smileT: 1, back: true }); a.p.copy(B); a.yaw = Math.PI / 2; a.isik = V(g.x - .5, 1.72, g.z + .1); },
  kare(s, a) {
    const D = [0, .62, 1.12, 1.5], A = [0, .8, 1.75, Math.PI]; let y = 0; for (let i = 1; i < 4; i++) y += (A[i] - A[i - 1]) * hiz((s - D[i] + .12) / .12); a.yaw = Math.PI / 2 + y + yum((s - 1.45) / .4) * (Math.atan2(cam.pos.x - a.p.x, cam.pos.z - a.p.z) + Math.PI / 2); a.roll = .3 * Math.sin(y * 1.5) + (s > 1.5 ? titre(s, .06) : 0); a.pitch = .12 * (y / Math.PI);
    de(s, 0, () => { snd.hush = 1; }); for (const i of [1, 2]) de(s, D[i] - .1, () => { snd.kemik(4, 0, 1.1 + i * .2); sars(.03); }); de(s, 1.4, () => { snd.kemik(8, 0, 1.7); snd.dip(1); sars(.06); }); de(s, 2.15, () => { snd.tiz(1.2, 700, 2300, .9); snd.scream(0, 1); snd.sting(.8); sars(.14); cin.scream = 1; });
    const h = yum((s - .1) / 1.1), l = hiz((s - 2.15) / .13); a.p.set(B.x - .05 * yum((s - 1.4) / .6) - .09 * l, 1.6 - .06 * yum((s - 1.4) / .7), B.z + .02); bak(q.set(a.p.x, kar(.9, a.p.y - .01, h), a.p.z), s > 1.3 ? .35 : .16); cam.fov += ((s > 2.15 ? 50 : 58) - cam.fov) * .12; } }); };

// 2. bölüm: kucağından düşersin, sırtüstü yatarken üstüne eğilir
export const ustune = () => { const de = kez(), P0 = V(), Y = V(.05, .26, 2.1); return an('ustune', { m: cin, sn: 2.15, kes: .15, kopuk: false, renk: 0xe4dccb, kur(a) { P0.copy(cam.pos); cin.g.position.set(0, 0, .42); cin.g.rotation.set(0, 0, 0); Object.assign(cin, { dy: 0, light: .15, smile: .2, smileT: .3, back: true }); cin.shawl.visible = true; a.isik = V(.35, .75, 2.1); a.son = () => { for (const [i, b] of cin.arms.entries()) { b.rotation.set(-cin.lean * .95 - .25, 0, i ? .22 : -.22); b.userData.e.rotation.set(-.3, 0, 0); } cin.head.rotation.set(-.12, titre(cin.lean * 9, .05), a.roll); }; },
  kare(s, a) {
    const d = yum(s / .32), k = hiz((s - 1) / .16), e = yum((s - .45) / .55); cam.pos.lerpVectors(P0, Y, d * d); de(s, .3, () => { snd.thump(0, 1.3); snd.slam(.5); sars(.12); snd.gasp(); }); de(s, .5, () => snd.kemik(5, .1, .7)); de(s, 1, () => { snd.kemik(3, 0, 1.4); snd.dip(1.4); snd.tiz(1, 1500, 620, .8); snd.scream(0, .9, true); sars(.15); cin.scream = 1; cin.smileT = 1; });
    cin.lean = .1 + .38 * e + .65 * k + .02 * Math.sin(s * 9) * k; cin.light = .15 + .1 * e + .5 * k; a.roll = .35 * e - .2 * k + titre(s, .05) * k; bak(q.set(0, .42 + 1.62 * Math.cos(cin.lean) - .4, .42 + 1.62 * Math.sin(cin.lean)), s < .32 ? .1 : .3); cam.fov += ((k > .1 ? 62 : 74) - cam.fov) * .2; } }); };

// Sandığın aralığında bir çift göz; sonra kapağı üstüne çarpar
export const sandikGoz = yr => { const de = kez(), c = V(), o0 = yr.style.opacity; return an('sandik', { m: yenge, sn: 1.95, kes: .95, renk: 0xe8dcc0, kur(a) { yr.style.opacity = 1; Object.assign(yenge, { light: 0, smile: .1, smileT: .1 }); a.kapak = .46; a.ix = .05; a.iy = -.12; a.iz = .3; c.copy(cam.pos); a.yaw = Math.atan2(cam.pos.x - 1.2, cam.pos.z + 21.4); },
  kare(s, a) {
    const k = yum(s / .6), z = hiz((s - .95) / .1); ek(.012, kar(-.42, -.004, k) - .012 * z, -.36 + .07 * z, a.p); a.yaw = cam.yaw + titre(s, .03) * z; a.roll = .08; yenge.light = .16 * k; de(s, 0, () => snd.cloth(0, .3)); de(s, .45, () => snd.mbreath(.8, 0)); de(s, .95, () => { a.kapak = -.8; snd.knock(1, 0, 1.4); snd.tiz(1.1, 2400, 1600, .45); snd.dip(.9); sars(.08); });
    if (s > 1.45) { const e = hiz((s - 1.45) / .1); de(s, 1.45, () => snd.nail(0, .5)); koy(0, ek(.03, -.016, -.2 - .06 * (1 - e), q), yon(0, 1, .25, n), yon(-.25, .2, 1), { poz: 'kanca', dir: yon(.3, -.3, -1), boy: .3, olc: .95 }); } de(s, 1.88, () => { $('fade').style.opacity = 1; snd.slam(1.6); snd.crash(1.1); snd.springs(0, .4); }); },
  bit() { yr.style.opacity = o0; } }); };

// Koşarken çarşaf yüzüne dolanır, arkasından bir yüz bastırır
const bez = (() => {
  const NX = 46, NY = 62, GW = .92, GH = 1.24, H = new Float32Array((NX + 1) * (NY + 1)).fill(0), at = (i, k) => k * (NX + 1) + i, d = V(), f = V();
  for (let i = 0; i < 26000; i++) { const u = (i * .618034) % 1, w = (i + .5) / 26000, r = Math.sqrt(1 - w * w), a = u * Math.PI * 2; d.set(r * Math.cos(a), r * Math.sin(a), w); face(d, 1, 1.12, f); const gx = Math.round((f.x / GW + .5) * NX), gy = Math.round((.5 - f.y * 1.05 / GH) * NY); if (gx >= 0 && gx <= NX && gy >= 0 && gy <= NY) H[at(gx, gy)] = Math.max(H[at(gx, gy)], f.z * 1.15); }
  // Eller: avuç ve dört parmak
  for (const s of [-1, 1]) for (const [x0, y0, x1, y1, r] of [[.235, -.02, .235, .035, .04], [.205, .05, .19, .15, .013], [.225, .06, .218, .17, .013], [.247, .06, .25, .165, .013], [.268, .045, .28, .135, .012], [.2, -.01, .165, .05, .014]]) for (let k = 0; k <= NY; k++) for (let i = 0; i <= NX; i++) { const x = (i / NX - .5) * GW, y = (.5 - k / NY) * GH, dx = s * x1 - s * x0, dy = y1 - y0, m = Math.max(0, Math.min(1, ((x - s * x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))), e = Math.hypot(x - s * x0 - dx * m, y - y0 - dy * m); if (e < r * 1.3) H[at(i, k)] = Math.max(H[at(i, k)], .05 + r * Math.sqrt(1 - (e / r / 1.3) ** 2)); }
  const B = H.slice(), T = H.slice(); for (let n = 0; n < 26; n++) { for (let k = 1; k < NY; k++) for (let i = 1; i < NX; i++) { const m = (B[at(i - 1, k)] + B[at(i + 1, k)] + B[at(i, k - 1)] + B[at(i, k + 1)]) / 4; T[at(i, k)] = H[at(i, k)] ? (n < 2 ? (H[at(i, k)] + m) / 2 : Math.max(H[at(i, k)] * .985, m * .97)) : m * .985; } B.set(T); }
  const G = new THREE.PlaneGeometry(GW, GH, NX, NY), P = G.attributes.position, M = new THREE.Mesh(G, W.M.sheet), dent = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); dent[i] = Math.exp(-((x / .03) ** 2 + ((y + .082) / .036) ** 2)); B[i] -= .016 * (Math.exp(-(((x - .037) / .02) ** 2 + ((y - .026) / .015) ** 2)) + Math.exp(-(((x + .037) / .02) ** 2 + ((y - .026) / .015) ** 2))); }
  M.visible = false; M.frustumCulled = false; W.scene.add(M);
  return { M, ayar(s, k, ag) { for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), r = Math.min(1, B[i] / .06); P.setZ(i, B[i] * k - dent[i] * ag * .05 * k + (1 - r * k) * (.011 * Math.sin(x * 19 + s * 6 + y * 5) + .008 * Math.sin(y * 23 - s * 9 + x * 8))); } P.needsUpdate = true; G.computeVertexNormals(); } };
})();
export const carsaf = () => { const de = kez(), M = bez.M; return an('carsaf', { m: yenge, sn: 1.75, kes: 0, kur(a) { a.p.set(0, -40, 0); a.isik = V(); yenge.light = .42; M.visible = true; },
  kare(s, a) {
    const g = hiz(s / .16), k = hiz((s - .42) / .1), c = s > 1.55 ? hiz((s - 1.55) / .2) : 0; de(s, 0, () => { snd.bezCarp(1.3); sars(.05); }); de(s, .42, () => { snd.dip(1.3); snd.palm(0, .5); snd.bogukCiglik(1.2); sars(.12); }); de(s, 1.55, () => { snd.cloth(0, 1); snd.bezCarp(.8); });
    bez.ayar(s, k * (.92 + .08 * Math.sin(s * 11)), .7 + .5 * Math.sin(s * 13)); ek(.0 + .01 * Math.sin(s * 5), .02 + (1 - g) * -.9 + c * 1.1, -.5 + .06 * k + .05 * yum((s - .5) / 1), M.position); M.rotation.set(cam.pitch, cam.yaw, .06 * Math.sin(s * 3) + c * .5, 'YXZ'); ek(-.42, .3, -.12, a.isik); cam.pitch += (0 - cam.pitch) * .2; cam.fov += (62 - cam.fov) * .2; },
  bit() { M.visible = false; } }); };

// Kötü son: davulun her vuruşunda biraz daha yakındalar, sonunda üstüne kapanırlar
export const kalabalik = () => { const de = kez(), P = crowd.P, tk = crowd.tick, y0 = cam.yaw; return an('kalabalik', { m: yenge, sn: 2.75, kara: true, renk: 0xe8dcc0, kur(a) { a.p.set(0, -40, 0); a.isik = V(); yenge.light = .5; crowd.set(true); crowd.tick = null; },
  kare(s, a) {
    const v = [0, .6, 1.2, 1.7, 2.1], R = [3.2, 2.3, 1.5, .85, .4]; let r = R[0]; v.forEach((x, i) => { if (i) r += (R[i] - R[i - 1]) * hiz((s - x) / .13); de(s, x, () => { snd.drum(1 + i * .22); snd.bare(1, (i % 3 - 1) * .6); sars(.03 + i * .012); if (i === 4) { snd.tiz(1.2, 420, 1700, .7); snd.scream(-.4, .7); snd.scream(.4, .7, true); sars(.16); } }); });
    P.forEach((p, i) => { const u = i % 6, w = i / 6 | 0, b = y0 + Math.PI + (u - 2.5) * (.3 + .06 * (3.2 - r) / 2.8) + w * .13, lean = .1 + .26 * (3.2 - r) / 2.8, d = r * (1 + .22 * (i * 5 % 3)) + w * .4 + lean * 1.7, z = Math.max(0, 1 - r / 1.5); p.x = cam.pos.x + Math.sin(b) * d; p.z = cam.pos.z + Math.cos(b) * d; p.ry = b + Math.PI; p.hy = 0; p.hx = .1 + .22 * (i % 3) / 2; p.hz = .34 * ((i * 7 % 5) / 2 - 1) + titre(s + i, .05); p.lean = lean; p.bob = -.1 - z * (.22 + .34 * (i * 3 % 4) / 3); p.roll = 0; });
    ek(0, .25, -.05, a.isik); yenge.light = .6 - .42 * (3.2 - r) / 2.8; cam.pitch += (.12 - cam.pitch) * .08; cam.fov += (66 - cam.fov) * .1; }, bit() { crowd.tick = tk; } }); };

// Otuz yıl sonra: kızın yüzü değişir, masanın üstünden gelir
export const kiz = ses => { const de = kez(), A0 = V(4.4, 0, 2.08); return an('kiz', { m: cin, sn: 4.7, kara: true, kopuk: false, renk: 0xf0dcc0, kur(a) { cin.g.position.copy(A0); cin.g.rotation.y = -Math.PI / 2 - .1; Object.assign(cin, { evil: 0, sit: true, dy: .16, light: .55, smile: .1, smileT: .1, stare: .4, back: false }); a.isik = V(); a.son = () => { const h = cin.head; h.rotation.set(a.pitch, a.yaw, a.roll); if (a.uc > 0) for (const [i, b] of cin.arms.entries()) { b.rotation.set(-1.25 * a.uc, 0, i ? .75 : -.75); b.userData.e.rotation.set(-.2, 0, 0); } }; a.uc = 0; },
  kare(s, a) {
    de(s, .3, () => ses(0)); de(s, 1.7, () => { ses(1); snd.hush = 1; }); cin.evil = yum((s - 1.9) / 1.5); cin.stare = kar(.4, 1, yum((s - 1.9) / .5)); cin.smileT = s > 2.2 ? 1 : .1; a.roll = .55 * yum((s - 2) / 1.3); de(s, 2.3, () => snd.kemik(5, .2, .8)); de(s, 3, () => snd.kemik(6, .2, 1));
    const k = hiz((s - 3.95) / .24), g = cin.g; de(s, 3.7, () => { W.flick = 0; snd.powerdown(); }); de(s, 3.95, () => { W.flick = .22; snd.crash(1.3, .2); snd.plates?.(0, 1); snd.tiz(1.1, 1300, 2500, .6); snd.scream(0, .8); sars(.16); cin.scream = 1; cin.sit = false; a.uc = 1; });
    if (s > 3.95) { g.position.set(kar(4.4, 3.08, k) - .1 * yum((s - 4.2) / .5), 0, kar(2.08, 1.68, k)); cin.dy = kar(.16, .06, k); cin.lean = .1 * k; a.pitch = -.05 * k; a.roll = .3 + titre(s, .1); } g.rotation.y = Math.atan2(cam.pos.x - g.position.x, cam.pos.z - g.position.z); g.updateMatrixWorld(); q.set(.1, 1.62, .5); g.localToWorld(q); a.isik.copy(q); cin.head.getWorldPosition(q); bak(q, s > 3.95 ? .4 : .16); cam.fov += ((s > 3.95 ? 60 : 44) - cam.fov) * (s > 3.95 ? .25 : .03); } }); };

// Yakalanınca: iki uzun el arkadan gözlerini kapatır
G.olum = () => { const de = kez(); return an('olum', { m: cin, sn: 2.9, kara: true, renk: 0xd8d2c2, ui: 0, kur(a) { a.p.set(0, -40, 0); a.isik = V(); cin.light = .3; $('fade').style.opacity = 0; },
  kare(s, a) {
    const k = yum((s - .25) / 1.15), z = hiz((s - 1.75) / .14); de(s, 0, () => { snd.dip(1); sars(.05); }); de(s, .3, () => snd.kulak(.8, 1)); de(s, 1.05, () => snd.nail(.2, .3)); de(s, 1.75, () => { snd.bezCarp(1); snd.dip(1.4); snd.tiz(.9, 1900, 700, .5); sars(.1); }); de(s, 2.05, () => { const x = $('sub'); x.className = 'ses'; x.textContent = tr('Bil bakalım, ben kimim?'); snd.talk('Bil bakalım ben kimim', 0, 1, 'ses', .5); });
    for (const [i, w] of [[0, 1], [1, -1]]) koy(i, ek(w * kar(kar(.34, .155, k), .052, z) + .002 * Math.sin(s * 9 + i), kar(kar(-.12, .012, k), i ? .012 : -.012, z), kar(-.2, -.115 - i * .012, z), q), yon(w * .12, 0, -1, n), yon(-w, .3 - .18 * z, 0), { poz: z > 0 ? 'duz' : 'sal', dir: yon(w, -.45, .35), boy: .5, olc: 1.12 }); ek(0, .1, .05, a.isik); cin.light = .3 * (1 - .8 * z); if (s > 1.75) hid.lid = .97 * yum((s - 1.75) / .2); cam.fov += (64 - cam.fov) * .1; } }); };
