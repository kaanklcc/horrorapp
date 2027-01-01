// Evi oyuncu yönetir: ışık düğmeleri, yerde kırık bardak, açık musluk. Hepsinin bir iyi, bir kötü yanı var.
import * as THREE from 'three';

export function buildEv(X) {
  const { $, W, V, F, cam, man, snd, hid, calm, clamp, until, wait, say, room, near2, loc, stage, camera } = X, S = () => X.S, { box, cyl, M, lam } = W.kit, yok = m => { m.castShadow = false; return m; };

  // ---------- Işık düğmeleri: [oda, yer, baktığı yön]
  const DUG = { hall: ['h', V(.932, 1.2, 3.66), -1], salon: ['s', V(1.068, 1.2, 3.66), 1], kitchen: ['k', V(-1.068, 1.2, 3.2), -1] }, kol = {}, neon = {};
  for (const k in DUG) { const [, p, s] = DUG[k]; yok(box(.012, .09, .09, p.x, p.y, p.z, M.white)); const d = kol[k] = yok(box(.012, .05, .03, p.x + s * .008, p.y, p.z, M.white)); d.rotation.z = -s * .14; neon[k] = yok(new THREE.Mesh(new THREE.BoxGeometry(.004, .005, .014), new THREE.MeshBasicMaterial({ color: 0xff7a30, fog: false }))); neon[k].position.set(p.x + s * .008, p.y - .034, p.z); W.scene.add(neon[k]); }
  const ROOM = { s: 'salon', k: 'kitchen', h: 'hall' }, yaniyor = k => !!(W.power && W.dug[k]), isikVar = () => yaniyor('hall') || yaniyor('kitchen') || (yaniyor('salon') && !S().curtain);
  const cevir = k => { const s = S(), v = s.isik[k] = s.isik[k] ? 0 : 1; kol[k].rotation.z = (v ? -1 : 1) * DUG[k][2] * .14; snd.click(); if (!v && k !== 'hall' && F.watch) F.tep = { id: 'isik', t: X.t + 2.4 }; };
  // Işığı yanan, perdesi açık odada dışarıdan görünürsün
  const gorunur = () => { const q = room(cam.pos); return (q === 's' && !S().curtain && yaniyor('salon')) || (q === 'k' && yaniyor('kitchen')); };
  const karanlik = () => { const q = ROOM[room(cam.pos)]; return !!q && !!W.power && !W.dug[q]; };

  // ---------- Bardaklar ve yerdeki cam
  const bar = new THREE.Group(); W.scene.add(bar); { const m = new THREE.MeshStandardMaterial({ color: 0xbfd6d8, transparent: true, opacity: .34, roughness: .06, side: 2, depthWrite: false }); for (const [x, z] of [[-1.74, .46], [-1.84, .55]]) { const c = yok(new THREE.Mesh(new THREE.CylinderGeometry(.034, .027, .105, 22, 1, true), m)); c.position.set(x, .955, z); const d = yok(new THREE.Mesh(new THREE.CylinderGeometry(.027, .027, .008, 22), m)); d.position.set(x, .907, z); bar.add(c, d); } }
  const sm = new THREE.MeshStandardMaterial({ color: 0xcfe2e4, roughness: .05, metalness: .25, transparent: true, opacity: .72, side: 2, emissive: 0x2a3a40 }), G = (() => { const s = new THREE.Shape(); s.moveTo(-.5, -.35); s.lineTo(.6, -.2); s.lineTo(.05, .6); return new THREE.ShapeGeometry(s); })(), N = 34;
  const kirik = [0, 1].map(j => { const m = new THREE.InstancedMesh(G, sm, N), o = new THREE.Object3D(); let q = 7 + j * 13; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < N; i++) { const a = r() * 6.283, d = .06 + .36 * r() ** .8, b = .016 + .038 * r() ** 2; o.position.set(Math.cos(a) * d, .016 + r() * .012, Math.sin(a) * d); o.rotation.set(-Math.PI / 2 + (r() - .5) * .9, (r() - .5) * .9, r() * 6.283); o.scale.setScalar(b); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.visible = false; m.frustumCulled = false; W.scene.add(m); return m; });
  const cam2 = () => S().cam || [], ciz = () => { kirik.forEach((m, i) => { const c = cam2()[i]; m.visible = !!c && !c.yok; if (c) m.position.set(c.x, 0, c.z); }); bar.visible = S().bardak < 0; W.water.visible = !!S().su; };
  const onum = V(), yeri = () => onum.set(cam.pos.x - Math.sin(cam.yaw) * .62, .1, cam.pos.z - Math.cos(cam.yaw) * .62);
  function al() { const s = S(); s.bardak = 2; ciz(); snd.plates(.1, .5); const g = gorunur(); if (g) { s.uyari = true; F.tep = { id: 'bardak', t: X.t + 1.6, zor: 1 }; } say('Yerde kırarsam, bastığında duyarım.', 'think'); }
  function kir() { const s = S(), p = yeri(); s.cam.push({ x: p.x, z: p.z }); s.bardak--; ciz(); snd.glass(1, 0, .9); snd.citir(0, 1); if (!calm) cam.shake = Math.max(cam.shake, .02); if (F.hazir) F.tep = { id: 'kirdi', t: X.t + 2.2, zor: 1 }; }
  // Sesin geldiği yer ekranda halka olarak görünür: kulaklık olmadan da anlaşılsın
  const halka = $('kulak'), pv = V(); function goster(p) { pv.copy(p).applyMatrix4(camera.matrixWorldInverse); const arka = pv.z > -.1, sx = pv.x; pv.applyMatrix4(camera.projectionMatrix); const w = stage.clientWidth, h = stage.clientHeight; let x = (pv.x + 1) / 2 * w, y = (1 - pv.y) / 2 * h; if (arka || x < 34 || x > w - 34) x = (arka ? sx : pv.x) > 0 ? w - 34 : 34; if (arka) y = h * .45; halka.style.transform = `translate(${x | 0}px,${clamp(y, 90, h - 220) | 0}px)`; halka.hidden = false; halka.className = ''; void halka.offsetWidth; halka.className = 'on'; const n = halka._n = (halka._n || 0) + 1; wait(1.8).then(() => { if (halka._n === n) halka.hidden = true; }); }
  const g0 = V();
  // Adam cama bastı mı? Kaç saniye duraklar
  function basti(p) {
    for (const c of cam2()) { if (c.yok) continue; const u = Math.hypot(p.x - c.x, p.z - c.z); if (u > .8) c.ic = 0; if (u > .5 || c.ic) continue; c.ic = 1; if (S().uyari) { c.yok = 1; ciz(); snd.citir(loc(p)[1], .3); return .9; }
      const q = loc(p)[1]; snd.citir(q, kis() < 1 ? .25 : 1); if (kis() === 1) goster(g0.set(c.x, .05, c.z)); c.n = (c.n || 0) + 1; if (c.n === 1) { snd.presence(); wait(.35).then(() => { if (!X.over && !X.sub.textContent) say('Ah.', 'man', -.9); }); return 1.5; } return .5; }
    return 0;
  }
  // Oyuncu kendi camına basarsa: ses çıkar, tökezler
  let son = -9; const bastim = () => { if (X.t < son + 1.4) return 1; for (const c of cam2()) if (!c.yok && Math.hypot(cam.pos.x - c.x, cam.pos.z - c.z) < .34 && X.t > (c.z0 || 0)) { son = X.t; c.z0 = X.t + 4; snd.citir(0, 1); if (!calm) cam.shake = Math.max(cam.shake, .03); if (!S().kendi && !X.sub.textContent) { S().kendi = 1; say('Kendi camıma bastım.', 'think', -.4); } return .12; } return 1; };

  // ---------- Musluk: su sesi seni örter, ama sen de onu duyamazsın
  const su = v => { S().su = v; W.water.visible = v; snd.click(); };
  const ortu = () => !S().su ? 1 : room(cam.pos) === 'w' ? .3 : .6, kis = () => S().su && room(cam.pos) === 'w' ? .22 : 1;

  const ACTS = [
    ...Object.entries(DUG).map(([k, [r, p]]) => ({ r, p, d: 1.25, l: () => S().isik[k] ? 'Işığı kapat' : 'Işığı aç', on: () => F.free && !!W.power && !F.iz, do: () => cevir(k) })),
    { r: 'k', p: V(-1.79, .98, .5), d: 1.5, l: 'Bardakları al', on: () => (F.items || F.hide) && !F.plates && S().bardak < 0, do: al },
    { get p() { return yeri(); }, d: 9, mute: 1, l: () => `Bardağı burada kır (${S().bardak})`, on: () => S().bardak > 0 && (F.hazir || F.hide) && !cam2().some(c => near2(c, 1.1)), do: kir },
    { r: 'w', p: V(1.9, 1, 7.7), d: 1.35, l: () => S().su ? 'Musluğu kapat' : 'Musluğu aç', on: () => (F.hazir || F.hide) && !F.tap, do() { su(!S().su); if (S().su && !X.sub.textContent) say('Su sesi beni örter. Ama ben de onu duyamam.', 'think'); } },
    { get p() { return yeri(); }, d: 9, mute: 1, l: 'Hazırım', on: () => F.hazir && X.t > F.hazir + 12, do() { F.hz = X.t; } },
  ];
  // Her kare: karanlık oda gözü yorar, görünüyorsan göz işareti yanar
  const goz = $('goz'); let gor = 0; new ResizeObserver(() => { $('ust').style.top = Math.max(64, $('goal').offsetHeight + 22) + 'px'; }).observe($('goal')); // uzun görev iki satır olunca uyarı altına iner
  function tick(dt) {
    W.los += ((karanlik() ? .2 : 1) - W.los) * Math.min(1, dt * 3); for (const k in neon) neon[k].visible = !!W.power && !W.dug[k];
    const v = !!F.go && !X.over && !F.an && !F.intro && !F.dread && !hid.spot && $('phone').hidden && $('peep').hidden && !!(F.watch || F.hazir) && gorunur(); if (goz.hidden === v) goz.hidden = !v; gor = v ? gor + dt : 0;
    if (gor > 3 && !S().goz && X.can() && !X.sub.textContent && !X.mesgul()) { S().goz = 1; say('Işık açık. Dışarıdan görünüyorum.', 'think'); }
  }
  return { ACTS, tick, ciz, kur() { const s = S(); W.dug = s.isik; W.los = 1; for (const k in DUG) kol[k].rotation.z = (s.isik[k] ? -1 : 1) * DUG[k][2] * .14; for (const c of cam2()) c.ic = c.z0 = 0; halka.hidden = true; ciz(); }, gorunur, isikVar, yaniyor, basti, bastim, su, ortu, kis, goster };
}
