// Oyuncunun elleri sahnelerde nereye dokunur. Ölçüler eşyanın kendisinden alınır: eşya oynarsa el de onunla gider.
import { THREE, V, W, el, man, cam, camera, hand, t, clamp, wait, fly, lever, grip } from './core.js';

const p = V(), n = V(), u = V(), sm = k => k * k * (3 - 2 * k);
// Eşyanın kendi ölçüsünde yer ve yön
const at = (a, g, P, N, U, pose, gap = 0) => { g.updateWorldMatrix(true, false); g.localToWorld(p.set(...P)); n.set(...N).transformDirection(g.matrixWorld); u.set(...U).transformDirection(g.matrixWorld); return el.to(a, p, n, u, pose, gap); };
const abs = (a, P, N, U, pose, gap = 0) => el.to(a, p.set(...P), n.set(...N), u.set(...U), pose, gap);
const iki = f => [['L', -1], ['R', 1]].map(([a, s]) => ({ a, ...f(s) }));
const mesh = (g, m, par, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); par.add(k); return k; };

// ---------- Elde taşınanlar: kutudan alınan anahtar, kalem, parmak ucundaki kırmızı
export const tasi = new THREE.Group(); { const M = W.M.brass, c = [.016, -.128, .055]; mesh(new THREE.TorusGeometry(.012, .0034, 6, 14), M, tasi, ...c); mesh(new THREE.BoxGeometry(.0062, .05, .0045), M, tasi, c[0], c[1] - .037, c[2]); mesh(new THREE.BoxGeometry(.016, .009, .0045), M, tasi, c[0] + .008, c[1] - .056, c[2]); tasi.visible = false; el.L.H.h.add(tasi); }
export const kalem = new THREE.Group(); { const a = V(-.007, -.153, .064), b = V(-.055, .046, -.068), d = b.clone().sub(a), L = d.length(), k = mesh(new THREE.CylinderGeometry(.0042, .0042, L * .86, 10), W.kit.lam(0x2f5488), kalem), c = mesh(new THREE.ConeGeometry(.0042, L * .14, 10), W.M.brass, kalem); d.normalize(); k.position.copy(a).addScaledVector(d, L * .57); c.position.copy(a).addScaledVector(d, L * .07); k.quaternion.setFromUnitVectors(V(0, 1, 0), d); c.quaternion.setFromUnitVectors(V(0, -1, 0), d); kalem.visible = false; el.R.H.h.add(kalem); }
export const boya = mesh(new THREE.SphereGeometry(.0078, 14, 12), new THREE.MeshStandardMaterial({ color: 0x5c0f0a, roughness: .62 }), el.R.H.f[0].j[2], 0, -.0155, .0024); boya.scale.set(.96, 1.15, .72); boya.visible = false;
el.L.prop = [tasi]; el.R.prop = [kalem, boya];

// ---------- Anahtar: duvardaki kutudan saatin altına
export const kadran = { a: 0 }, kutu = i => a => at(a, W.keys[i].g, [.002, -.146, .042], [0, -.12, 1], [.25, 1, 0], 'cimdik');
export const saatte = a => { hand.key.updateWorldMatrix(true, false); hand.key.localToWorld(p.set(0, -.072, 0)); const s = Math.sin(kadran.a), c = Math.cos(kadran.a); n.set(s, -.3, c).transformDirection(camera.matrixWorld); u.set(.42 * c, 1, -.42 * s).transformDirection(camera.matrixWorld); return el.to(a, p, n, u, 'cimdik'); };

