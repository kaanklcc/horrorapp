// Bekçinin kolları: saati tutan, anahtarı çeviren, kapıya yüklenen eller. Avuç hep yüzeyin önünde kalır, içinden geçmez.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
// Parmak bükümleri [1., 2., 3. boğum], işaret parmağından serçeye; b: başparmak [açı, büküm]; o: temas noktasının eldeki yeri
const POSE = {
  duz: { f: [[-.05, -.07, -.05], [-.03, -.08, -.05], [-.04, -.08, -.05], [-.06, -.09, -.06]], sp: 5, b: [.8, .1], o: [0, -.07, .0175] },
  tut: { f: [[-1.05, -1.3, -.6], [-1.1, -1.35, -.65], [-1.15, -1.4, -.7], [-1.2, -1.4, -.7]], sp: 1, b: [.25, -.5], o: [0, -.108, .031] },
  kanca: { f: [[-.75, -1.2, -.6], [-.8, -1.25, -.6], [-.85, -1.25, -.6], [-.95, -1.25, -.6]], sp: 1.5, b: [.55, -.2], o: [0, -.125, .034] },
  cimdik: { f: [[-.72, -.75, -.4], [-1.0, -1.1, -.5], [-1.2, -1.25, -.6], [-1.3, -1.35, -.6]], sp: 1, b: [.12, -.55], o: [-.016, -.128, .057] },
  goster: { f: [[-.06, -.08, -.05], [-1.3, -1.5, -.8], [-1.35, -1.5, -.8], [-1.4, -1.5, -.8]], sp: 1.5, b: [.2, -.75], o: [-.031, -.184, .012] },
  saat: { f: [[-.1, -1.3, -1.0], [-.08, -1.35, -1.0], [-.1, -1.35, -1.0], [-.2, -1.3, -.95]], sp: 2.2, b: [.3, -.42], o: [0, -.087, .0275] },
  kalem: { f: [[-.62, -.7, -.35], [-.85, -.95, -.5], [-1.1, -1.2, -.6], [-1.2, -1.3, -.6]], sp: .6, b: [.2, -.6], o: [-.012, -.132, .05] },
  sal: { f: [[-.3, -.4, -.25], [-.35, -.45, -.25], [-.4, -.5, -.3], [-.45, -.5, -.3]], sp: 2.5, b: [.55, -.15], o: [0, -.07, .02] },
};

