// Kapıdaki adam: kapüşonlu yağmurluk, uzun yüz, fazla geniş bir gülümseme.
import * as THREE from 'three';

const gauss = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
// Birim küre yönünden yüz yüzeyine
function face(n) {
  const { x, y, z } = n, f = Math.max(0, z);
  let r = 1;
  r += .1 * (gauss(x, y, .52, -.08, .2, .16) + gauss(x, y, -.52, -.08, .2, .16)) * f;      // elmacık
  r -= .2 * (gauss(x, y, .37, .17, .2, .14) + gauss(x, y, -.37, .17, .2, .14)) * f;        // göz çukuru
  r += .1 * gauss(x, y, 0, .36, .6, .09) * f;                                              // kaş kemeri
  r += (.26 * gauss(x, y, 0, -.13, .1, .13) + .12 * gauss(x, y, 0, .08, .08, .2)) * f;     // burun
  r -= .13 * (gauss(x, y, .55, -.42, .16, .2) + gauss(x, y, -.55, -.42, .16, .2)) * f;     // çökük yanak
  r += .1 * gauss(x, y, 0, -.86, .28, .14) * f;                                            // çene
  const jaw = y < 0 ? 1 - .3 * (-y) ** 1.6 : 1;
  return new THREE.Vector3(x * .084 * r * jaw, y * .138 * (y < 0 ? 1.06 : 1), z * .104 * r);
}

