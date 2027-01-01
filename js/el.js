// Oyuncunun kolları: kapıda, perdede, şalterde görünen eller. Avuç hep yüzeyin önünde kalır, içinden geçmez.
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
  sal: { f: [[-.3, -.4, -.25], [-.35, -.45, -.25], [-.4, -.5, -.3], [-.45, -.5, -.3]], sp: 2.5, b: [.55, -.15], o: [0, -.07, .02] },
};

export function buildArms(scene, camera, { skin = 0xb98468, sleeve = '#8c6326', rib = '#6f4d1c' } = {}) {
  const skM = new THREE.MeshStandardMaterial({ color: skin, roughness: .58 }), nlM = new THREE.MeshStandardMaterial({ color: new THREE.Color(skin).lerp(new THREE.Color(0xffd9cc), .45), roughness: .3 });
  // Örgü kazak dokusu
  const knit = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = sleeve; g.fillRect(0, 0, 64, 64); g.lineCap = 'round'; for (let y = -8; y < 72; y += 8) for (let x = 0; x < 64; x += 16) { g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 8, y + 8); g.lineTo(x + 15, y); g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,236,200,.16)'; g.beginPath(); g.moveTo(x + 1, y - 2); g.lineTo(x + 8, y + 6); g.lineTo(x + 15, y - 2); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 6); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const slM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: knit, roughness: .95 }), cfM = new THREE.MeshStandardMaterial({ color: rib, roughness: .95 });
  skM.emissive.setHex(skin).multiplyScalar(.055); cfM.emissive.set(rib).multiplyScalar(.045); slM.emissive.set(sleeve).multiplyScalar(.04); // zifiri karanlıkta el kapkara kalmasın
  const add = (geo, m, p, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.receiveShadow = true; p.add(k); return k; };

  // Sağ el: s=1, sol el: s=-1. Parmaklar -y'ye, avuç +z'ye bakar
  function hand(s, skM_ = skM, nlM_ = nlM) {
    const h = new THREE.Group(), pg = new RoundedBoxGeometry(.08, .1, .029, 5, .0142), p = pg.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + .05) / .1, x = p.getX(i); p.setX(i, x * (1 - .3 * k * k)); p.setZ(i, p.getZ(i) * (.84 + .3 * k) + (p.getZ(i) > 0 ? .004 * Math.sin(k * 3) * (1 + s * x * -14) : 0)); } pg.computeVertexNormals(); add(pg, skM_, h, 0, -.05, 0);
    const w = add(new THREE.CapsuleGeometry(.0235, .05, 6, 14), skM_, h, 0, .022, 0); w.scale.z = .78;
    const seg = (par, r, l, tip) => { const m = add(new THREE.CapsuleGeometry(r, l - r * .9, 5, 12), skM_, par, 0, -l / 2, 0); if (tip) { m.scale.x = .96; const n = add(new THREE.SphereGeometry(r * .8, 10, 8), nlM_, par, 0, -l * .82, -r * .62); n.scale.set(.86, 1.25, .5); } return m; };
    const f = [[-.0295, -.093, [.04, .025, .022], .0088], [-.0098, -.098, [.044, .028, .023], .0091], [.0098, -.096, [.041, .026, .022], .0087], [.0282, -.088, [.031, .02, .019], .0076]].map(([x, y, L, r]) => { const a = new THREE.Group(), b = new THREE.Group(), c = new THREE.Group(); a.position.set(s * x, y, 0); h.add(a); add(new THREE.SphereGeometry(r * 1.12, 12, 10), skM_, a); seg(a, r, L[0]); b.position.y = -L[0]; a.add(b); seg(b, r * .95, L[1]); c.position.y = -L[1]; b.add(c); seg(c, r * .88, L[2], 1); return { j: [a, b, c], x }; });
    const t = new THREE.Group(), u = new THREE.Group(); t.position.set(-s * .03, -.03, .005); h.add(t); const th = add(new THREE.CapsuleGeometry(.0145, .03, 6, 12), skM_, t, 0, -.016, 0); th.scale.z = .9; seg(t, .0113, .05); u.position.y = -.05; t.add(u); seg(u, .0102, .031, 1);
    return { h, f, t, u };
  }
  function arm(s) {
    const g = new THREE.Group(), H = hand(s), fore = new THREE.Group(); g.add(H.h, fore); g.visible = false; scene.add(g);
    add(new THREE.CylinderGeometry(.022, .0245, .07, 14), skM, fore, 0, .025, 0).scale.z = .82; const cf = add(new THREE.CylinderGeometry(.036, .034, .042, 20), cfM, fore, 0, .066, 0), sl = add(new THREE.CylinderGeometry(.056, .036, 1, 20), slM, fore);
    for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(.0352, .0028, 6, 22), cfM, cf, 0, -.014 + i * .014, 0).rotation.x = Math.PI / 2;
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
    on(a, fn, sp = 9, drive = null, eb = null) { a.fn = fn; a.eb = eb; a.want = 1; a.sp = sp; a.drive = drive; return a; },
    hop(a) { a.p1.copy(a.H.h.position); a.q1.copy(a.H.h.quaternion); a.bl = 1; }, // tutunduğu yer değişince eli kaydırır
    off(sp = 7) { for (const a of [R, L]) { a.want = 0; a.sp = sp; a.drive = null; } },
    clear() { for (const a of [R, L]) { a.want = a.k = a.bl = 0; a.drive = a.fn = null; a.g.visible = false; } },
    // hide: jumpscare, telefon ekranı ve delik görüntüsünde kollar çizilmez
    update(dt, hidden, calm) {
      T += dt; for (const a of [R, L]) {
        if (a.drive !== null && a.want) a.k = a.drive; else a.k += ((a.want ? 1 : 0) - a.k) * Math.min(1, dt * a.sp); if (!a.want && a.k < .02) a.k = 0; a.g.visible = a.k > .005 && !hidden; if (!a.g.visible) { bend(a, 1); continue; } a.fn?.(a);
        rest.set(a.s * .24, -.62, -.2); camera.localToWorld(rest); const k = a.k * a.k * (3 - 2 * a.k); P.lerpVectors(rest, a.pos, k); qq.copy(a.q); if (a.bl > 0) { a.bl = Math.max(0, a.bl - dt * 6); const b = a.bl * a.bl * (3 - 2 * a.bl); P.lerp(a.p1, b); qq.slerp(a.q1, b); } if (!calm) { P.x += Math.sin(T * 13 + a.s) * .0011 * a.jit; P.y += Math.sin(T * 17.3 + a.s * 2) * .0013 * a.jit; }
        a.H.h.position.copy(P); a.H.h.quaternion.copy(qq); bend(a, Math.min(1, dt * 11)); E.copy(a.eb || a.elbow); camera.localToWorld(E); fore(a, E);
      }
    },
    // Elde tutulan eşyanın arkasındaki el: kameraya bağlı, yerinde durur
    holder(par, s, p, n, up, pose, e) { const a = arm(s); par.add(a.g); a.g.visible = true; to(a, p, n, up, pose); a.H.h.position.copy(a.pos); a.H.h.quaternion.copy(a.q); bend(a, 1); P.copy(a.pos); fore(a, e);
      // Duruşu değişmeyen el tek parçaya indirilir: daha az çizim
      par.updateWorldMatrix(true, true); const inv = par.matrixWorld.clone().invert(), by = new Map(), out = new THREE.Group(); a.g.traverse(m => { if (!m.isMesh) return; let g = m.geometry.clone(); if (g.index) g = g.toNonIndexed(); for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.applyMatrix4(m.matrixWorld.clone().premultiply(inv)); by.has(m.material) ? by.get(m.material).push(g) : by.set(m.material, [g]); }); par.remove(a.g); for (const [m, L] of by) { const k = new THREE.Mesh(mergeGeometries(L), m); k.receiveShadow = true; out.add(k); } par.add(out); return out; },
    mats: [skM, nlM, slM, cfM],
  };
  for (const a of [R, L]) bend(a, 1);
  return S;
}
