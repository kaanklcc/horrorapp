// Korku anları: her biri geçtiği yere özgüdür (cama yapışan yüz, yataktan sarkan baş, omzundan uzanan surat).
// Baş gövdeden ayrılıp istenen yere konur, cama değince ezilir; bitince sahne olduğu gibi geri verilir. Üç oyunda da aynı dosya
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, UP = V(0, 1, 0);
export const yum = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, hiz = k => 1 - (1 - clamp(k, 0, 1)) ** 3, kar = (a, b, k) => a + (b - a) * k; // yumuşak geçiş, sert çıkış, karışım

export function korku(X) {
  const { W, cam, F, snd, $, calm, until, wait, endStick, vel, el, pl } = X, scene = W.scene, j = calm ? 0 : 1;
  const piv = new THREE.Group(); piv.rotation.order = 'YXZ'; scene.add(piv); let A = null;

  // ---------- Cama yapışan yüz: camı geçen her nokta düzlemde kalır, burun ve dudak yayılır, değen yer solar
  const eski = new Map(), p = V(), inv = new THREE.Matrix4(), PAY = .004;
  function yassi(k, d, sakla) {
    const P = k.geometry.attributes.position, C = k.geometry.attributes.color; k.updateMatrix(); if (sakla) { let mx = -9; for (let i = 0; i < P.count; i++) mx = Math.max(mx, p.fromBufferAttribute(P, i).applyMatrix4(k.matrix).z); if (!eski.has(k)) { if (mx <= d - PAY) return; eski.set(k, { p: P.array.slice(), c: C && C.array.slice() }); } const e = eski.get(k); P.array.set(e.p); if (e.c) C.array.set(e.c); }
    inv.copy(k.matrix).invert(); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(k.matrix); const o = p.z - d + PAY; if (o <= 0) continue; const y = Math.min(.035, o); p.x *= 1 + y * 13 * Math.exp(-((p.x / .06) ** 2)); p.y += (p.y + .035) * y * 6; p.z = d - PAY * Math.exp(-o / PAY); if (sakla && C) { const q = clamp(o / .007, 0, 1), L = q * .85; C.setXYZ(i, C.getX(i) * (1 - L) + 1.05 * L, C.getY(i) * (1 - L) + .86 * L, C.getZ(i) * (1 - L) + .74 * L); } p.applyMatrix4(inv); P.setXYZ(i, p.x, p.y, p.z); }
    P.needsUpdate = true; if (sakla) { if (C) C.needsUpdate = true; k.geometry.computeVertexNormals(); }
  }
  const ez = d => { const a = A; if (a.cam !== null && Math.abs(a.cam - d) < .002) return; a.cam = d; for (const k of a.m.head.children) if (k.isMesh && !a.m.agiz.includes(k)) yassi(k, d, true); };
  const duzelt = () => { for (const [k, e] of eski) { k.geometry.attributes.position.array.set(e.p); k.geometry.attributes.position.needsUpdate = true; if (e.c) { k.geometry.attributes.color.array.set(e.c); k.geometry.attributes.color.needsUpdate = true; } k.geometry.computeVertexNormals(); } eski.clear(); };

  // ---------- Onun elleri: cama, ekrana, omza konur. dir: bilekten dirseğe giden yön
  const ten = new THREE.MeshStandardMaterial({ color: X.ten ?? 0x8f7867, roughness: .5 }), tir = new THREE.MeshStandardMaterial({ color: X.tirnak ?? 0x4a3d30, roughness: .35 }), kol = new THREE.MeshStandardMaterial({ color: X.kol ?? 0x22352c, roughness: .9 });
  const eller = [1, -1].map(s => { const g = new THREE.Group(), H = el.hand(s, ten, tir), f = new THREE.Group(), add = (G, m, y) => { const q = new THREE.Mesh(G, m); q.position.y = y; q.castShadow = true; f.add(q); return q; }; add(new THREE.CylinderGeometry(.0225, .021, .16, 14), ten, .06).scale.z = .82; const kl = add(new THREE.CylinderGeometry(.058, .042, 1, 18, 1), kol, .6); g.add(H.h, f); g.visible = false; scene.add(g); if (X.parmak) for (const q of H.f) for (const b of q.j) b.scale.y = X.parmak; return { s, g, H, f, kl }; });
  const x = V(), y = V(), z = V(), mm = new THREE.Matrix4(), dd = V();
  function koy(i, yer, n, up = UP, { poz = 'duz', dir = null, boy = .7, olc = 1.15 } = {}) {
    const e = eller[i], P = el.POSE[poz], H = e.H; e.g.visible = true; z.copy(n).negate().normalize(); y.copy(up).addScaledVector(z, -up.dot(z)).normalize().negate(); x.crossVectors(y, z); mm.makeBasis(x, y, z); H.h.quaternion.setFromRotationMatrix(mm); H.h.scale.setScalar(olc); const o = P.o; H.h.position.copy(yer).addScaledVector(x, -o[0] * e.s * olc).addScaledVector(y, -o[1] * olc).addScaledVector(z, -o[2] * olc);
    H.f.forEach((f, q) => { f.j.forEach((b, n) => { b.rotation.x = P.f[q][n]; }); f.j[0].rotation.z = e.s * f.x * P.sp; }); H.t.rotation.z = -e.s * P.b[0]; H.t.rotation.x = P.b[1] * .55; H.u.rotation.x = P.b[1];
    dd.copy(dir || up).normalize(); if (!dir) dd.negate(); e.f.position.copy(H.h.position); e.f.quaternion.setFromUnitVectors(UP, dd); e.f.scale.set(olc, 1, olc); e.kl.scale.y = boy; e.kl.position.y = .1 + boy / 2; return e;
  }
  const cek = i => { eller[i].g.visible = false; };

  // Camdaki buğu
  const bugu = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 34 * Math.sqrt(i / 46), X0 = 64 + Math.cos(a) * r, Y0 = 64 + Math.sin(a) * r, q = 14 + i * 7 % 13, w = g.createRadialGradient(X0, Y0, 0, X0, Y0, q); w.addColorStop(0, 'rgba(255,255,255,.2)'); w.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = w; g.fillRect(0, 0, 128, 128); } const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: 0x8f9ea6, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.renderOrder = 6; m.visible = false; scene.add(m); return m; })();

  // Her kare, kişinin kendi hareketi hesaplandıktan sonra
  const q3 = V(), sonra = () => {
    const a = A, m = a.m; if (a.kopuk) { m.head.position.set(0, 0, 0); m.head.rotation.set(0, 0, 0); piv.position.copy(a.p); piv.rotation.set(a.pitch, a.yaw, a.roll); piv.scale.set(a.olc * a.sx, a.olc * a.sy, a.olc * a.sz); piv.updateMatrixWorld(true); if (a.cam !== null) m.agiz.forEach((k, i) => yassi(k, a.cam + .0012 * (i + 1), false)); }
    if (a.goz !== null) for (const e of m.eyes) { if (a.goz) { e.ball.rotation.set(a.goz[0], a.goz[1], 0); continue; } q3.copy(cam.pos); m.head.worldToLocal(q3).sub(e.o.position); e.ball.rotation.set(clamp(-Math.atan2(q3.y, Math.hypot(q3.x, q3.z)), -.5, .5), clamp(Math.atan2(q3.x, q3.z), -.62, .62), 0); }
    a.son?.(a); if (a.kapak !== null) for (const e of m.eyes) e.up.rotation.x = a.kapak; if (a.kopuk || a.isik) { a.isik ? q3.copy(a.isik) : m.head.localToWorld(q3.set(a.ix, a.iy, a.iz)); m.isik = (m.isik || V()).copy(q3); m.key.position.copy(q3); }
  };
  const ALAN = ['look', 'light', 'lowLight', 'low', 'torchOn', 'smile', 'smileT', 'dy', 'lean', 'walk', 'stare', 'tilt', 'tiltT', 'headDown', 'run', 'evil', 'sit', 'shut', 'under', 'eat', 'talk'];

  // Bir anı oynat. kur(a): başlangıç, kare(s, a, dt): her kare. a.p/yaw/pitch/roll başın yeri; kopuk: false ise gövdesiyle durur (a.g)
  // sn: süre, kes: kararma süresi (0: kesme yok), kal: kamera yeni yerinde kalır, kara: ekran kapalı biter, sessiz: jumpscare sayılmaz
  async function an(ad, o) {
    if (X.over() || A) return; const m = o.m || X.man(), g = m.g, sv = ALAN.map(k => m[k]), vis = g.visible, yer = g.position.clone(), ry = g.rotation.y, rz = g.rotation.z, hp = m.head.position.clone(), renk = m.key.color.getHex(), b0 = F.busy, c0 = { p: cam.pos.clone(), yaw: cam.yaw, pitch: cam.pitch, fov: cam.fov, lim: cam.lim }, had = X.hand?.has, on = pl.on, ui = (X.ui || ['hide']).map(i => [$(i), $(i).hidden]), once = X.man();
    F.busy = true; F.an = ad; F.js = o.sessiz ? 0 : 1; endStick(); vel.set(0, 0, 0); $('sub').textContent = ''; Object.assign(cam, { lim: null, turn: null, move: null }); if (!o.fener) { pl.on = false; if (X.hand) X.hand.has = false; } for (const [e] of ui) e.hidden = true; if (o.m) X.cast?.(m);
    const a = A = { m, g, kopuk: o.kopuk !== false, p: V(), yaw: 0, pitch: 0, roll: 0, olc: g.scale.x, sx: 1, sy: 1, sz: 1, goz: 0, kapak: null, isik: null, ix: .07, iy: .1, iz: .4, cam: null, c0 };
    m.show(0, 0, 0); Object.assign(m, { look: null, light: .8, lowLight: false, low: false, torchOn: false, smile: .6, smileT: .6, lean: 0, walk: 0, run: 0, stare: 1, tilt: 0, tiltT: 0, headDown: 0, sit: false, shut: false, eat: 0, talk: 0, under: 0, scream: 0, wide: 0, dy: a.kopuk ? -60 : 0 }); if ('evil' in m) m.evil = 1; m.key.color.setHex(o.renk ?? 0xe6e0cc); m.head.rotation.set(0, 0, 0); if (a.kopuk) piv.add(m.head); m.sonra = sonra;
    // Sahneyi geri ver
    a.geri = () => {
      duzelt(); if (a.kopuk) { g.add(m.head); m.head.position.copy(hp); m.head.rotation.set(0, 0, 0); } m.sonra = null; m.isik = null; for (const e of eller) e.g.visible = false; bugu.visible = false; ALAN.forEach((k, i) => { if (sv[i] !== undefined) m[k] = sv[i]; }); m.scream = m.wide = 0; m.key.color.setHex(renk); g.position.copy(yer).setY(0); g.rotation.set(0, ry, rz); if (!vis || o.git) m.hide(); if (o.m) X.cast?.(once);
      if (!o.kal) { cam.pos.copy(c0.p); cam.yaw = c0.yaw; cam.pitch = c0.pitch; cam.fov = c0.fov; cam.lim = c0.lim; } if (X.hand) X.hand.has = had; pl.on = on; for (const [e, h] of ui) e.hidden = h; o.bit?.(a); A = null; F.js = 0; F.an = ''; cam.shake = 0;
    };
    o.kur?.(a); const t0 = X.t(); let l = t0; $('fade').style.opacity = 0; await until(() => { const t = X.t(), s = t - t0; o.kare?.(s, a, t - l); l = t; return s >= (o.sn || .9) || X.over(); });
    if (o.kes !== 0) $('fade').style.opacity = 1; a.geri(); snd.hush = Math.max(snd.hush, o.sus ?? 1);
    if (o.kes !== 0 && !o.kara) { await wait(o.kes || .4); $('fade').style.opacity = 0; } F.busy = b0;
  }
  const bak = (to, k = 1) => { const [yy, pp] = X.aim(cam.pos, to), d = Math.atan2(Math.sin(yy - cam.yaw), Math.cos(yy - cam.yaw)); cam.yaw += d * k; cam.pitch += (pp - cam.pitch) * k; }, sars = v => { cam.shake = Math.max(cam.shake, v * j); };
  // Kameranın ölçüsünde nokta ve yön (x sağ, y yukarı, -z ileri)
  const eu = new THREE.Euler(0, 0, 0, 'YXZ'), yon = (x, y, z, o = V()) => o.set(x, y, z).applyEuler(eu.set(cam.pitch, cam.yaw, 0)), ek = (x, y, z, o = V()) => yon(x, y, z, o).add(cam.pos);
  const titre = (t, v = 1) => j * v * Math.sin(t * 57) * Math.sin(t * 23 + 1);
  return { an, ez, koy, cek, eller, bugu, bak, sars, titre, yon, ek, j, iptal() { A?.geri(); }, get acik() { return !!A; } };
}
