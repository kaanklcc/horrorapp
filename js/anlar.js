// Bu oyunun korku anları. Hiçbiri öbürüne benzemez: her birinin yeri, hareketi ve sesi ayrıdır
import * as THREE from 'three';
import { yum, hiz, kar } from './korku.js';

export function buildAnlar(X) {
  const { KO, W, man, cam, snd, hid, F, $, el, wait } = X, { an, ez, koy, cek, bugu, bak, sars, titre, ek, yon } = KO, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), q = V(), n = V(), u = V();
  const kez = () => { const L = new Set(); return (s, t, f) => { const k = t + '' + f; if (s >= t && !L.has(k)) { L.add(k); f(); } }; };
  const kollar = f => { for (const [i, a] of man.arms.entries()) f(a, a.userData.e, i ? 1 : -1); };

  // 1. bölüm, açılış: dolabın kapağını söküp açar, gövdesiyle içeri dalar
  const dolap = () => { const de = kez(), G0 = V(-3.66, 0, 4.98), S = W.slats, ac = o => { const c = Math.cos(o), s = Math.sin(o), px = -4.34, pz = 5.5; S.rotation.y = o; S.position.set(px - px * c - pz * s, 0, pz + px * s - pz * c); }; return an('dolap', { sn: 1.55, kara: true, kopuk: false, renk: 0xdfe6ee, kur(a) { S.visible = true; W.adapt = 1.2; man.g.position.copy(G0); a.uc = 0; a.isik = V(-4.5, 1.86, 4.55); Object.assign(man, { light: .12, smile: 1, smileT: 1 }); a.son = () => { kollar((b, e, s) => { b.rotation.set(-1.5 * a.uc, 0, s * (.1 + .3 * a.uc)); e.rotation.set(-.3 * a.uc, 0, 0); }); man.head.rotation.set(-.32 * a.uc, titre(a.s, .06), .16 * a.uc + titre(a.s + 2, .05)); }; },
    kare(s, a) {
      a.s = s; const k = hiz((s - .42) / .13), l = hiz((s - .52) / .15); de(s, 0, () => { snd.rattle(.1, 1); sars(.04); }); de(s, .42, () => { snd.crash(1.4, .3); snd.demir(.9); snd.slam(1.3); snd.tiz(.9, 620, 1500, .6); W.flash = 1.5; sars(.13); }); de(s, .56, () => { snd.scream(0, 1); snd.dip(1); man.scream = 1; sars(.1); });
      ac(s < .42 ? -.03 * Math.abs(Math.sin(s * 34)) : -1.95 * k); a.uc = l; const g = man.g; g.position.set(kar(G0.x, -3.74, l), 0, kar(G0.z, 4.9, l)); g.rotation.y = Math.atan2(cam.pos.x - g.position.x, cam.pos.z - g.position.z); man.lean = .4 * l + .015 * Math.sin(s * 21) * l; man.dy = -.12 * l; man.light = .12 + .5 * l; man.head.getWorldPosition(q); q.y -= .05 * l; bak(q, .4); cam.fov += ((l > .1 ? 70 : 72) - cam.fov) * .25; },
    bit() { S.rotation.y = 0; S.position.set(0, 0, 0); S.visible = false; } }); };

  // Salon camı: sırıtarak iki kez kafa atar, yüzü camda ezilerek aşağı kayar, soluğu camı kaplar
  const cam1 = () => { const de = kez(), G = -.014, x0 = 3.09; return an('cam', { sn: 2.75, kes: .45, renk: 0xf0d6ae, kur(a) { Object.assign(man, { light: .5, smile: 1, smileT: 1 }); a.p.set(x0, 1.54, -.7); a.ix = -.22; a.iy = .16; a.iz = .3; a.z0 = cam.pos.z; W.lamp2 = .5; },
    kare(s, a) {
      const c1 = hiz(s / .07), g1 = yum((s - .5) / .3), c2 = hiz((s - .92) / .06), kay = yum((s - 1.15) / 1.5), deg = s < .92 ? s > .06 && g1 < .12 : 1, d = s < .92 ? .12 : kar(.115, .084, yum((s - .93) / .22)); cam.pos.z = a.z0 + .07 * hiz((s - .05) / .2) + .05 * hiz((s - .95) / .2);
      a.p.z = G - (s < .92 ? kar(kar(.7, d * a.olc, c1), .34, g1) : kar(.34, d * a.olc, c2)); a.p.y = 1.54 - .1 * kay; a.p.x = x0 + .02 * kay; a.roll = kar(-.06, .1, g1) + .34 * kay + titre(s, .01); if (deg) ez(d); else ez(.3);
      de(s, .05, () => { snd.camYuz(1); sars(.09); }); de(s, .6, () => snd.mbreath(.6, 0)); de(s, .95, () => { snd.camYuz(1.6); snd.dip(1); snd.scream(0, .6, true); sars(.16); }); de(s, 1.3, () => snd.nail(.1, .8)); de(s, 1.7, () => snd.mbreath(1.1, 0));
      if (s > 1.02) { const e = hiz((s - 1.02) / .08), y = 1.7 - .24 * kay; koy(0, q.set(x0 + .138, y, G - .006 - .2 * (1 - e)), n.set(0, 0, -1), u.set(.2, 1, 0), { poz: 'kanca', dir: V(.35, -1, -.7), boy: .4, olc: 1.05 }); }
      bugu.visible = true; bugu.position.set(a.p.x - .02, a.p.y - .07, G + .008); bugu.rotation.set(0, 0, s); bugu.scale.setScalar(.12 + .5 * yum((s - 1) / 1.6)); bugu.material.opacity = .85 * yum((s - 1) / 1.5) * (.8 + .2 * Math.sin(s * 6)); bak(q.set(a.p.x, a.p.y - .01, G), .25); cam.fov += (52 - cam.fov) * .2; } }); };

  // Kapı deliği: önce ağzı bütün deliği kaplar, sonra geri çekilip sırıtır
  const delik = () => { const de = kez(); return an('delik', { sn: 1.95, kes: .5, renk: 0xe8dcc4, kur(a) { $('peep').hidden = false; a.olc = 3.1; Object.assign(man, { light: .55, smile: .4, smileT: .4 }); a.isik = V(); },
    kare(s, a) {
      const c = hiz(s / .08), g = yum((s - .85) / .45), D = kar(kar(2.4, .5, c), 1.5, g), m = kar(.073, .004, g); ek(titre(s, .012), m * a.olc + titre(s + 3, .01), -D, a.p); a.yaw = cam.yaw + titre(s, .03); a.pitch = cam.pitch + .06 * Math.sin(s * 19) * (1 - g); a.roll = .3 * g; a.ez = 0; ek(.16, .2, -.05, a.isik);
      de(s, .04, () => { snd.pound(1, 0, 1.5); snd.bogukCiglik(1.3); snd.tiz(.8, 1500, 900, .5); man.scream = 1; sars(.05); }); de(s, .85, () => { man.scream = 0; man.smile = man.smileT = 1; snd.mbreath(1, 0); snd.kemik(3, 0, .6); }); man.light = kar(.35, .8, g); } }); };

  // Yerdeki delik: ışığı kararır, altında bir göz açılır. Çığlık yok
  const GZ = (() => {
    const g = new THREE.Group(); g.position.set(2.45, .0155, 3.55); g.rotation.order = 'YXZ'; W.scene.add(g); g.visible = false; const add = (G, m, y) => { const k = new THREE.Mesh(G, m); k.position.y = y; g.add(k); return k; }, kara = add(new THREE.CircleGeometry(.0235, 30), new THREE.MeshBasicMaterial({ color: 0x050302 }), 0); kara.rotation.x = -Math.PI / 2;
    const yuva = new THREE.Group(); yuva.scale.set(1, .15, 1); yuva.position.y = .001; g.add(yuva); const top = new THREE.Mesh(new THREE.SphereGeometry(.0215, 32, 24), man.eyes[0].ball.material); yuva.add(top);
    const M = new THREE.MeshStandardMaterial({ color: 0x6b4c3c, roughness: .7, side: 2 }), kp = [1, -1].map(s => { const G = new THREE.PlaneGeometry(1, 1, 26, 1), k = add(G, M, .0062); k.frustumCulled = false; return { G, s }; });
    const kapak = v => { for (const { G, s } of kp) { const P = G.attributes.position; for (let r = 0, i = 0; r < 2; r++) for (let c = 0; c <= 26; c++, i++) { const a = c / 26 * Math.PI, R = .0235, x = Math.cos(a) * R, z = Math.sin(a) * R * (r ? v * (s > 0 ? .62 : .8) : 1); P.setXYZ(i, x, r ? .0006 : -.0012, z * -s); } P.needsUpdate = true; G.computeVertexNormals(); } };
    kapak(0); return { g, top, kapak };
  })();
  const deliktekiGoz = () => { const de = kez(), P0 = cam.pos.clone(), H = V(2.45, .02, 3.55), Y = V(2.5, .3, 3.36); return an('goz', { sn: 6.3, kara: true, sessiz: true, renk: 0xffc890, kur(a) { a.p.set(0, -40, 0); a.isik = V(2.56, .2, 3.62); man.light = 0; W.adapt = Math.max(W.adapt, 1); GZ.kapak(0); },
    kare(s, a) {
      const k = yum((s - .3) / 3); cam.pos.lerpVectors(P0, Y, k); cam.pos.y += .012 * Math.sin(s * 5) * (1 - k); bak(H, .06 + .3 * k); cam.fov += (kar(70, 34, k) - cam.fov) * .06; de(s, .4, () => snd.cloth?.(0, .4)); de(s, 1.2, () => snd.scared(.5)); de(s, 2.6, () => { snd.hush = 3; });
      GZ.g.visible = s > 2.7; man.light = .34 * yum((s - 2.7) / .5); const o = s < 3.75 ? 0 : s < 4.55 ? hiz((s - 3.75) / .5) : s < 4.72 ? 1 - yum((s - 4.55) / .08) : hiz((s - 4.72) / .1); GZ.kapak(o); GZ.g.rotation.y = Math.atan2(cam.pos.x - H.x, cam.pos.z - H.z); const d = yum((s - 4.75) / .12), sa = s < 4.55 ? .55 * Math.sin((s - 3.7) * 3.4) : 0; GZ.top.rotation.set(-Math.PI / 2 + kar(.35, .42, d), 0, kar(sa, 0, d));
      de(s, 2.7, () => { snd.thump(0, .3); W.holeOn = 0; }); de(s, 3.75, () => snd.mbreath(.55, 0)); de(s, 4.76, () => { snd.low(); snd.kulak(.2, .8); snd.scared(.9); }); if (s > 6.05) $('fade').style.opacity = 1; },
    bit() { GZ.g.visible = false; W.holeOn = 1; } }); };

  // 2. bölüm, merdiven: ışığın düğmesine basan elinin üstüne ıslak bir el kapanır
  const dugme = isik => { const de = kez(), P = W.sw[1].clone().add(V(0, 0, -.0115)), N0 = V(0, 0, -1); return an('dugme', { sn: 2.1, kes: 0, renk: 0xbccbd6, kur(a) { a.p.set(0, -40, 0); a.isik = V(); man.light = .16; F.el = 1; el.on(el.R, b => el.to(b, q.copy(P).setY(P.y - a.bas), N0, u.set(-.25, 1, 0), 'goster'), 14); a.bas = 0; },
    kare(s, a) {
      const T = [.05, .4, .75], b = T.reduce((m, x) => Math.max(m, s > x && s < x + .16 ? 1 : 0), 0); a.bas = .004 * b; for (const x of T) de(s, x, () => snd.click()); a.isik.set(P.x - .28, P.y + .26, P.z - .42); bak(q.copy(P).add(V(-.03, -.03, 0)), .12); cam.fov += (50 - cam.fov) * .08;
      de(s, .8, () => snd.drip(.5, .3)); de(s, 1.02, () => { snd.palm(.2, 1); snd.dip(1.3); snd.tiz(1, 1900, 780, .6); snd.gasp(); sars(.12); }); if (s > .94) { const e = hiz((s - .94) / .09), z = yum((s - 1.2) / .6); koy(0, n.set(P.x + kar(.4, -.016, e), P.y - .072 + kar(.05, 0, e), P.z - kar(.2, .064, e)), N0, u.set(-.55, 1, 0), { poz: s > 1.02 ? 'kanca' : 'sal', dir: V(1, -.35, -.75), boy: .75, olc: 1.32 }); man.light = .16 + .3 * e - .1 * z; sars(.02 * e); }
      de(s, 1.55, () => snd.kulak(.8, 1)); de(s, 2.02, () => { snd.click(); isik?.(); }); },
    bit() { F.el = 0; el.clear(); } }); };

  // Tavandaki delikten bakarken: çatalı kaldırır ve deliğe saplar
  const CT = (() => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xd9dee2, metalness: .25, roughness: .22 }), add = (G, x, y, z) => { const k = new THREE.Mesh(G, m); k.position.set(x, y, z); g.add(k); return k; }; for (let i = 0; i < 4; i++) { const x = -.0105 + i * .007, t = add(new THREE.CylinderGeometry(.0016, .0004, .05, 8), x, 0, -.025); t.rotation.x = -Math.PI / 2; } add(new THREE.BoxGeometry(.0255, .003, .022), 0, 0, -.06); const s = add(new THREE.CylinderGeometry(.0028, .0085, .03, 10), 0, 0, -.084); s.rotation.x = -Math.PI / 2; s.scale.x = 1; const h = add(new THREE.CylinderGeometry(.0052, .0028, .11, 10), 0, 0, -.152); h.rotation.x = -Math.PI / 2; g.scale.setScalar(3.4); g.visible = false; W.scene.add(g); return g; })();
  const catal = () => { const de = kez(), P = man.g.position.clone(), ry = man.g.rotation.y, dy = man.dy; return an('catal', { sn: 1.5, kara: true, kopuk: false, renk: 0xf0dcb8, kur(a) { $('peep').hidden = false; man.g.position.copy(P); man.g.rotation.y = ry; Object.assign(man, { dy, look: cam.pos, light: 1.3, smile: 1, smileT: 1, tilt: .25, tiltT: .3 }); a.goz = null; CT.visible = true; },
    kare(s, a) {
      const k = yum(s / .7), v = hiz((s - .98) / .07), x = kar(kar(.12, .062, k), .0, v), y = kar(kar(-.3, .045, k), .0, v), z = kar(-.34, -.115, v); ek(x, y, z, CT.position); q.copy(cam.pos); CT.lookAt(q); CT.rotateY(kar(-.5, -.18, v)); CT.rotateX(kar(-1.15, -.24, v)); CT.rotateZ(kar(.5, .3, v)); n.set(0, 0, 1).applyQuaternion(CT.quaternion); // n: çatalın ucu bu yöne bakar
      koy(0, q.copy(CT.position).addScaledVector(n, -.56), yon(0, 0, 1, V()), yon(-1, .25, 0, u), { poz: 'tut', dir: yon(.35, -.5, -1, V()), boy: .5, olc: 1.7 }); de(s, 0, () => snd.cutlery(.2)); de(s, .7, () => { snd.hush = .3; }); de(s, 1.0, () => { snd.sapla(1.5, 0); snd.demir(1.1); snd.tiz(1, 2600, 1300, .5); snd.scream(0, .55, true); sars(.16); $('red').style.opacity = 1; }); if (s > 1.12) $('fade').style.opacity = 1; },
    bit() { CT.visible = false; $('red').style.opacity = 0; } }); };

  // Sandalyede, karanlıkta: yanağını yanağına dayar, sonra birden sana döner
  const omuz = () => { const de = kez(); return an('omuz', { sn: 2.5, kes: .5, renk: 0xc8d2da, kur(a) { a.isik = V(); Object.assign(man, { light: 0, smile: .3, smileT: .3 }); a.goz = [0, 0]; W.adapt = .6; a.y0 = cam.yaw; a.q0 = cam.pitch; },
    kare(s, a) {
      const k = yum((s - .15) / 1.15), d = hiz((s - 1.62) / .09); cam.pitch += (a.q0 - cam.pitch) * .1; cam.yaw = a.y0; ek(kar(kar(.36, .125, k), .016, d), kar(kar(.1, .0, k), -.004, d), kar(kar(-.02, -.27, k), -.37, d), a.p); a.yaw = cam.yaw + kar(Math.PI * kar(.98, .8, k), .12, d) + titre(s, .05) * d; a.roll = kar(-.22 * k, .32, d) + titre(s + 1, .04) * d; a.pitch = .05; if (d > 0) a.goz = 0; ek(kar(-.12, .1, d), .16, kar(-.42, -.06, d), a.isik); man.light = .11 * k + .3 * d; cam.fov += ((d ? 58 : 66) - cam.fov) * .15;
      de(s, .1, () => snd.cloth?.(.6, .5)); de(s, .55, () => snd.kulak(.75, 1.1)); de(s, 1.62, () => { snd.kemik(4, .2, 1.4); snd.tiz(1.1, 820, 2100, .6); snd.scream(.1, .95); snd.dip(1); man.scream = 1; man.smile = man.smileT = 1; sars(.14); }); } }); };

  // Son kare: kapanan delikten bir parmak uzanır. Çığlık yok
  const parmak = () => { const de = kez(), P0 = cam.pos.clone(), Y = V(2.3, 2.43, 3.93), goster = v => { const H = KO.eller[0].H; for (const i of [1, 2, 3]) H.f[i].j[0].visible = v; H.t.visible = v; }; return an('parmak', { sn: 4.6, kara: true, sessiz: true, renk: 0xf2d8b4, kur(a) { a.p.set(0, -40, 0); a.isik = V(2.62, 2.42, 3.82); man.light = .5; W.adapt = Math.max(W.adapt, .6); goster(false); },
    kare(s, a) {
      const k = .078 * yum((s - .35) / 1.7) - .012 * Math.max(0, Math.sin((s - 2.25) * 6.5)) * (s > 2.25 && s < 3.2 ? 1 : 0) - .09 * hiz((s - 3.95) / .14), H = W.hole.position, e = koy(0, q.set(H.x, H.y - k, H.z), n.set(.35, 0, 1).normalize(), u.set(0, -1, 0), { poz: 'goster', dir: UP, boy: .3, olc: 1 }), kv = .55 * Math.max(0, Math.sin((s - 2.25) * 6.5)) * (s > 2.25 && s < 3.2 ? 1 : 0); e.H.f[0].j[1].rotation.x -= kv; e.H.f[0].j[2].rotation.x -= kv * .6;
      cam.pos.lerpVectors(P0, Y, yum(s / 2.2)); bak(q.set(H.x, H.y - .035, H.z), .1); cam.fov += (34 - cam.fov) * .04; de(s, .35, () => snd.nail(0, .22)); de(s, 2.3, () => snd.kemik(2, 0, .5)); de(s, 3.95, () => { snd.cloth?.(0, .5); snd.thump(0, .5); snd.scared(.8); }); }, bit() { goster(true); } }); };

  // Yakalanınca: avucu bütün yüzünü kapatır
  const olum = () => { const de = kez(), y = cam.yaw, f = V(-Math.sin(y), 0, -Math.cos(y)); return an('olum', { sn: 1.75, kara: true, kopuk: false, renk: 0xe8dcc4, kur(a) { cam.pitch = 0; man.g.position.set(cam.pos.x + f.x * 1, 0, cam.pos.z + f.z * 1); man.g.rotation.y = y; Object.assign(man, { dy: cam.pos.y - 1.84, light: .7, smile: 1, smileT: 1, tilt: .12, tiltT: .3 }); a.isik = V(); man.arms[0].visible = false; a.goz = 0; W.adapt = Math.min(W.adapt, 1); },
    kare(s, a) {
      const k = hiz((s - .22) / .2), z = yum((s - .5) / .6); ek(.1, .16, .1, a.isik); man.light = .7 * (1 - .6 * z); de(s, 0, () => { snd.dip(1.2); snd.scared(1); sars(.08); }); de(s, .25, () => snd.cloth?.(0, 1)); de(s, .4, () => { snd.palm(0, .9); snd.bezCarp(1.3); snd.gasp(); sars(.13); }); de(s, .75, () => snd.bogukCiglik(.8));
      const d = kar(.62, .128, k) - .012 * z; koy(0, ek(kar(.2, -.004, k), kar(-.24, 0, k), -d, q), yon(0, 0, -1, n), yon(.16, 1, 0, u), { poz: k > .9 ? 'duz' : 'sal', dir: yon(.25, -.75, -1, V()), boy: .6, olc: 1.35 }); man.g.position.set(cam.pos.x + f.x * kar(1, .8, k), 0, cam.pos.z + f.z * kar(1, .8, k)); if (s > .85) $('fade').style.opacity = yum((s - .85) / .5); cam.fov += (66 - cam.fov) * .15; },
    bit() { man.arms[0].visible = true; } }); };

  return { dolap, cam: cam1, delik, deliktekiGoz, dugme, catal, omuz, parmak, olum };
}