export function buildMan(scene) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; scene.add(g);
  const std = (c, r, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
  const bc = document.createElement('canvas'); bc.width = bc.height = 256; const bx = bc.getContext('2d'); bx.fillStyle = '#808080'; bx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { bx.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.13)`; bx.lineWidth = 1 + i % 6; const x = i * 71 % 256, y = i * 113 % 256; bx.beginPath(); bx.moveTo(x, y); bx.quadraticCurveTo(x + i * 17 % 50 - 25, y + 30, x + i * 29 % 40 - 20, y + 40 + i % 50); bx.stroke(); }
  const bt = new THREE.CanvasTexture(bc); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(3, 2);
  const coat = std(0x22352c, .5, { side: 2, bumpMap: bt, bumpScale: 2.2 }), dark = std(0x0b0c0d, .5), skin = std(0xffffff, .55, { vertexColors: true }), hand = std(0x8f7867, .55);
  const mesh = (geo, m, p, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = true; p.add(k); return k; };

  // Bacaklar
  const legs = [-.11, .11].map(x => { const l = new THREE.Group(); l.position.set(x, .92, 0); g.add(l); mesh(new THREE.CylinderGeometry(.085, .065, .86, 14), dark, l, 0, -.42, 0); const b = mesh(new THREE.CapsuleGeometry(.058, .17, 6, 12), std(0x2b2119, .26), l, 0, -.865, .06); b.rotation.x = Math.PI / 2; b.scale.set(1.3, 1.05, .95); const so = mesh(new THREE.BoxGeometry(.15, .03, .33), std(0x0c0a08, .5), l, 0, -.905, .05); so.castShadow = true; mesh(new THREE.CylinderGeometry(.075, .07, .26, 14), std(0x2b2119, .26), l, 0, -.74, 0); return l; });
  // Gövde
  const prof = [[.31, .5], [.29, .7], [.255, .95], [.245, 1.15], [.26, 1.32], [.25, 1.44], [.17, 1.53], [.07, 1.57]].map(p => new THREE.Vector2(...p));
  const bodyG = new THREE.LatheGeometry(prof, 40), bp = bodyG.attributes.position;
  for (let i = 0; i < bp.count; i++) { const a = Math.atan2(bp.getZ(i), bp.getX(i)), y = bp.getY(i), k = 1 + .045 * Math.sin(a * 9 + y * 3) * Math.max(0, 1.3 - y); bp.setX(i, bp.getX(i) * k); bp.setZ(i, bp.getZ(i) * k * .66); }
  bodyG.computeVertexNormals(); mesh(bodyG, coat, g);
  mesh(new THREE.BoxGeometry(.025, .95, .012), std(0x0a0f0c, .5), g, 0, 1, .172);
  for (const y of [.75, .95, 1.15, 1.35]) { const b = mesh(new THREE.CylinderGeometry(.012, .012, .01, 12), std(0x8b8d88, .3, { metalness: .8 }), g, .035, y, .185); b.rotation.x = Math.PI / 2; }

  // Kollar
  function buildHand(p, m = hand) {
    const h = new THREE.Group(); p.add(h);
    const palm = mesh(new THREE.SphereGeometry(.05, 16, 12), m, h, 0, -.045, 0); palm.scale.set(.85, 1.15, .42);
    [-.033, -.011, .011, .033].forEach((x, i) => { const f = new THREE.Group(); f.position.set(x, -.092, 0); h.add(f); const l = [.045, .055, .052, .04][i]; mesh(new THREE.CapsuleGeometry(.0088, l, 4, 8), m, f, 0, -l / 2, 0); const f2 = new THREE.Group(); f2.position.y = -l - .006; f.add(f2); mesh(new THREE.CapsuleGeometry(.0076, l * .85, 4, 8), m, f2, 0, -l / 2, 0); f.rotation.x = -.22; f2.rotation.x = -.45; f.userData.k = f2; });
    const th = mesh(new THREE.CapsuleGeometry(.0105, .05, 4, 8), m, h, .05, -.06, .012); th.rotation.z = .6;
    h.userData.hidden = [palm, th]; return h;
  }
  const yenIci = std(0x0b0c0d, .9, { side: 2 }), arms = [-1, 1].map(s => {
    const a = new THREE.Group(); a.position.set(s * .25, 1.43, 0); a.rotation.z = s * .1; g.add(a);
    mesh(new THREE.CapsuleGeometry(.075, .25, 6, 14), coat, a, 0, -.16, 0);
    const e = new THREE.Group(); e.position.y = -.35; a.add(e); mesh(new THREE.CylinderGeometry(.068, .061, .33, 18, 1, true), coat, e, 0, -.15, 0); mesh(new THREE.CylinderGeometry(.028, .0585, .075, 18, 1, true), yenIci, e, 0, -.277, 0); mesh(new THREE.CapsuleGeometry(.025, .07, 4, 10), hand, e, 0, -.285, 0);
    const h = buildHand(e); h.position.y = -.3; a.userData.e = e; a.userData.h = h; return a;
  });

  // Baş
  const head = new THREE.Group(); head.position.set(0, 1.835, .02); g.add(head);
  const hg = new THREE.SphereGeometry(1, 110, 84), hp = hg.attributes.position, col = new Float32Array(hp.count * 3), v = new THREE.Vector3();
  for (let i = 0; i < hp.count; i++) {
    v.fromBufferAttribute(hp, i); const { x, y, z } = v, f = z > 0 ? 1 : 0, q = face(v); hp.setXYZ(i, q.x, q.y, q.z);
    const soc = (gauss(x, y, .37, .13, .22, .15) + gauss(x, y, -.37, .13, .22, .15)) * f, ck = (gauss(x, y, .55, -.42, .2, .24) + gauss(x, y, -.55, -.42, .2, .24)) * f, ns = gauss(x, y, 0, -.16, .13, .12) * f;
    const m = .93 + .07 * Math.sin(x * 31 + y * 17) * Math.sin(y * 41 - x * 13), d = (1 - .6 * soc) * (1 - .35 * ck) * m;
    col[i * 3] = (.56 + .1 * ns) * d; col[i * 3 + 1] = (.44 - .04 * ns) * d; col[i * 3 + 2] = (.36 - .03 * ns) * d;
  }
  hg.setAttribute('color', new THREE.BufferAttribute(col, 3)); hg.computeVertexNormals(); mesh(hg, skin, head);

  mesh(new THREE.CylinderGeometry(.041, .056, .2, 20), std(0x2a201a, .8), g, 0, 1.66, .005);
  const cap = mesh(new THREE.SphereGeometry(1, 36, 14, 0, Math.PI * 2, 0, 1.05), dark, head, 0, .008, -.004); cap.scale.set(.089, .14, .106); cap.rotation.x = -.12;
  // Gözler
  const ec = document.createElement('canvas'); ec.width = 256; ec.height = 128; const eg = ec.getContext('2d');
  eg.fillStyle = '#cfc6b2'; eg.fillRect(0, 0, 256, 128); eg.strokeStyle = 'rgba(140,30,20,.4)';
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; eg.beginPath(); eg.moveTo(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34); eg.lineTo(64 + Math.cos(a + .15) * 60, 64 + Math.sin(a + .15) * 60); eg.stroke(); }
  for (const [r, c] of [[25, '#17150c'], [22, '#7d6a2a'], [16, '#a98f3c'], [11, '#030303']]) { eg.fillStyle = c; eg.beginPath(); eg.arc(64, 64, r, 0, 7); eg.fill(); }
  const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace;
  const eyeM = new THREE.MeshStandardMaterial({ map: et, roughness: .08, emissive: 0xffffff, emissiveMap: et, emissiveIntensity: .12 });
  const eyes = [-1, 1].map(s => {
    const o = new THREE.Group(); o.position.set(s * .0315, .019, .0735); head.add(o);
    const ball = mesh(new THREE.SphereGeometry(.0175, 28, 20), eyeM, o); ball.castShadow = false; // dokunun u=.25 noktası +z'ye bakar
    const lidM = std(0x5d4538, .6, { side: 2 });
    const up = mesh(new THREE.SphereGeometry(.0192, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lidM, o), lo = mesh(new THREE.SphereGeometry(.019, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lidM, o); lo.rotation.x = .62;
    const brow = mesh(new THREE.CapsuleGeometry(.0045, .032, 4, 8), dark, head, s * .034, .045, .0885); brow.rotation.z = Math.PI / 2 + s * .3; brow.scale.z = .6;
    return { o, ball, up };
  });
  // Ağız: yüz yüzeyine oturan, gülümsedikçe açılan şerit
  const mc = document.createElement('canvas'); mc.width = 256; mc.height = 64; const mg = mc.getContext('2d');
  mg.fillStyle = '#120505'; mg.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 15; i++) { const w = 256 / 15; mg.fillStyle = ['#b9ab84', '#a99a72', '#c5b993'][i % 3]; mg.beginPath(); mg.roundRect(i * w + 1, 7, w - 2, 24, 4); mg.fill(); mg.fillStyle = '#93845f'; mg.beginPath(); mg.roundRect(i * w + 1, 34, w - 2, 20, 4); mg.fill(); }
  mg.fillStyle = '#4a201b'; mg.fillRect(0, 0, 256, 7); mg.fillRect(0, 57, 256, 7);
  const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace;
  const U = 28, mouthG = new THREE.PlaneGeometry(1, 1, U, 4); const mouth = mesh(mouthG, std(0xffffff, .35, { map: mt, side: 2 }), head); mouth.castShadow = false; mouth.frustumCulled = false;
  { const uv = mouthG.attributes.uv, V5 = [0, .508, .508, .508, 1]; mt.generateMipmaps = false; mt.minFilter = THREE.LinearFilter; for (let r = 0, i = 0; r <= 4; r++) for (let c = 0; c <= U; c++, i++) uv.setY(i, 1 - V5[r]); }
  function setMouth(smile, open) { // ağız çok açılınca dişler uzamaz, arası karanlık kalır
    const p = mouthG.attributes.position; let i = 0;
    for (let r = 0; r <= 4; r++) for (let c = 0; c <= U; c++, i++) {
      const u = c / U * 2 - 1, w = .27 + .27 * smile, rim = Math.sqrt(Math.max(0, 1 - u ** 4)), gap = (.018 + .075 * open + .06 * smile) * rim, th = .125 * rim, yr = [gap, Math.max(gap * .016, gap - th), Math.min(gap * -.016, 0), Math.min(gap * -.046, th * .85 - gap), -gap][r];
      const x = u * w, y = -.5 + (.04 + .22 * smile) * u * u * (open > 1.2 ? .5 : 1) + yr;
      v.set(x, y, Math.sqrt(Math.max(.05, 1 - x * x - y * y))); const q = face(v); p.setXYZ(i, q.x, q.y, q.z + .0025);
    }
    p.needsUpdate = true; mouthG.computeVertexNormals();
  }
  // Islak saç
  for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 1.7, l = .05 + (i * 37 % 10) * .0042; const s = mesh(new THREE.ConeGeometry(.0085, l, 6), dark, head, Math.sin(a) * .078, .103 - l / 2 + .012, Math.cos(a) * .078 + .012); s.rotation.set(Math.PI - .16, 0, Math.sin(i * 5) * .18); }
  // Kapüşon
  const hdG = new THREE.BufferGeometry(), HU = 72, HV = 34, hv = [], hi = [], hu = [];
  for (let j = 0; j <= HV; j++) for (let i = 0; i <= HU; i++) { // j: ön kenardan enseye, i: çevre
    const a = i / HU * Math.PI * 2, k = j / HV, th = .62 + k * 2.42, c = Math.cos(a), s = Math.sin(a), up = Math.max(0, s), dn = Math.max(0, -s);
    const fold = 1 + .035 * Math.sin(a * 7 + k * 9) * (1 - k) + .02 * Math.sin(a * 13 - k * 5), rr = Math.sin(th);
    let x = c * rr * .128 * fold * (1 - .16 * up), y = s * rr * (.158 + .03 * up) * fold, z = Math.cos(th) * .135;
    y += up * .028 * (1 - k); z += up * .035 * (1 - k) ** 2 - dn * .045 * (1 - k); if (j < 2) { x *= .97; y *= .98; }
    y -= dn * .03; hv.push(x, y + .012, z - .005); hu.push(i / HU, k);
    if (j < HV && i < HU) { const q = j * (HU + 1) + i; hi.push(q, q + 1, q + HU + 1, q + 1, q + HU + 2, q + HU + 1); }
  }
  hdG.setAttribute('position', new THREE.Float32BufferAttribute(hv, 3)); hdG.setAttribute('uv', new THREE.Float32BufferAttribute(hu, 2)); hdG.setIndex(hi); hdG.computeVertexNormals(); mesh(hdG, coat, head);
  // Omuza dökülen yaka: kapüşonu gövdeye bağlar
  const cwG = new THREE.LatheGeometry([[.088, 1.65], [.112, 1.615], [.15, 1.575], [.215, 1.52], [.285, 1.445], [.315, 1.37], [.318, 1.33]].map(p => new THREE.Vector2(...p)), 72), cp = cwG.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), z = cp.getZ(i), y = cp.getY(i), a = Math.atan2(z, x), w = Math.min(1, (1.65 - y) * 4), f = 1 + .05 * w * Math.sin(a * 8) + .03 * w * Math.sin(a * 15 + 1); cp.setXYZ(i, x * f, y - .03 * Math.max(0, Math.sin(a)) + .012 * Math.sin(a * 5), z * f * (.72 + .2 * (1 - w)) + .01); }
  cwG.computeVertexNormals(); mesh(cwG, coat, g);

  // Yüze vuran zayıf ışık ve el feneri
  const key = new THREE.PointLight(0xffb878, 0, 2, 1.5); const kA = new THREE.Object3D(), tA = new THREE.Object3D(), gA = new THREE.Object3D(); kA.position.set(.12, 2, .55); g.add(kA, tA, gA); // ışıklar sahnede hep durur, bedeni izler: sayıları değişirse bütün gölgelendiriciler yeniden derlenir
  const torch = new THREE.SpotLight(0xe9f0ff, 0, 11, .4, .55, 1.3); torch.castShadow = true; torch.shadow.mapSize.set(512, 512); torch.shadow.camera.near = .25; torch.shadow.bias = -.003; torch.shadow.autoUpdate = false;
  gA.position.set(.05, .7, 3); const rig = new THREE.Group(); rig.add(key, torch, torch.target); scene.add(rig);
  const follow = () => { g.updateMatrixWorld(); M.isik ? key.position.copy(M.isik) : kA.getWorldPosition(key.position); tA.getWorldPosition(torch.position); gA.getWorldPosition(torch.target.position); };
  // Fener sol avucunda durur; başparmak tarafından öne çıkar
  const sol = arms[1].userData.h, tb = new THREE.Group(); tb.position.set(.03, -.092, .034); tb.rotation.z = -2.07; sol.add(tb); { const c = mesh(new THREE.CylinderGeometry(.0165, .0165, .16, 14), dark, tb), u = mesh(new THREE.CylinderGeometry(.027, .0175, .05, 18), dark, tb, 0, .095, 0), y = mesh(new THREE.CylinderGeometry(.0285, .0285, .012, 18), std(0x6f7276, .35, { metalness: .8 }), tb, 0, .122, 0); c.castShadow = u.castShadow = y.castShadow = false; }
  const lens = mesh(new THREE.CircleGeometry(.0245, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }), tb, 0, .1285, 0); lens.rotation.x = -Math.PI / 2; lens.castShadow = false; tb.add(tA); tA.position.set(0, .14, 0);
  const pc = document.createElement('canvas'); pc.width = pc.height = 128; { const q = pc.getContext('2d'), r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.16, 'rgba(255,255,255,.42)'); r.addColorStop(.45, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); }
  const par = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(pc), color: 0xe3ecff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), pw = new THREE.Vector3(), pd = new THREE.Vector3(); par.position.y = .15; par.scale.setScalar(.42); tb.add(par);
  par.onBeforeRender = (r, s, c) => { par.getWorldPosition(pw); pd.set(0, 1, 0).transformDirection(tb.matrixWorld); pw.subVectors(c.getWorldPosition(new THREE.Vector3()), pw).normalize(); par.material.opacity = .85 * Math.pow(Math.max(0, pw.dot(pd)), 5); };
  const yum = [...sol.children].filter(x => x.userData.k), bas = sol.userData.hidden[1];

  // Sol kol dünyadaki bir noktaya uzanır (kapı kenarı): iki kemikli çözüm, dirsek dışa ve aşağı bakar
  const ik = new THREE.Vector3(), el = new THREE.Vector3(), pole = new THREE.Vector3(), dn = new THREE.Vector3(0, -1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  function reachArm(k, a = arms[0], to = null) {
    const e = a.userData.e, l1 = -e.position.y, l2 = .3; to ? ik.copy(to) : g.worldToLocal(ik.copy(M.reach)); ik.sub(a.position); const d = ik.length(), s = Math.max(1, d / (l1 + l2 - .02)), A = l1 * s, B = l2 * s; ik.normalize();
    const x = (A * A - B * B + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A * A - x * x)); pole.set(0, -1, -.15).addScaledVector(ik, -pole.dot(ik)).normalize(); el.copy(ik).multiplyScalar(x).addScaledVector(pole, h);
    qa.setFromUnitVectors(dn, pole.copy(el).normalize()); a.quaternion.slerp(qa, k); a.scale.y = 1 + (s - 1) * k; pole.copy(ik).multiplyScalar(d).sub(el).normalize().applyQuaternion(qb.copy(qa).invert()); qb.setFromUnitVectors(dn, pole); e.quaternion.slerp(qb, k);
  }
  const showP = new THREE.Vector3();
  const M = {
    g, rig, head, torch, key, up: 0, smile: .15, smileT: .15, talk: 0, look: null, headDown: 0, tilt: 0, tiltT: 0, light: 0, torchOn: false, walk: 0, lean: 0, dy: 0, low: false, reach: null, grab: 0, scream: 0, wide: 0, run: 0, under: 0, raise: 0, arms, stare: 1, buildHand, coat, eyes, agiz: [mouth], isik: null, sonra: null,
    show(x, z, ry = 0) { g.visible = true; g.rotation.z = 0; M.reach = null; M.grab = 0; g.position.set(x, 0, z); g.rotation.y = ry; },
    hide() { g.visible = false; M.raise = 0; M.run = 0; M.scream = 0; M.wide = 0; M.under = 0; torch.intensity = 0; key.intensity = 0; M.torchOn = false; M.light = 0; },
    update(dt, t) {
      if (!g.visible) { torch.intensity = key.intensity = 0; return; }
      M.smile += (M.smileT - M.smile) * Math.min(1, dt * 1.3); M.tilt += (M.tiltT - M.tilt) * Math.min(1, dt * 1.5);
      const op = M.talk > 0 ? Math.abs(Math.sin(t * 11) * Math.sin(t * 6.3)) : 0; M.talk -= dt; M.wide += ((M.scream || 0) - M.wide) * Math.min(1, dt * 30); setMouth(M.smile * (1 - .55 * M.wide), op + 2.7 * M.wide); const wf = M.run ? 8.8 : 4.2, wa = M.run ? .85 : .42;
      const bl = (t % 5.3) < .13 && M.stare < 1 ? 1 : 0; eyes.forEach(e => e.up.rotation.x = -.72 + bl * 1.3 + (1 - M.stare) * .25);
      key.intensity = M.light; torch.intensity = M.torchOn ? 26 : 0; tb.visible = M.torchOn; if (M.torchOn) torch.shadow.needsUpdate = true;
      const br = Math.sin(t * 1.4) * .006; g.position.y = M.walk ? Math.abs(Math.sin(t * wf)) * (M.run ? .06 : .03) : 0;
      legs[0].rotation.x = M.walk ? Math.sin(t * wf) * wa : 0; legs[1].rotation.x = M.walk ? -Math.sin(t * wf) * wa : 0;
      arms[0].rotation.x = M.walk ? -Math.sin(t * 4.2) * .3 : br; arms[1].rotation.x = M.torchOn ? -.26 : (M.walk ? Math.sin(t * 4.2) * .3 : br); arms[1].userData.e.rotation.x = M.torchOn ? -.74 : -.1; sol.rotation.set(M.torchOn ? .5 : 0, M.torchOn ? -Math.PI / 2 : 0, 0); for (const f of yum) { f.rotation.x = M.torchOn ? -1.25 : -.22; f.userData.k.rotation.x = M.torchOn ? -1.55 : -.45; } bas.position.set(M.torchOn ? .04 : .05, -.06, M.torchOn ? .04 : .012); bas.rotation.z = M.torchOn ? 1.15 : .6;
      M.up += ((M.raise || 0) - M.up) * Math.min(1, dt * 3.4); arms[1].rotation.set(arms[1].rotation.x, 0, .1); arms[1].scale.y = 1; arms[1].userData.e.rotation.set(arms[1].userData.e.rotation.x, 0, 0); if (M.up > .01) reachArm(M.up, arms[1], showP.set(.125, 1.5 + br * 2, .33)); // elindekini gösterir
      M.grab += ((M.reach ? 1 : 0) - M.grab) * Math.min(1, dt * (M.reach ? 6 : 9)); arms[0].rotation.set(arms[0].rotation.x, 0, -.1); arms[0].scale.y = 1; if (M.reach) M.last = M.reach; if (M.grab > .01 && M.last) { const kk = M.reach, y0 = g.position.y; M.reach = M.last; g.position.y += M.dy; g.updateMatrixWorld(); reachArm(M.grab); M.reach = kk; g.position.y = y0; }
      g.position.y += M.dy; gA.position.set(.05, M.low ? -.2 : .7, M.low ? 1.5 : 3); torch.angle = M.low ? .62 : .4; kA.position.y = M.low ? .55 : 2; kA.position.z = M.low ? .75 : .55; kA.position.x = M.under ? .03 : .12; if (M.under) kA.position.set(.03, 1.51, .4);
      if (M.run && M.walk) for (const [i, a] of arms.entries()) { a.rotation.x = -1.25 + Math.sin(t * wf + i * Math.PI) * .3; a.userData.e.rotation.x = -.35; } g.rotation.x = M.lean + (M.run && M.walk ? .16 : 0); follow(); head.position.y = 1.835 + br;
      let yaw = 0, pit = M.headDown;
      if (M.look) { v.copy(M.look); g.worldToLocal(v); v.sub(head.position); const yy = Math.atan2(v.x, v.z), pp = -Math.atan2(v.y, Math.hypot(v.x, v.z)); yaw = THREE.MathUtils.clamp(yy, -.9, .9) * (1 - M.headDown); pit = pp * .7 * (1 - M.headDown) + M.headDown * .75; const ey = THREE.MathUtils.clamp(yy - head.rotation.y, -.5, .5), ep = THREE.MathUtils.clamp(pp - head.rotation.x, -.35, .35); eyes.forEach(e => { e.ball.rotation.set(ep, ey, 0); }); }
      const k = Math.min(1, dt * 5); head.rotation.y += (yaw - head.rotation.y) * k; head.rotation.x += (pit - head.rotation.x) * k; head.rotation.z = M.tilt; M.sonra?.();
    },
  };
  setMouth(.15, 0); M.hide(); return M;
}
