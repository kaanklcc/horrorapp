// Uyuyan sakinler: gözü kapalı yüz, saç ya da yemeni, gecelik ve nefesle kalkan yorgan.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { face } from './man.js';

const skinM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: 2 }), v = new THREE.Vector3(), g2 = (x, y, a, b, s, t) => Math.exp(-(((x - a) / s) ** 2 + ((y - b) / t) ** 2));
// Tek renge boyanmış, birleştirilmeye hazır parça
function part(g, c, f) { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c), o = [0, 0, 0]; for (let i = 0; i < n; i++) { o[0] = k.r; o[1] = k.g; o[2] = k.b; f?.(i, q, o); a.set(o, i * 3); } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); return q; }
const move = (g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));

export function buildSleeper(kind, i, stache, awake) {
  const tone = [.5, .45, .53, .47][i % 4], P = [];
  const hg = new THREE.SphereGeometry(1, 44, 34), hp = hg.attributes.position, dirs = [];
  for (let j = 0; j < hp.count; j++) { v.fromBufferAttribute(hp, j); dirs.push(v.clone()); const q = face(v); hp.setXYZ(j, q.x, q.y, q.z); } hg.computeVertexNormals(); const idx = hg.index.array;
  P.push(part(hg, 0xffffff, (n, _, o) => { const { x, y, z } = dirs[idx[n]], f = z > 0 ? 1 : 0, soc = (g2(x, y, .37, .13, .24, .16) + g2(x, y, -.37, .13, .24, .16)) * f, wr = .87 + .13 * Math.sin(y * 60 + x * 6) * f, d = tone * (1 - .5 * soc) * (1 - .35 * (g2(x, y, .55, -.42, .2, .24) + g2(x, y, -.55, -.42, .2, .24)) * f) * wr; o[0] = d; o[1] = d * .78; o[2] = d * .63; }));
  for (const s of [-1, 1]) { P.push(part(move(new THREE.SphereGeometry(.0195, 14, 10), s * .0315, .019, .0725), awake ? 0xd8cfb8 : 0x6a4c3c)); awake ? P.push(part(move(new THREE.SphereGeometry(.009, 10, 8), s * .0315, .02, .0865), 0x0b0906)) : P.push(part(move(new THREE.CapsuleGeometry(.0012, .024, 3, 6), s * .0315, .0125, .0915, 0, 0, Math.PI / 2), 0x20140e)); P.push(part(move(new THREE.CapsuleGeometry(.0038, .028, 3, 6), s * .034, .047, .088, 0, 0, Math.PI / 2 + s * .18), kind === 'm' ? 0xb9b5a8 : 0x77706a)); }
  P.push(part(move(new THREE.CapsuleGeometry(.0028, .036, 3, 6), 0, -.069, .0905, 0, 0, Math.PI / 2), 0x3a1c16));
  if (stache) P.push(part(move(new THREE.CapsuleGeometry(.0085, .048, 4, 8), 0, -.056, .0955, 0, 0, Math.PI / 2, 1, 1, .7), 0xc9c5b8));
  if (kind === 'f') P.push(...scarf(i === 4 ? 0x6d3436 : [0x8d8268, 0x55646f, 0x74423d, 0x5f6a4c][i % 4], i));
  else P.push(part(move(new THREE.SphereGeometry(1, 30, 14, 0, 7, 0, 1.35), 0, .008, -.012, -.62, 0, 0, .09, .143, .106), i % 2 ? 0xa9a69a : 0x77746c));
  P.push(part(move(new THREE.CylinderGeometry(.042, .055, .16, 14), 0, -.16, -.01), 0x7d5f4c)); P.push(part(move(new THREE.CapsuleGeometry(.105, .24, 5, 14), 0, -.36, -.055, 0, 0, Math.PI / 2, 1, 1, .72), kind === 'm' ? 0x74808c : 0x6f7f86, (n, q, o) => { if (kind === 'm' && Math.sin(q.attributes.position.getX(n) * 160) > .4) { o[0] *= .55; o[1] *= .55; o[2] *= .6; } }));
  const m = new THREE.Mesh(mergeGeometries(P), skinM); m.castShadow = m.receiveShadow = true;
  // Yatar durum: baş -z'ye, yüz yukarı; biraz yana dönük
  m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2 + .1, 0, 0); m.position.set(0, .75, .3); m.rotateY([.5, -.35, .15, -.6, .3, -.2][i % 6]); return m;
}