export function buildArms(scene, camera, { skin = 0xb98468, sleeve = '#43566e', rib = '#b3ab96', pyjama = false } = {}) {
  const skM = new THREE.MeshStandardMaterial({ color: skin, roughness: .58 }), nlM = new THREE.MeshStandardMaterial({ color: new THREE.Color(skin).lerp(new THREE.Color(0xffd9cc), .45), roughness: .3 });
  // Üniforma kumaşı ve çizgili pijama
  const cloth = (f, rx, ry) => { const c = document.createElement('canvas'); c.width = c.height = 64; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const wool = cloth(g => { g.fillStyle = sleeve; g.fillRect(0, 0, 64, 64); for (let y = 0; y < 64; y += 4) for (let x = 0; x < 64; x += 4) { const k = (x + y) / 4 % 4; g.fillStyle = k < 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.16)'; g.fillRect(x, y, 4, 3); } }, 4, 8), strp = cloth(g => { g.fillStyle = '#cfcbbd'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#5a6a82'; for (const x of [4, 36]) g.fillRect(x, 0, 12, 64); }, 5, 1);
  const slM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: pyjama ? strp : wool, roughness: .95 }), cfM = new THREE.MeshStandardMaterial({ color: rib, roughness: .95 });
  skM.emissive.setHex(skin).multiplyScalar(.055); cfM.emissive.set(rib).multiplyScalar(.045); slM.emissive.set(pyjama ? '#8a8a80' : sleeve).multiplyScalar(.045); // zifiri karanlıkta el kapkara kalmasın
  const add = (geo, m, p, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.receiveShadow = true; p.add(k); return k; };

  // El feneri burnunun dibindeki eli yakıp beyazlatmasın: yaklaştıkça kısılır
  for (const m of [skM, nlM, slM, cfM]) m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= clamp(pow(length(vViewPosition) / .62, .8), .3, 1.);\n#include <opaque_fragment>'); };
  // İncelen parmak parçası: komşusuyla aynı küreyi paylaşır, boğumda basamak oluşmaz
  const taper = (r0, r1, l, n = 14) => { const P = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 * (1 - i / 5); P.push(new THREE.Vector2(Math.max(0, r1 * Math.cos(a)), -l + r1 * Math.sin(a))); } for (let i = 0; i <= 5; i++) { const a = Math.PI / 2 * i / 5; P.push(new THREE.Vector2(Math.max(0, r0 * Math.cos(a)), r0 * Math.sin(a))); } return new THREE.LatheGeometry(P, n); };

  // Sağ el: s=1, sol el: s=-1. Parmaklar -y'ye, avuç +z'ye bakar
  function hand(s, skM_ = skM, nlM_ = nlM) {
    const skM = skM_, nlM = nlM_;
    const h = new THREE.Group(), pg = new RoundedBoxGeometry(.08, .1, .029, 5, .0142), p = pg.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + .05) / .1, x = p.getX(i); p.setX(i, x * (1 - .3 * k * k)); p.setZ(i, p.getZ(i) * (.84 + .3 * k) + (p.getZ(i) > 0 ? .004 * Math.sin(k * 3) * (1 + s * x * -14) : 0)); } pg.computeVertexNormals(); add(pg, skM, h, 0, -.05, 0);
    const w = add(new THREE.CapsuleGeometry(.0235, .05, 6, 14), skM, h, 0, .022, 0); w.scale.z = .78;
    const seg = (par, r, l, r1, tip) => { const m = add(taper(r, r1, tip ? l - r * .45 : l), skM, par); if (tip) { m.scale.x = .97; const n = add(new THREE.SphereGeometry(r1 * .86, 12, 10), nlM, par, 0, -l * .84, -r1 * .6); n.scale.set(.86, 1.25, .5); } return m; };
    const f = [[-.0295, -.093, [.04, .025, .022], .0088], [-.0098, -.098, [.044, .028, .023], .0091], [.0098, -.096, [.041, .026, .022], .0087], [.0282, -.088, [.031, .02, .019], .0076]].map(([x, y, L, r]) => { const a = new THREE.Group(), b = new THREE.Group(), c = new THREE.Group(); a.position.set(s * x, y, 0); h.add(a); add(new THREE.SphereGeometry(r * 1.12, 12, 10), skM, a); seg(a, r * 1.06, L[0], r * .97); b.position.y = -L[0]; a.add(b); seg(b, r * .97, L[1], r * .9); c.position.y = -L[1]; b.add(c); seg(c, r * .9, L[2], r * .84, 1); return { j: [a, b, c], x }; });
    const t = new THREE.Group(), u = new THREE.Group(); t.position.set(-s * .03, -.03, .005); h.add(t); const th = add(new THREE.CapsuleGeometry(.0145, .03, 6, 12), skM, t, 0, -.016, 0); th.scale.z = .9; seg(t, .0128, .05, .0109); u.position.y = -.05; t.add(u); seg(u, .0109, .031, .0095, 1);
    return { h, f, t, u };
  }
  function arm(s) {
    const g = new THREE.Group(), H = hand(s), fore = new THREE.Group(); g.add(H.h, fore); g.visible = false; scene.add(g);
    add(new THREE.CylinderGeometry(.022, .0245, .07, 14), skM, fore, 0, .025, 0).scale.z = .82; add(new THREE.CylinderGeometry(.0335, .0325, .05, 20, 1, true), cfM, fore, 0, .06, 0); add(new THREE.TorusGeometry(.0322, .0026, 6, 24), cfM, fore, 0, .036, 0).rotation.x = Math.PI / 2; const sl = add(new THREE.CylinderGeometry(.06, .0405, 1, 22), slM, fore), hm = add(new THREE.TorusGeometry(.0385, .0046, 8, 26), slM, fore, 0, .082, 0); hm.rotation.x = Math.PI / 2;
    return { s, g, H, fore, sl, k: 0, want: 0, sp: 9, drive: null, fn: null, bl: 0, p1: V(), q1: new THREE.Quaternion(), pos: V(), q: new THREE.Quaternion(), pose: 'sal', c: null, jit: 1, elbow: V(s * .3, -.66, -.1) };
  }
  const R = arm(1), L = arm(-1), X = V(), Y = V(), Z = V(), M = new THREE.Matrix4(), rest = V(), E = V(), P = V(), D = V(), qq = new THREE.Quaternion(); let T = 0;

  // Eli dünyadaki bir noktaya koy. n: yüzeyden oyuncuya bakan yön, up: parmakların baktığı yön
  function to(a, p, n, up = UP, pose = 'duz', gap = 0) {
    Z.copy(n).negate().normalize(); Y.copy(up).addScaledVector(Z, -up.dot(Z)).normalize().negate(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); a.q.setFromRotationMatrix(M); a.pose = pose; const o = POSE[pose].o;
    a.pos.copy(p).addScaledVector(X, -o[0] * a.s).addScaledVector(Y, -o[1]).addScaledVector(Z, -o[2] - gap); return a;
  }
  const bend = (a, k) => { const P = POSE[a.pose], H = a.H; H.f.forEach((f, i) => { f.j.forEach((j, n) => { j.rotation.x += (P.f[i][n] - j.rotation.x) * k; }); f.j[0].rotation.z += (a.s * f.x * P.sp - f.j[0].rotation.z) * k; }); H.t.rotation.z += (-a.s * P.b[0] - H.t.rotation.z) * k; H.t.rotation.x += (P.b[1] * .55 - H.t.rotation.x) * k; H.u.rotation.x += (P.b[1] - H.u.rotation.x) * k; };
  const fore = (a, e) => { D.copy(e).sub(P); const d = D.length(); D.normalize(); a.fore.position.copy(P); a.fore.quaternion.setFromUnitVectors(UP, D); a.sl.scale.y = Math.max(.05, d - .08); a.sl.position.y = .08 + a.sl.scale.y / 2; };
  const S = {
    R, L, to, POSE, hand,
    // fn her karede eli yerine koyar; drive verilirse uzanma oranını o belirler
    on(a, fn, sp = 9, drive = null, eb = null) { a.fn = fn; a.eb = eb; a.want = 1; a.sp = sp; a.drive = drive; a.n = (a.n || 0) + 1; return a; },
    // Yalnız bu kolu bırak; n verilirse araya başka iş girmemişse
    drop(a, sp = 7, n) { if (n !== undefined && a.n !== n) return; a.want = 0; a.sp = sp; a.drive = null; },
    hop(a) { a.p1.copy(a.H.h.position); a.q1.copy(a.H.h.quaternion); a.bl = 1; }, // tutunduğu yer değişince eli kaydırır
    off(sp = 7) { for (const a of [R, L]) { a.want = 0; a.sp = sp; a.drive = null; } },
    clear() { for (const a of [R, L]) { a.want = a.k = a.bl = 0; a.drive = a.fn = null; a.g.visible = false; } },
    // hide: jumpscare, telefon ekranı ve delik görüntüsünde kollar çizilmez
    update(dt, hidden, calm) {
      T += dt; for (const a of [R, L]) {
        if (a.drive !== null && a.want) a.k = a.drive; else a.k += ((a.want ? 1 : 0) - a.k) * Math.min(1, dt * a.sp); if (!a.want && a.k < .02) { a.k = 0; if (a.prop) for (const m of a.prop) m.visible = false; } a.g.visible = a.k > .005 && !hidden; if (!a.g.visible) { bend(a, 1); continue; } a.fn?.(a);
        rest.set(a.s * .24, -.62, -.2); camera.localToWorld(rest); const k = a.k * a.k * (3 - 2 * a.k); P.lerpVectors(rest, a.pos, k); qq.copy(a.q); if (a.bl > 0) { a.bl = Math.max(0, a.bl - dt * 6); const b = a.bl * a.bl * (3 - 2 * a.bl); P.lerp(a.p1, b); qq.slerp(a.q1, b); } if (!calm) { P.x += Math.sin(T * 13 + a.s) * .0011 * a.jit; P.y += Math.sin(T * 17.3 + a.s * 2) * .0013 * a.jit; }
        a.H.h.position.copy(P); a.H.h.quaternion.copy(qq); bend(a, Math.min(1, dt * 11)); E.copy(a.eb || a.elbow); camera.localToWorld(E); fore(a, E);
      }
    },
    // Elde tutulan eşyanın arkasındaki el: kameraya bağlı, yerinde durur
    holder(par, s, p, n, up, pose, e) { const a = arm(s); par.add(a.g); a.g.visible = true; to(a, p, n, up, pose); a.H.h.position.copy(a.pos); a.H.h.quaternion.copy(a.q); bend(a, 1); P.copy(a.pos); fore(a, e);
      // Duruşu değişmeyen el tek parçaya indirilir: daha az çizim
      par.updateWorldMatrix(true, true); const inv = par.matrixWorld.clone().invert(), by = new Map(), out = new THREE.Group(); a.g.traverse(m => { if (!m.isMesh) return; let g = m.geometry.clone(); if (g.index) g = g.toNonIndexed(); for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.applyMatrix4(m.matrixWorld.clone().premultiply(inv)); by.has(m.material) ? by.get(m.material).push(g) : by.set(m.material, [g]); }); par.remove(a.g); for (const [m, L] of by) { const k = new THREE.Mesh(mergeGeometries(L), m); k.receiveShadow = true; out.add(k); } par.add(out); return out; },
    mats: [skM, nlM, slM, cfM],
    // Kırk yıl sonra: yaşlı ten, çizgili pijama
    age(old) { skM.color.setHex(old ? 0xa88a78 : skin); skM.emissive.copy(skM.color).multiplyScalar(.055); slM.map = old || pyjama ? strp : wool; },
  };
  for (const a of [R, L]) bend(a, 1);
  return S;
}