// Yorganın yüzeyinde bir nokta: en yakın köşe ve oradaki eğim
const kumas = (x, z) => { const g = W.cover.geometry.attributes, P = g.position, N = g.normal; let b = 0, d = 9; for (let i = 0; i < P.count; i++) { const e = Math.hypot(P.getX(i) - x, P.getZ(i) - z); if (e < d) { d = e; b = i; } } return { x: P.getX(b), y: P.getY(b), z: P.getZ(b), n: [N.getX(b), Math.max(.3, N.getY(b)), N.getZ(b)] }; };
// ---------- Korkutucu eylemlerdeki eller
export const HND = {
  // Buzlu cam: avuç silinen yolu izler, bitince bir an camda kalır
  cam: { a: 'R', s: 0, e: .08, keep: .55, out: 16, put: (a, k) => { const [x, y] = W.wipeAt(k); return abs(a, [x, y - .012, .0525], [0, 0, 1], [-.12 + .16 * Math.cos(k * 11 - 1.6), 1, 0], 'duz'); } },
  // Yorgan: göğüs hizasından iki elle kavrayıp ayağa doğru çekmek. m: ne kadar açıldığı, q0: oyuncu yatağın hangi yanında
  yorgan: (i, m, q0) => iki(s => { const f = kumas(q0 * .17 + s * .12, -1.5 + s * q0 * .05); return { s: .02, e: .16, put: (a, k) => { const q = sm(k) * m; return at(a, W.beds[i].g, [f.x, f.y * (1 + .25 * q) + .004, 2.02 + f.z * (1 - .42 * q)], f.n, [s * -.18, .1, -1], 'kanca'); } }; }),
  kol: (k, side) => ({ a: side * W.idoor[k].e < 0 ? 'R' : 'L', s: .02, e: .22, put: lever(k, side) }),
  surgu: { a: 'R', s: .02, e: .16, r: [.4, .62], put: a => at(a, W.bod, [.86, 1.204, -.06], [0, 0, -1], [0, 1, 0], 'tut') },
  kilit7: { a: 'L', s: .15, e: .8, keep: .4, put: kutu(6) },
  fermuar: { a: 'R', s: 0, e: .12, put: (a, k) => abs(a, [30.15 - .3 * sm(k), .884, 12.1], [.25, 1, -.2], [-.9, 0, .35], 'cimdik') },
  perde: { a: 'R', s: .02, e: .2, put: (a, k) => abs(a, [31.95, 1.3, 16.58 - 2.3 * (1 - .82 * sm(k)) + .05], [-1, 0, 0], [0, 1, .2], 'tut') },
  itme: iki(s => ({ s: -1, e: 0, put: grip(s) })),
  kulak: iki(s => ({ s: .05, e: .36, put: a => abs(a, [-1.236, s < 0 ? 1.2 : 1.4, s < 0 ? 3.36 : 3.68], [-1, 0, 0], [0, 1, s * .12], 'duz') })),
  delik: { a: 'R', s: .05, e: .4, put: a => abs(a, [-1.236, 1.2, 3.22], [-1, 0, 0], [0, 1, -.08], 'duz') },
  yazi: { a: 'R', s: 0, e: .16, put: (a, k) => { kalem.visible = true; const q = clamp((k - .16) / .8, 0, 1), w = q > 0 && q < 1 ? 1 : 0; return abs(a, [-3.93 + .12 * q + w * .003 * Math.sin(t * 21), .804 + w * .002 * Math.max(0, Math.sin(t * 13)), .6 + w * .005 * Math.sin(t * 17)], [0, 1, 0], [-.42, 0, -.9], 'kalem'); } },
};

// ---------- Kısa uzanışlar: el değdiği anda söz döner, eşyayı çağıran alır
const TUT = {
  ahize: { to: V(-3.42, 1.46, 1.24), look: V(-3.4, .92, .36), a: 'R', p: [-3.35, .887, .35], n: [0, 1, .1], u: [0, 0, -1] },
  saat: { to: V(-3.5, 1.46, 1.3), look: V(-3.98, .84, .72), a: 'R', p: [-4, .806, .752], n: [.1, 1, .1], u: [-.35, 0, -1], pose: 'kanca' },
  dugme: { to: V(5.4, 1.46, 5.16), look: V(6.05, 1.04, 5.13), a: 'R', p: [6.006, 1.05, 5.11], n: [-.12, 1, 0], u: [1, -.12, 0], pose: 'goster' },
  kagit: { a: 'R', p: [28.84, .846, 16.05], n: [0, 1, -.15], u: [.15, 0, 1], pose: 'sal' },
};
export async function grab(k, s = .5) { const g = TUT[k], a = el[g.a]; if (g.to) fly(g.to, g.look, s); el.on(a, a => abs(a, g.p, g.n, g.u, g.pose || 'tut'), 8); const m = a.n; await wait(s); wait(.3).then(() => el.drop(a, 7, m)); }
// Deftere yazmak: masaya eğilir, kalem satır boyunca gider
export async function yaz(s = 1.6) { fly(V(-3.72, 1.32, 1.12), V(-3.85, .8, .58), .55); const t0 = t + .45, a = el.on(el.R, a => HND.yazi.put(a, clamp((t - t0) / s, 0, 1)), 8), m = a.n; await wait(s + .6); el.drop(a, 6, m); }
// Nefise Hanım'ın ağzını arkadan kapatmak
export const agiz = a => at(a, W.chairW, [.004, 1.062, .152], [0, -.05, 1], [1, .12, 0], 'sal');