// Yazma: yüzü çevreleyen kıvrımlı bez, çene altında düğüm, omza dökülen uç
function bez(i) {
  const HU = 44, HV = 18, p = [], idx = [], sh = []; for (let j = 0; j <= HV; j++) for (let n = 0; n <= HU; n++) {
    const a = n / HU * Math.PI * 2, k = j / HV, co = Math.cos(a), s = Math.sin(a), up = Math.max(0, s), dn = Math.max(0, -s), t0 = 1.03 - .37 * up ** 1.3 + .31 * dn, th = t0 + (Math.PI - .02 - t0) * k, q = Math.sin(th), w = (1 - k) * Math.min(1, k * 5 + .25), f = Math.sin(a * 7 + k * 7 + i) * .55 + Math.sin(a * 13 - k * 4 + i * 2) * .45, fo = 1 + .045 * f * w;
    p.push(co * q * .104 * fo * (1 - .22 * dn * dn * (1 - k)), s * q * (s > 0 ? .153 : .162) * fo, Math.cos(th) * .124 - .012 + .036 * dn * dn * (1 - k) + (j ? 0 : -.004)); sh.push(j < 2 ? .62 : .78 + .3 * f * w); if (j < HV && n < HU) { const o = j * (HU + 1) + n; idx.push(o, o + HU + 1, o + 1, o + 1, o + HU + 1, o + HU + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); const D = (g, y0) => { const q = g.attributes.position, m = []; for (let n = 0; n < q.count; n++) { const x = q.getX(n), y = q.getY(n), z = q.getZ(n), a = Math.atan2(z, x), w = Math.min(1, (y0 - y) * 9), f = Math.sin(a * 9 + i) * .6 + Math.sin(a * 16 + 1) * .4; q.setXYZ(n, x * (1 + .06 * w * f), y - .03 * w * Math.max(0, Math.sin(a)), z * (1 + .06 * w * f) * .78 + .004); m.push(.8 + .28 * f * w); } g.computeVertexNormals(); return m; };
  const L = new THREE.LatheGeometry([[.186, -.292], [.158, -.252], [.115, -.215], [.082, -.17], [.062, -.125]].map(q => new THREE.Vector2(...q)), 44), ls = D(L, -.125); return { g, sh, L, ls };
}
function scarf(c, i) {
  const { g, sh, L, ls } = bez(i), P = (g, m) => { const ix = g.index.array; return part(g, c, (n, _, o) => { const k = m[ix[n]]; o[0] *= k; o[1] *= k; o[2] *= k; }); };
  return [P(g, sh), P(L, ls), part(move(new THREE.SphereGeometry(.02, 12, 10), 0, -.163, .068, 0, 0, 0, 1.15, .85, .8), c), ...[-1, 1].map(s => part(move(new THREE.ConeGeometry(.021, .1, 10, 1, true), s * .024, -.212, .078, .22, 0, s * .36, 1, 1, .42), c)), part(move(new THREE.SphereGeometry(1, 26, 12, 0, 7, 0, 1.25), 0, .008, -.004, -.6, 0, 0, .0888, .1415, .1062), 0x7d786e)];
}

// Nefise Hanım'ın çiçekli yazması: düz bezin üstüne geçer, ensede üçgen ucu sarkar
let yzM = null;
export function yazma(i = 4) {
  if (!yzM) {
    const c = document.createElement('canvas'), n = 256; c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#6b2b30'; g.fillRect(0, 0, n, n); for (let k = 0; k < n; k += 3) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.1)' : 'rgba(255,220,200,.05)'; g.fillRect(k, 0, 1.4, n); g.fillRect(0, k, n, 1.4); }
    const dal = (x, y, r, a, k) => { for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.strokeStyle = g.fillStyle = '#5d6a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 1.4, r * 1.6, r * .6, r * 2.9); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(r * 1.05 + s * r * .55, r * 1.7, r * .55, r * .22, s * .7, 0, 7); g.fill(); } g.fillStyle = k ? '#dfcfa8' : '#c4766a'; for (let q = 0; q < 5; q++) { const b = q * 1.2566; g.beginPath(); g.ellipse(Math.cos(b) * r * .62, Math.sin(b) * r * .62, r * .58, r * .42, b, 0, 7); g.fill(); } g.fillStyle = '#c08a35'; g.beginPath(); g.arc(0, 0, r * .3, 0, 7); g.fill(); g.restore(); } };
    [[40, 44, 17, .2, 1], [138, 30, 12, 2.2, 0], [208, 78, 17, 4, 1], [84, 120, 12, 5.2, 0], [30, 188, 15, 1.4, 1], [150, 150, 18, 3.1, 1], [222, 196, 12, .8, 0], [104, 224, 15, 4.6, 1]].forEach(q => dal(...q)); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; yzM = new THREE.MeshStandardMaterial({ map: t, roughness: .92, side: 2 });
  }
  const { g, L } = bez(i), out = new THREE.Group(), ad = q => { q.computeVertexNormals(); const m = new THREE.Mesh(q, yzM); m.castShadow = m.receiveShadow = true; out.add(m); };
  { const p = g.attributes.position, uv = []; for (let n = 0; n < p.count; n++) { const x = p.getX(n), y = p.getY(n), z = p.getZ(n), w = Math.min(1, Math.max(0, (.015 - z) * 14)) * Math.min(1, Math.max(0, (.07 - y) * 9)), f = 1.016 + w * (.05 * Math.sin(x * 78 + y * 22) + .03 * Math.sin(x * 131 - y * 30)); p.setXYZ(n, x * f, y * (1.012 + .02 * w), z * f); uv.push((x + z * .35) * 4.4, y * 4.4); } g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ad(g); }
  { const p = L.attributes.position, u = L.attributes.uv; for (let n = 0; n < p.count; n++) { p.setXYZ(n, p.getX(n) * 1.02, p.getY(n) + .001, p.getZ(n) * 1.02); u.setXY(n, u.getX(n) * 3, u.getY(n) * .8); } ad(L); }
  { const q = new THREE.PlaneGeometry(.17, .27, 14, 12), p = q.attributes.position, u = q.attributes.uv; for (let n = 0; n < p.count; n++) { const k = Math.max(0, .5 - p.getY(n) / .27), x = p.getX(n) * (1 - .93 * k ** 1.3); p.setXYZ(n, -x, -.05 - .27 * k - .012 * Math.cos(x * 24), -.118 - .062 * k + (.004 + .008 * k) * Math.sin(x * 62 + k * 3) + x * x * 5.5 * (1 - k * .6)); u.setXY(n, x * 4.4, -k * 1.2); } ad(q); }
  return out;
}

// Yorgan: ayak ucu z=0, baş -z yönünde. full: başı da örter
export function buildBlanket(i, full) {
  const U = 34, L = full ? 1.98 : 1.6, Vn = full ? 52 : 40, pos = [], uv = [], idx = [], s = i * 2.7, off = [.03, -.04, .02, -.02][i % 4];
  for (let r = 0; r <= Vn; r++) for (let c = 0; c <= U; c++) {
    const d = -L * r / Vn, x = (c / U - .5) * 1.16, y0 = -d; let h = 0, w = .25;
    const G = (a, b, q) => q * Math.exp(-(((y0 - a) / b) ** 2)); h = .2 * Math.exp(-(((y0 - .06) / .1) ** 2)) + G(.45, .3, .12) + G(.95, .28, .2) + G(1.38, .3, .23); if (full) { h += G(1.72, .15, .2); w = y0 > 1.55 ? .17 : .25; }
    const o = x - off, bump = h * Math.exp(-((Math.abs(o) / w) ** 2.4)), leg = y0 < .75 ? .04 * Math.exp(-((o / .035) ** 2)) * Math.min(1, y0 * 4) : 0, fold = .012 * Math.sin(o * 21 + y0 * 9 + s) + .009 * Math.sin(y0 * 26 + o * 11 + s * 2) + .006 * Math.sin(o * 47 - y0 * 31);
    const a = Math.abs(x), drop = a > .43 ? (a - .43) * 2.1 : 0, X = Math.sign(x) * Math.min(a, .455 + .015 * Math.sin(y0 * 17 + s)); pos.push(X, .575 + bump - leg + fold - drop, d - (r === Vn ? 0 : 0)); uv.push(x * 1.4, y0 * 1.4);
    if (r < Vn && c < U) { const q = r * (U + 1) + c; idx.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