// ---------- Yataktan uzanıp bileğini kavrayan yaşlı el: lekeli ten, solgun gecelik kolu
const ten = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .74, map: W.kit.tex(128, (g, s) => { g.fillStyle = '#93766a'; g.fillRect(0, 0, s, s); for (let i = 0; i < 260; i++) { const x = i * 67 % s, y = i * 41 % s; g.fillStyle = i % 9 ? `rgba(${i % 2 ? '190,160,140' : '70,48,44'},.1)` : 'rgba(74,42,30,.34)'; g.beginPath(); g.ellipse(x, y, 1.5 + i % 5, 1 + i % 4, i, 0, 7); g.fill(); } g.strokeStyle = 'rgba(84,84,110,.32)'; g.lineWidth = 3; for (const x of [22, 58, 97]) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 14, 40, x - 14, 80, x + 4, s); g.stroke(); } }) }), tirnak = new THREE.MeshStandardMaterial({ color: 0xc8b48e, roughness: .4 });
const P1 = el.hand(1, ten, tirnak), pence = P1.h, kolu = new THREE.Group(), gec = new THREE.MeshLambertMaterial({ color: 0x59646c, side: 2 }); P1.f.forEach((f, i) => { f.j.forEach((j, n) => { j.rotation.x = [-.72, -1.12, -.72][n] - i * .04; }); f.j[0].rotation.z = f.x * 2.2; }); P1.t.rotation.set(-.5, 0, -.75); P1.u.rotation.x = -.85;
const kemik = mesh(new THREE.CylinderGeometry(.021, .03, 1, 16), ten, kolu, 0, .5, 0), yen = mesh(new THREE.CylinderGeometry(.075, .05, 1, 20, 1, true), gec, kolu), yenUc = mesh(new THREE.TorusGeometry(.051, .0055, 8, 24), gec, kolu, 0, .16, 0); yenUc.rotation.x = Math.PI / 2; pence.traverse(m => { m.castShadow = true; }); yen.castShadow = kemik.castShadow = true; pence.visible = kolu.visible = false; W.scene.add(pence, kolu);
const X = V(), Y = V(), Z = V(), M4 = new THREE.Matrix4(), S0 = V();
// P: senin elinin durduğu yer, uc: parmaklarının yönü, omuz: uzanan kişinin omzu
export function kavra(P, uc, omuz) {
  const a = el.on(el.L, a => {
    abs(a, P, [0, 1, 0], uc, 'sal'); const k = clamp(a.k * 1.25 - .25, 0, 1), w = a.pos; S0.set(...omuz); pence.visible = kolu.visible = a.k > .3; Y.copy(S0).sub(w).normalize(); Z.set(0, -1, 0).addScaledVector(Y, Y.y).normalize(); X.crossVectors(Y, Z); M4.makeBasis(X, Y, Z); pence.quaternion.setFromRotationMatrix(M4);
    p.copy(w).addScaledVector(Z, -.043).addScaledVector(Y, .066); pence.position.lerpVectors(S0, p, k); if (cam.shake < .004) cam.shake = .004; p.copy(S0).sub(pence.position); const L = Math.max(.25, p.length()); kolu.position.copy(pence.position); kolu.quaternion.setFromUnitVectors(V(0, 1, 0), p.normalize()); kemik.scale.y = L; kemik.position.y = L / 2; yen.scale.y = L - .16; yen.position.y = .16 + (L - .16) / 2; return a;
  }, 9);
  return () => { pence.visible = kolu.visible = false; el.drop(a, 8); };
}
export const elleriSakla = () => { pence.visible = kolu.visible = tasi.visible = kalem.visible = boya.visible = false; };
