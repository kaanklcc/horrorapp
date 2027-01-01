// Ev, sokak ve ışıklar. Ölçü birimi metre. Dış kapı z=0'da, sokak z<0 tarafında.
import './bulanik.js';
import * as THREE from 'three';
import { t as tr, dil, cizgiler } from './dil.js';
import { ugur } from './ugur.js';
import { buildLower } from './altkat.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const H = 2.7;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function tex(size, draw, perMeter = 1, color = true) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); draw(g, size); g.filter = 'none';
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(perMeter, perMeter); t.anisotropy = 4;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function speckle(g, s, n, a) {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,240,210' : '0,0,0'},${rnd() * a})`; g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 2, 1 + rnd() * 2); }
}
const T = {
  floor: () => tex(512, (g, s) => {
    for (let y = 0; y < 8; y++) for (let x = -1; x < 3; x++) {
      const l = 21 + rnd() * 9; g.fillStyle = `hsl(${22 + rnd() * 6} 42% ${l}%)`;
      const ox = (y % 2) * s / 4 + x * s / 2; g.fillRect(ox, y * s / 8, s / 2 - 2, s / 8 - 2);
      g.strokeStyle = 'rgba(0,0,0,.16)';
      for (let k = 0; k < 6; k++) { const yy = y * s / 8 + rnd() * s / 8; g.beginPath(); g.moveTo(ox, yy); g.bezierCurveTo(ox + 80, yy + rnd() * 8 - 4, ox + 160, yy + rnd() * 8 - 4, ox + s / 2, yy); g.stroke(); }
    }
  }, .7),
  paper: (h, sat, l) => tex(256, (g, s) => {
    g.fillStyle = `hsl(${h} ${sat}% ${l}%)`; g.fillRect(0, 0, s, s);
    g.fillStyle = `hsl(${h} ${sat}% ${l - 4}%)`; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 26, s);
    g.strokeStyle = `hsl(${h + 10} ${sat + 8}% ${l + 7}%)`; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64 + 45, y = j * 64 + (i % 2) * 32 + 16; g.beginPath(); g.ellipse(x, y, 5, 11, 0, 0, 7); g.moveTo(x - 9, y + 14); g.quadraticCurveTo(x, y + 4, x + 9, y + 14); g.stroke(); }
    speckle(g, s, 900, .05);
  }, 1.1),
  tile: (c1, c2) => tex(256, (g, s) => {
    g.fillStyle = '#3b3d39'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? c1 : c2; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); }
    speckle(g, s, 500, .07);
  }, 1.1),
  wood: (h, l) => tex(256, (g, s) => {
    g.fillStyle = `hsl(${h} 45% ${l}%)`; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) { g.strokeStyle = `hsla(${h} 50% ${l + (rnd() - .6) * 10}% / .55)`; g.lineWidth = 1 + rnd() * 2; const x = rnd() * s; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 14 - 7, s / 3, x + rnd() * 14 - 7, s / 1.5, x, s); g.stroke(); }
  }),
  kilim: () => tex(512, (g, s) => {
    g.fillStyle = '#5b1713'; g.fillRect(0, 0, s, s);
    const cols = ['#c98a2b', '#1d2f45', '#d9c9a3', '#7f231b', '#24433a'];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
      const x = c * 128 + 64, y = r * 64 + 32;
      [54, 38, 22, 9].forEach((w, k) => { g.fillStyle = cols[(r + c + k) % 5]; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - w * .56); g.lineTo(x + w, y); g.lineTo(x, y + w * .56); g.fill(); });
    }
    g.fillStyle = '#d9c9a3'; for (let i = 0; i < 32; i++) { g.fillRect(i * 16, 0, 8, 12); g.fillRect(i * 16, s - 12, 8, 12); }
    speckle(g, s, 5000, .13);
  }),
  asphalt: () => tex(256, (g, s) => { g.fillStyle = '#17181b'; g.fillRect(0, 0, s, s); speckle(g, s, 5000, .1); }, .4),
  glow: () => tex(128, (g, s) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); }),
};

export function buildWorld() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070a10);
  scene.fog = new THREE.FogExp2(0x0a0d13, .05);

  const lam = (color, map) => new THREE.MeshLambertMaterial({ color, map: map || null });
  const std = (color, rough = .6, map, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, map: map || null });
  const M = {
    floor: std(0xffffff, .55, T.floor()),
    hall: lam(0xffffff, T.paper(34, 22, 40)), salon: lam(0xffffff, T.paper(140, 14, 32)), bed: lam(0xffffff, T.paper(8, 20, 34)),
    kit: lam(0xffffff, T.tile('#a7a288', '#979377')), bath: lam(0xffffff, T.tile('#7f9b99', '#89a6a3')),
    tileF: std(0xffffff, .4, T.tile('#2c2f31', '#8d8a7e')),
    ceil: lam(0x8d877b), out: lam(0x3a332c), trim: lam(0x2f2118),
    wood: std(0xffffff, .5, T.wood(20, 20)), dark: std(0xffffff, .5, T.wood(16, 13)), door: std(0xffffff, .42, T.wood(18, 17)),
    white: std(0xd8d2c4, .4), metal: std(0x9a9a98, .3, null, .8), black: std(0x0d0d0f, .4),
    cloth: lam(0x5d2323), sofa: lam(0x31464a), sheet: lam(0x8d8a86), curtain: new THREE.MeshLambertMaterial({ color: 0x74423a, side: 2 }),
    kilim: lam(0xffffff, T.kilim()), brass: std(0xb08a3e, .3, null, .8),
  };

  // Köşeler, tavan dibi ve süpürgelik kararır; duvarda nem lekesi olur
  for (const m of [M.hall, M.salon, M.bed, M.kit, M.bath, M.floor, M.tileF, M.ceil]) m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; float hs(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 q = vec2(vW.x + vW.z, vW.y); float st = ns(q*1.3)*.6 + ns(q*3.7)*.3 + ns(q*11.)*.1; float wall = smoothstep(.02, .1, vW.y);
  float ao = mix(1., mix(.42, 1., smoothstep(0., .55, vW.y)) * mix(.4, 1., smoothstep(2.7, 1.95, vW.y)), wall);
  diffuseColor.rgb *= ao * mix(1., .52, smoothstep(.55, .8, st)) * mix(vec3(1.), vec3(1.02, .95, .82), st);
  float run = smoothstep(.58, .86, ns(vec2(q.x*8., q.y*.6))) * smoothstep(1., 2.5, vW.y) * wall, cr = (1. - smoothstep(0., .02, abs(ns(q*2.3 + 7.) - .5))) * smoothstep(.5, .72, ns(q*.8 + 3.)) * wall;
  diffuseColor.rgb *= (1. - .42*run) * (1. - .6*cr); }`);
  };
  const solids = [], solid = (...b) => solids.push(b); // [x0,x1,z0,z1] yürürken çarpılan yerler
  const root = new THREE.Group(); scene.add(root);
  // Dokusu dünya ölçüsünde akan kutu
  function box(w, h, d, x, y, z, mat, parent = root, r = 0) {
    const g = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
    if (!r) {
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const X = p.getX(i) + x, Y = p.getY(i) + y, Z = p.getZ(i) + z;
        if (Math.abs(n.getY(i)) > .5) u.setXY(i, X, Z); else if (Math.abs(n.getX(i)) > .5) u.setXY(i, Z, Y); else u.setXY(i, X, Y);
      }
    }
    const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  }
  function cyl(r1, r2, h, x, y, z, mat, parent = root, seg = 18) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  }
  // Duvar: a→b boyunca, delikler {a,b,y0,y1}. neg/pos: düşük ve yüksek koordinat tarafının kaplaması
  function wall(axis, at, from, to, neg, pos, holes = []) {
    const t = .12, mats = axis === 'x' ? [M.trim, M.trim, M.trim, M.trim, pos, neg] : [pos, neg, M.trim, M.trim, M.trim, M.trim];
    const put = (a, b, y0, y1) => { if (b - a < .01 || y1 - y0 < .01) return; const c = (a + b) / 2, y = (y0 + y1) / 2; axis === 'x' ? box(b - a, y1 - y0, t, c, y, at, mats) : box(t, y1 - y0, b - a, at, y, c, mats); };
    let cur = from, sc = from; const sol = (a, b) => b - a > .01 && (axis === 'x' ? solid(a, b, at - .07, at + .07) : solid(at - .07, at + .07, a, b));
    for (const h of holes) if (!h.y0) { sol(sc, h.a); sc = h.b; } sol(sc, to);
    for (const h of holes) {
      put(cur, h.a, 0, H); put(h.a, h.b, 0, h.y0); put(h.a, h.b, h.y1, H); cur = h.b;
      const f = .07, d = .17; // pervaz
      for (const e of [h.a, h.b]) axis === 'x' ? box(f, h.y1 - h.y0, d, e, (h.y0 + h.y1) / 2, at, M.trim) : box(d, h.y1 - h.y0, f, at, (h.y0 + h.y1) / 2, e, M.trim);
      axis === 'x' ? box(h.b - h.a + f, f, d, (h.a + h.b) / 2, h.y1, at, M.trim) : box(d, f, h.b - h.a + f, at, h.y1, (h.a + h.b) / 2, M.trim);
    }
    put(cur, to, 0, H);
  }
  const D = (a, b) => ({ a, b, y0: 0, y1: 2.1 });
  // Cephe
  wall('x', 0, -5, -1, M.out, M.kit, [{ a: -3.6, b: -2.4, y0: 1.05, y1: 2.05 }]);
  wall('x', 0, -1, 1, M.out, M.hall, [D(-.5, .5)]);
  wall('x', 0, 1, 6, M.out, M.salon, [{ a: 2.6, b: 4.6, y0: .8, y1: 2.15 }]);
  // İç duvarlar
  wall('z', -1, 0, 4, M.kit, M.hall, [D(1.7, 2.9)]);
  wall('z', -1, 4, 8, M.bed, M.hall, [D(5, 5.9)]);
  wall('z', 1, 0, 5, M.hall, M.salon, [D(2, 3.3)]);
  wall('z', 1, 5, 8, M.hall, M.bath, [D(5.5, 6.4)]);
  wall('x', 4, -5, -1, M.kit, M.bed); wall('x', 5, 1, 6, M.salon, M.bath);
  wall('x', 8, -5, -1, M.bed, M.out); wall('x', 8, -1, 1, M.hall, M.out); wall('x', 8, 1, 4, M.bath, M.out);
  wall('z', -5, 0, 4, M.out, M.kit); wall('z', -5, 4, 8, M.out, M.bed); wall('z', 6, 0, 5, M.salon, M.out); wall('z', 4, 5, 8, M.bath, M.out);
  // Zemin ve tavan
  box(7, .1, 8, 2.5, -.05, 4, M.floor); box(4, .1, 4, -3, -.05, 6, M.floor);
  box(4, .1, 4, -3, -.05, 2, M.tileF); box(3, .012, 3, 2.5, .004, 6.5, M.tileF);
  box(11, .1, 8, .5, H + .05, 4, M.ceil);
  // Süpürgelik
  for (const [w, d, x, z] of [[.02, 5, -.93, 2.4], [.02, 1.9, .93, 1], [4.9, .02, 3.5, .07], [4.9, .02, 3.5, 4.93]]) box(w, .1, d, x, .05, z, M.trim);

  // ---- Dış kapı
  const door = new THREE.Group(); door.position.set(-.5, 0, 0); scene.add(door);
  box(.98, 2.08, .06, .5, 1.04, 0, M.door, door);
  for (const y of [.55, 1.5]) for (const z of [.035, -.035]) { box(.66, .72, .015, .5, y, z, M.dark, door); box(.54, .6, .02, .5, y, z, M.door, door); }
  cyl(.016, .016, .1, .5, 1.56, 0, M.brass, door).rotation.x = Math.PI / 2;
  box(.05, .2, .02, .9, 1.02, .04, M.brass, door); const knob = new THREE.Group(); knob.position.set(.9, 1.05, .085); door.add(knob); box(.14, .022, .022, -.055, 0, 0, M.brass, knob, .01); cyl(.012, .012, .06, 0, 0, -.03, M.brass, knob).rotation.x = Math.PI / 2; solid(-.5, .5, -.07, .07);
  const bolt = box(.14, .035, .03, .86, 1.3, .05, M.metal, door);
  // Antre
  const plane = (w, d, x, z, m, ry = 0) => { const g = new THREE.PlaneGeometry(w, d); const p = new THREE.Mesh(g, m); p.rotation.set(-Math.PI / 2, 0, ry); p.position.set(x, .012, z); p.receiveShadow = true; root.add(p); return p; };
  plane(.95, 4.4, 0, 3.9, M.kilim); box(.75, .02, .45, 0, .01, .42, lam(0x3a3128));
  box(.3, .75, .9, -.78, .375, 1, M.dark); // ayakkabılık
  for (const [x, z] of [[-.72, .8], [-.72, .98]]) { box(.24, .07, .1, x, .79, z, M.black, root, .03); }
  box(.02, .8, .5, -.93, 1.45, 1, M.brass); const mir = box(.02, .74, .44, -.92, 1.45, 1, std(0x39444a, .08, null, .9));
  box(.03, .06, 1.3, .92, 1.75, 1.15, M.dark); solid(-.95, -.6, .5, 1.5); solid(.72, 1, .55, 1.75);
  for (const [z, c, l] of [[.7, 0x2d3a35, .95], [1, 0x4b3524, .8], [1.28, 0x222a3b, 1.05]]) box(.14, l, .24, .84, 1.72 - l / 2, z, lam(c), root, .06);
  const nz = new THREE.Group(); nz.position.set(0, 2.32, .075); scene.add(nz); if (dil !== 'tr') { const u = ugur(THREE, dil); u.position.z = .006; nz.add(u); } else // nazar boncuğu
  [[.075, 0x123a9c], [.05, 0xe9eef2], [.033, 0x57b0dd], [.017, 0x05070c]].forEach(([r, c], i) => { const k = cyl(r, r, .012, 0, 0, i * .006, std(c, .2), nz, 24); k.rotation.x = Math.PI / 2; });
  // Duvar saati, sigorta kutusu, koridor sonu
  const ck = new THREE.Group(); ck.position.set(-.925, 1.85, 4.45); ck.rotation.y = Math.PI / 2; scene.add(ck);
  const cf = cyl(.15, .15, .03, 0, 0, 0, M.dark, ck, 32); cf.rotation.x = Math.PI / 2; const cd = cyl(.128, .128, .032, 0, 0, .003, lam(0xd9cfb4), ck, 32); cd.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; box(.008, .022, .004, Math.sin(a) * .108, Math.cos(a) * .108, .021, M.black, ck).rotation.z = -a; }
  const hand = (l, w) => { const g = new THREE.Group(); g.position.z = .024; ck.add(g); box(w, l, .003, 0, l / 2 - .01, 0, M.black, g); return g; }; const hh = hand(.065, .011), mh = hand(.1, .007), sh = hand(.105, .003);
  box(.06, .46, .34, .93, 1.55, 7.2, M.white, root, .01); const lever = new THREE.Group(); lever.position.set(.89, 1.55, 7.2); scene.add(lever); box(.02, .3, .24, .005, 0, 0, M.black, lever); const lv = box(.05, .035, .06, -.02, -.05, 0, std(0x9c1f16, .4), lever, .008);
  box(.46, .6, .02, 0, 1.6, 7.93, M.brass); box(.4, .54, .02, 0, 1.6, 7.925, lam(0x2b2a26)); const pf = cyl(.07, .07, .01, 0, 1.68, 7.913, lam(0x8b7a66)); pf.rotation.x = Math.PI / 2; box(.2, .16, .01, 0, 1.5, 7.913, lam(0x3a3330), root, .004); // solgun aile portresi
  // Adamın geride bıraktığı yağmurluk
  const coatG = new THREE.Group(); coatG.position.set(.8, 0, 1.62); coatG.visible = false; scene.add(coatG); const cm = std(0x22352c, .4);
  { const lg = new THREE.LatheGeometry([[.03, 1.76], [.09, 1.7], [.13, 1.58], [.15, 1.3], [.19, .8], [.21, .52]].map(q => new THREE.Vector2(...q)), 30), lp = lg.attributes.position; for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), z = lp.getZ(i), y = lp.getY(i), a = Math.atan2(z, x), f = 1 + .12 * Math.sin(a * 6 + y) * (1.8 - y); lp.setX(i, x * f * .55); lp.setZ(i, z * f); } lg.computeVertexNormals(); cm.side = 2; const m = new THREE.Mesh(lg, cm); m.castShadow = true; coatG.add(m); const hd = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 14), cm); hd.scale.set(.42, .98, .82); hd.position.set(-.035, 1.6, 0); hd.rotation.z = .22; coatG.add(hd); const hole = new THREE.Mesh(new THREE.SphereGeometry(.1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x020302 })); hole.scale.set(.3, .98, .74); hole.position.set(-.066, 1.592, 0); hole.rotation.z = .22; coatG.add(hole); for (const z of [-.17, .17]) { const sl = cyl(.05, .065, .62, -.02, 1.2, z, cm, coatG); sl.rotation.x = z * .5; } const pd = new THREE.Mesh(new THREE.CircleGeometry(.3, 28), new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: .04, transparent: true, opacity: .75 })); pd.rotation.x = -Math.PI / 2; pd.position.set(-.12, .016, 0); coatG.add(pd); }
  // Banyodan dış kapıya giden ıslak ayak izleri
  const prints = new THREE.Group(); prints.visible = false; scene.add(prints); { const pt = tex(128, (g, q) => { g.clearRect(0, 0, q, q); g.filter = 'blur(1.6px)'; g.fillStyle = 'rgba(10,5,4,.95)'; g.beginPath(); g.ellipse(64, 40, 21, 35, 0, 0, 7); g.fill(); g.fillRect(50, 60, 27, 26); g.beginPath(); g.ellipse(64, 104, 17, 19, 0, 0, 7); g.fill(); g.filter = 'none'; g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.75)'; for (let y = 14; y < 120; y += 9) if (y < 70 || y > 92) g.fillRect(44, y, 40, 3); g.fillRect(40, 80, 50, 6); }); pt.repeat.set(1, 1); const pm = new THREE.MeshBasicMaterial({ map: pt, transparent: true, opacity: .8, depthWrite: false }), pts = [[1.25, 6.0], [.8, 5.85], [.35, 5.5], [.1, 5], [0, 4.45], [0, 3.9], [0, 3.35], [0, 2.8], [0, 2.25], [0, 1.7], [0, 1.15], [0, .6]];
    pts.forEach(([x, z], i) => { const n = pts[i + 1] || [x, z - .5], g = new THREE.Group(); g.rotation.y = Math.atan2(-(n[0] - x), -(n[1] - z)); g.position.set(x, .018, z); prints.add(g); const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .32), pm); m.rotation.x = -Math.PI / 2; m.position.x = i % 2 ? .1 : -.1; g.add(m); }); }
  const pocket = new THREE.Mesh(new THREE.PlaneGeometry(.075, .05), new THREE.MeshBasicMaterial({ color: 0x9cc4ea })); pocket.position.set(-.135, .86, .02); pocket.rotation.set(0, -Math.PI / 2, 0); pocket.visible = false; coatG.add(pocket);
  // Kapı altından itilen fiş
  const slip = box(.1, .003, .2, .12, .024, -.15, lam(0xe9e2cc)); slip.visible = false; slip.castShadow = false;
  // Takvim
  box(.3, .42, .01, .93, 1.6, 4.2, lam(0xcfc6b0)).rotation.y = Math.PI / 2;

  // ---- Salon
  plane(2.6, 2, 4.2, 2, M.kilim, Math.PI / 2);
  const table = new THREE.Group(); table.position.set(4.2, 0, 2); scene.add(table);
  box(1.35, .05, .85, 0, .75, 0, M.wood, table); for (const x of [-.6, .6]) for (const z of [-.36, .36]) box(.06, .73, .06, x, .365, z, M.wood, table);
  function chair(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(.42, .04, .42, 0, .45, 0, M.dark, g); for (const a of [-.18, .18]) { box(.04, .45, .04, a, .225, .18, M.dark, g); box(.04, .98, .04, a, .49, -.19, M.dark, g); } for (const y of [.65, .8, .93]) box(.36, .06, .025, 0, y, -.19, M.dark, g); return g; }
  const chair1 = chair(4.2, 2.72, Math.PI), chair2 = chair(4.2, 1.28, 0);
  function plate(z) { const g = new THREE.Group(); g.position.set(0, .78, z); table.add(g); box(.42, .006, .3, 0, 0, 0, M.cloth, g); const p = cyl(.13, .08, .02, 0, .015, 0, M.white, g, 28); cyl(.035, .03, .11, .2, .055, -.1 * Math.sign(z), std(0xa9c4c9, .1), g); box(.015, .006, .18, -.17, .008, 0, M.metal, g); g.visible = false; return g; }
  const plate1 = plate(.24), plate2 = plate(-.24);
  const note = box(.13, .004, .09, 0, .812, -.24, lam(0xf0e6c4), table); note.visible = false; note.rotation.y = .3;
  // Sarkıt lamba
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.05, .24, .2, 28, 1, true), new THREE.MeshLambertMaterial({ color: 0x5f7d5b, side: 2, emissive: 0x2a3a20 })); shade.position.set(4.2, 1.85, 2); scene.add(shade);
  cyl(.006, .006, .75, 4.2, 2.32, 2, M.black);
  // Kanepe, sehpa, televizyon
  box(.85, .4, 1.9, 5.5, .22, 4, M.sofa, root, .06); box(.25, .85, 1.9, 5.82, .45, 4, M.sofa, root, .08); for (const z of [3, 4.95]) box(.85, .6, .2, 5.5, .32, z - .03, M.sofa, root, .06);
  box(.42, .38, .12, 5.6, .58, 4.5, M.cloth, root, .05).rotation.y = 1.2;
  box(.55, .04, .9, 4.3, .42, 4.1, M.wood); for (const x of [4.08, 4.52]) for (const z of [3.72, 4.48]) box(.04, .4, .04, x, .2, z, M.wood);
  const phone = box(.075, .012, .155, 4.3, .449, 4, M.black, root, .005); phone.rotation.y = .4;
  const phoneLit = new THREE.Mesh(new THREE.PlaneGeometry(.066, .14), new THREE.MeshBasicMaterial({ color: 0x8fb4d8 })); phoneLit.rotation.set(-Math.PI / 2, 0, .4); phoneLit.position.set(4.3, .457, 4); scene.add(phoneLit);
  box(.15, .02, .04, 4.35, .45, 4.3, M.black, root, .008);
  box(.42, .5, 1.2, 1.3, .25, 4.2, M.dark); box(.44, .012, .7, 1.3, .505, 4.2, lam(0xd8d2c2));
  box(.3, .56, .78, 1.3, .8, 4.2, M.black, root, .03);
  const tvMat = new THREE.MeshBasicMaterial({ color: 0x0b0e12, map: tex(128, (g, q) => { for (let y = 0; y < q; y++) for (let x = 0; x < q; x += 2) { const l = 70 + Math.random() * 185 | 0; g.fillStyle = `rgb(${l},${l},${l})`; g.fillRect(x, y, 2, 1); } }) }); const tvS = new THREE.Mesh(new THREE.PlaneGeometry(.68, .46), tvMat); tvS.rotation.y = Math.PI / 2; tvS.position.set(1.455, .81, 4.2); scene.add(tvS);
  box(.35, 1.9, 1.1, 5.78, .95, 1, M.dark); for (const y of [.7, 1.1, 1.5]) box(.02, .3, .95, 5.6, y, 1, std(0x2b3a3c, .1));
  for (const [x, y, w, h] of [[2, 1.65, .4, .5], [2.6, 1.72, .3, .36]]) { box(w, h, .02, x, y, 4.93, M.brass); box(w - .06, h - .06, .02, x, y, 4.925, lam(0x4a4436)); }
  // Perdeler
  function curtain(x, w, dir) {
    const g = new THREE.PlaneGeometry(w, 2.2, 40, 1); g.translate(dir * w / 2, 0, 0); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 34) * .035); g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.curtain); m.position.set(x, 1.22, .3); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
  }
  const curL = curtain(2.4, 1.17, 1), curR = curtain(4.8, 1.17, -1); box(2.6, .03, .03, 3.6, 2.34, .3, M.brass);
  const glassM = new THREE.MeshStandardMaterial({ color: 0x223044, transparent: true, opacity: .22, roughness: .05 });
  const pane = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassM); m.position.set(x, y, -.01); scene.add(m); };
  pane(2, 1.35, 3.6, 1.475); box(.05, 1.35, .05, 3.6, 1.475, 0, M.trim); box(2.1, .05, .24, 3.6, .8, .07, M.trim);

  // ---- Mutfak
  box(3.3, .86, .6, -3.3, .43, .37, M.wood); box(3.36, .04, .64, -3.3, .88, .38, lam(0x5f5a50));
  box(.6, .86, 1.6, -4.66, .43, 1.6, M.wood); box(.64, .04, 1.6, -4.64, .88, 1.6, lam(0x5f5a50));
  box(.65, 1.75, .65, -4.6, .88, 3.5, M.white, root, .05); box(.02, .3, .03, -4.26, 1.15, 3.28, M.metal);
  box(1.1, .6, .32, -4.35, 1.85, .25, M.wood); box(1.1, .6, .32, -1.65, 1.85, .25, M.wood);
  box(.5, .02, .5, -4.6, .905, 1.7, M.black); // ocak ve çaydanlık
  cyl(.1, .11, .13, -4.6, .98, 1.7, M.metal); cyl(.065, .08, .11, -4.6, 1.1, 1.7, M.metal); const spout = cyl(.012, .02, .14, -4.48, 1.02, 1.7, M.metal); spout.rotation.z = -1;
  box(.45, .02, .35, -3.9, .905, .38, M.metal); cyl(.012, .012, .25, -3.9, 1.02, .2, M.metal);
  const stack = new THREE.Group(); scene.add(stack); for (let i = 0; i < 5; i++) cyl(.13, .09, .018, -2, .91 + i * .017, .42, M.white, stack, 26);
  // Mutfak penceresi: kanat yana kayar
  const win = new THREE.Group(); win.position.set(-3.6, 1.05, 0); scene.add(win);
  for (const [w, h, x, y] of [[1.2, .05, .6, .025], [1.2, .05, .6, .975], [.05, 1, .025, .5], [.05, 1, 1.175, .5], [.04, 1, .6, .5]]) box(w, h, .05, x, y, 0, M.white, win);
  const wg = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .95), glassM); wg.position.set(.6, .5, 0); win.add(wg);
  const latch = box(.03, .12, .03, 1.1, .5, .05, M.brass, win);

  // Camdaki buğu ve parmakla yazılmış yazı
  const fogT = tex(256, (g, q) => { g.clearRect(0, 0, q, q); const gr = g.createRadialGradient(128, 120, 20, 128, 128, 126); gr.addColorStop(0, 'rgba(206,216,220,.85)'); gr.addColorStop(.6, 'rgba(190,202,208,.6)'); gr.addColorStop(1, 'rgba(190,202,208,0)'); g.fillStyle = gr; g.fillRect(0, 0, q, q); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 15; g.lineCap = g.lineJoin = 'round'; g.filter = 'blur(1.5px)';
    const L = (...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }; if (dil === 'tr') { L([58, 172], [84, 78], [112, 170]); L([68, 138], [104, 135]); g.beginPath(); g.arc(166, 124, 36, -.9, .9, true); g.stroke(); L([160, 162], [168, 178], [154, 190]); g.lineWidth = 5; L([84, 175], [85, 214]); L([188, 158], [190, 196]); } else { const P = cizgiler({ de: 'AUF', fr: 'OUVRE' }[dil] || 'OPEN', 62, dil === 'de' ? 84 : 94, 132, dil === 'de' ? 78 : 60); g.lineWidth = dil === 'de' ? 12 : 9; P.forEach(p => L(...p)); g.lineWidth = 5; for (const i of [0, P.length - 1]) { const [x, y] = P[i].reduce((a, b) => b[1] > a[1] ? b : a); L([x, y], [x + 1, y + 38]); } } }); fogT.repeat.set(1, 1);
  const fog = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), new THREE.MeshBasicMaterial({ map: fogT, transparent: true, opacity: 0, depthWrite: false })); fog.position.set(3.1, 1.52, .004); scene.add(fog);

  // Ele alınabilen eşyalar: aynı model hem evde hem elde kullanılır
  const mk = {
    torch() { const g = new THREE.Group(), a = cyl(.021, .019, .15, 0, .03, 0, std(0x8c1d18, .35), g); a.rotation.x = Math.PI / 2; const h = cyl(.036, .022, .05, 0, .03, -.098, std(0x8c1d18, .35), g); h.rotation.x = Math.PI / 2; h.rotation.y = 0; const l = cyl(.031, .031, .008, 0, .03, -.125, new THREE.MeshBasicMaterial({ color: 0xfff1cf }), g); l.rotation.x = Math.PI / 2; box(.012, .008, .03, 0, .053, -.02, M.black, g); return g; },
    clock() { const g = new THREE.Group(), b = std(0x2f5a52, .3); const c = cyl(.058, .058, .045, 0, .075, 0, b, g, 28); c.rotation.x = Math.PI / 2; const d = cyl(.05, .05, .048, 0, .075, .001, lam(0xe6dcc0), g, 28); d.rotation.x = Math.PI / 2; box(.005, .036, .003, 0, .09, .027, M.black, g); box(.005, .026, .003, .011, .078, .027, M.black, g).rotation.z = -1.4; for (const x of [-.032, .032]) { const q = new THREE.Mesh(new THREE.SphereGeometry(.024, 16, 10, 0, 7, 0, 1.6), M.brass); q.position.set(x, .135, 0); q.rotation.z = -x * 12; g.add(q); cyl(.005, .005, .035, x * 1.1, .014, 0, M.brass, g).rotation.z = x * 9; } box(.006, .03, .006, 0, .15, 0, M.metal, g); return g; },
    knife() { const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.19, 0); sh.quadraticCurveTo(.15, .038, 0, .036); const b = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .0025, bevelEnabled: false }), std(0xc9d0d2, .16, null, .85)); b.rotation.set(-Math.PI / 2, 0, Math.PI / 2); b.position.set(.018, .012, -.01); g.add(b); box(.026, .02, .115, 0, .012, .05, M.black, g, .006); for (const z of [.025, .075]) cyl(.004, .004, .022, 0, .013, z, M.brass, g); return g; },
    chair() { const g = chair(0, 0, 0); scene.remove(g); return g; },
  };
  const homes = { torch: [-.72, .75, 1.22, .9], clock: [-4.62, .5, 6.1, 1.35], knife: [-2.9, .9, .5, 1.1], chair: [4.2, 0, 1.28, 0] }, items = { chair: chair2 };
  for (const k of ['torch', 'clock', 'knife']) { items[k] = mk[k](); scene.add(items[k]); }
  const chairSolid = [4.0, 4.4, 1.06, 1.55];

  // ---- Yatak odası
  const bed = new THREE.Group(); bed.position.set(-3.7, 0, 7); scene.add(bed);
  box(2, .1, 1.5, 0, .44, 0, M.dark, bed); box(1.95, .2, 1.45, 0, .57, 0, M.sheet, bed, .07); box(1.3, .07, 1.52, .33, .68, 0, lam(0x37435a), bed, .03); box(.4, .12, .6, -.72, .72, 0, M.white, bed, .05); box(.07, 1, 1.55, -1.02, .5, 0, M.dark, bed);
  for (const x of [-.95, .95]) for (const z of [-.68, .68]) box(.07, .42, .07, x, .2, z, M.dark, bed);
  box(.4, .5, .4, -4.75, .25, 6, M.dark); cyl(.03, .06, .2, -4.75, .6, 6, M.brass); const bs = new THREE.Mesh(new THREE.CylinderGeometry(.08, .13, .16, 24, 1, true), new THREE.MeshLambertMaterial({ color: 0xa88b62, side: 2, emissive: 0x4a3418 })); bs.position.set(-4.75, .78, 6); scene.add(bs);
  // Dolap: kapaklar panjurlu, içinden dışarısı görünür
  box(.04, 2.1, 1.3, -4.92, 1.05, 4.85, M.dark); box(.6, .04, 1.3, -4.64, 2.1, 4.85, M.dark); box(.6, .06, 1.3, -4.64, .03, 4.85, M.dark); for (const z of [4.2, 5.5]) box(.6, 2.1, .04, -4.64, 1.05, z, M.dark);
  const slats = new THREE.Group(); scene.add(slats);
  for (const z of [4.22, 4.85, 5.48]) box(.03, 2.06, z === 4.85 ? .036 : .06, -4.34, 1.05, z, M.wood, slats);
  for (let y = .12; y < 2.06; y += .075) { const s = box(.01, .026, 1.24, -4.34, y, 4.85, M.wood, slats); s.rotation.z = .4; }
  for (const [z, c] of [[4.4, 0x3a2a35], [4.55, 0x2c3b45], [5.36, 0x4a3a28]]) box(.3, 1.1, .08, -4.75, 1.4, z, lam(c), root, .03);

  // ---- Banyo
  box(.8, .55, 2.6, 3.56, .28, 6.6, M.white, root, .06); const inner = box(.62, .02, 2.36, 3.56, .555, 6.6, lam(0x6d7a7a));
  const cM = new THREE.MeshLambertMaterial({ color: 0x9fb0a8, side: 2, transparent: true, opacity: .9 });
  function shower(z0, z1) { const g = new THREE.PlaneGeometry(z1 - z0, 1.75, 40, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * .025); g.computeVertexNormals(); const m = new THREE.Mesh(g, cM); m.rotation.y = Math.PI / 2; m.position.set(3.12, 1.1, (z0 + z1) / 2); m.castShadow = true; scene.add(m); m.userData = { z1, w: z1 - z0 }; return m; }
  const sho = shower(6.08, 7.9); shower(5.1, 5.45); const rod = cyl(.012, .012, 2.9, 3.12, 2, 6.5, M.metal); rod.rotation.x = Math.PI / 2;
  box(.55, .15, .42, 1.9, .82, 7.7, M.white, root, .05); cyl(.07, .1, .75, 1.9, .38, 7.74, M.white); box(.5, .65, .02, 1.9, 1.55, 7.92, std(0x2f3c40, .08, null, .9));
  box(.4, .4, .55, 2.65, .2, 7.6, M.white, root, .08); box(.4, .5, .2, 2.65, .6, 7.8, M.white, root, .05);

  for (const b of [[3.5, 4.9, 1.55, 2.45], [3.98, 4.42, 2.45, 2.94], [4, 4.6, 3.62, 4.58], [5.05, 6, 2.86, 5], [5.58, 6, .42, 1.58], [1, 1.56, 3.58, 4.82], [-5, -1.6, 0, .7], [-5, -4.3, .7, 2.42], [-5, -4.22, 3.12, 4], [-4.8, -2.66, 6.2, 7.8], [-5, -4.5, 5.75, 6.25], [-5, -4.28, 4.1, 5.54], [3.1, 4, 5, 8], [1.58, 2.22, 7.42, 8], [2.4, 2.9, 7.28, 8], [-2.75, -1.75, 4, 4.46]]) solid(...b);
  // Yatak odası şifonyeri, komodin üstü, kitaplar: ev yaşanmış dursun
  box(.96, .82, .42, -2.25, .41, 4.27, M.dark); for (const y of [.2, .46, .71]) { box(.88, .22, .02, -2.25, y, 4.485, M.wood); cyl(.013, .013, .03, -2.25, y, 4.505, M.brass).rotation.x = Math.PI / 2; } box(.5, .7, .02, -2.25, 1.35, 4.09, M.brass); box(.44, .64, .02, -2.25, 1.35, 4.098, std(0x2c353a, .08, null, .9));
  for (const [x, z, c, h] of [[4.36, 4.32, 0x6b2f22, .03], [4.35, 4.33, 0x27403c, .055]]) box(.17, .024, .23, x, .43 + h, z, lam(c)).rotation.y = h * 8;
  const mug = cyl(.035, .03, .08, 4.18, .48, 4.34, lam(0xb9b09a)); mug.castShadow = false;

  // ---- Eski eşyalar: ev bir önceki kiracıdan kalmış gibi
  const decal = (size, w, h, x, y, z, ry, draw, op = 1) => { const t = tex(size, (g, q) => { g.clearRect(0, 0, q, q); draw(g, q); }), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; };
  const quiet = m => { m.castShadow = false; return m; }, bone = lam(0xcfc4ae), rust = std(0x5b3a22, .7), blackM = lam(0x0a0908);
  // Gözleri kazınmış portreler
  const portrait = (kids) => (g, q) => { const bgr = g.createRadialGradient(q / 2, q * .45, 10, q / 2, q / 2, q * .75); bgr.addColorStop(0, '#6b5d44'); bgr.addColorStop(1, '#1c160f'); g.fillStyle = bgr; g.fillRect(0, 0, q, q);
    const head = (x, y, R, scarf) => { g.fillStyle = '#17130f'; g.beginPath(); g.ellipse(x, y + R * 2.6, R * 2, R * 1.7, 0, 0, 7); g.fill(); g.fillStyle = scarf; g.beginPath(); g.ellipse(x, y, R * 1.25, R * 1.5, 0, 0, 7); g.fill(); g.fillStyle = '#a89676'; g.beginPath(); g.ellipse(x, y + R * .12, R * .82, R * 1.1, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(30,20,12,.55)'; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(x + e * R * .34, y - R * .02, R * .24, R * .2, 0, 0, 7); g.fill(); } g.strokeStyle = 'rgba(40,24,16,.8)'; g.lineWidth = R * .07; g.beginPath(); g.moveTo(x - R * .28, y + R * .7); g.lineTo(x + R * .28, y + R * .68); g.stroke(); g.strokeStyle = 'rgba(236,226,204,.95)'; g.lineWidth = R * .055; for (const e of [-1, 1]) for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(x + e * R * .34 + (rnd() - .5) * R * .75, y + (rnd() - .5) * R * .5); g.lineTo(x + e * R * .34 + (rnd() - .5) * R * .75, y + (rnd() - .5) * R * .5); g.stroke(); } };
    if (kids) { head(q * .34, q * .34, q * .12, '#2a2018'); head(q * .68, q * .36, q * .115, '#4a4032'); head(q * .5, q * .62, q * .09, '#201812'); } else head(q * .5, q * .4, q * .2, '#3a3128'); speckle(g, q, 2600, .25); };
  decal(256, .34, .44, 2, 1.65, 4.908, Math.PI, portrait(0)); decal(256, .24, .3, 2.6, 1.72, 4.908, Math.PI, portrait(1)); decal(256, .4, .54, 0, 1.6, 7.9, Math.PI, portrait(1));
  box(.03, .74, .56, -4.925, 1.72, 7, M.dark); decal(256, .5, .68, -4.905, 1.72, 7, Math.PI / 2, portrait(0));
  // Geyikli duvar halısı
  decal(512, 1.7, 1.1, 5.925, 1.75, 3.85, -Math.PI / 2, (g, q) => { g.fillStyle = '#7a201b'; g.fillRect(0, 0, q, q); g.fillStyle = '#c99a48'; g.fillRect(26, 26, q - 52, q - 52); g.fillStyle = '#33513d'; g.fillRect(40, 40, q - 80, q - 80); g.fillStyle = '#1d3325'; for (let i = 0; i < 13; i++) { const x = 50 + i * 34, h = 130 + rnd() * 130; g.beginPath(); g.moveTo(x - 26, 330); g.lineTo(x, 330 - h); g.lineTo(x + 26, 330); g.fill(); } g.fillStyle = '#6d7a42'; g.fillRect(40, 326, q - 80, q - 366); g.fillStyle = '#b07c42';
    const deer = (x, y, k) => { g.save(); g.translate(x, y); g.scale(k, 1.45 * Math.abs(k)); g.beginPath(); g.ellipse(0, 0, 62, 27, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(40, -8); g.lineTo(72, -78); g.lineTo(92, -70); g.lineTo(62, 12); g.fill(); g.beginPath(); g.ellipse(92, -80, 25, 11, .35, 0, 7); g.fill(); for (const l of [-46, -30, 34, 48]) g.fillRect(l, 10, 8, 78); g.strokeStyle = '#a58a5c'; g.lineWidth = 5; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(78, -88); g.quadraticCurveTo(78 + e * 28, -112, 74 + e * 34, -150); g.moveTo(78 + e * 20, -112); g.lineTo(78 + e * 42, -122); g.moveTo(78 + e * 28, -130); g.lineTo(78 + e * 10, -146); g.stroke(); } g.fillStyle = '#e9d9a0'; g.beginPath(); g.arc(98, -84, 3.4, 0, 7); g.fill(); g.restore(); g.fillStyle = '#b07c42'; }; deer(190, 300, 1); deer(372, 340, -.62); speckle(g, q, 9000, .2); });
  // Örümcek ağları
  const web = (g, q) => { g.strokeStyle = 'rgba(205,205,200,.5)'; g.lineWidth = 1.3; const a = [0, .3, .58, .84, 1.12, 1.35, 1.57]; for (const k of a) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k) * q, Math.sin(k) * q); g.stroke(); } for (let R = 34; R < q; R += 26) { g.beginPath(); a.forEach((k, i) => { const x = Math.cos(k) * R, y = Math.sin(k) * R; if (!i) g.moveTo(x, y); else { const m = (k + a[i - 1]) / 2; g.quadraticCurveTo(Math.cos(m) * R * .9, Math.sin(m) * R * .9, x, y); } }); g.stroke(); } };
  for (const [x, z, ry, k] of [[-.62, 7.88, Math.PI, -1], [.62, 7.9, Math.PI, 1], [5.6, 4.9, Math.PI, -1], [-4.55, 3.9, Math.PI, 1], [-4.6, 7.9, Math.PI, 1], [3.6, 7.9, Math.PI, -1], [-1.35, 7.9, Math.PI, -1]]) { const m = decal(256, .62, .62, x, 2.38, z, ry, web, .7); m.scale.x = k; m.material.side = 2; }

  // Hol: sarkaçlı saat
  for (const [w, h, d, y] of [[.28, 1.98, .42, .99], [.32, .08, .48, 2.02], [.32, .1, .48, .05]]) quiet(box(w, h, d, .81, y, 3.78, M.dark)); quiet(box(.012, .95, .24, .667, 1, 3.78, blackM)); { const c = quiet(cyl(.13, .13, .012, .664, 1.72, 3.78, bone, root, 28)); c.rotation.z = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; quiet(box(.006, .02, .006, .655, 1.72 + Math.cos(a) * .108, 3.78 + Math.sin(a) * .108, blackM)); } quiet(box(.005, .09, .008, .654, 1.76, 3.78, blackM)); quiet(box(.005, .06, .01, .654, 1.745, 3.785, blackM)); }
  const pend = new THREE.Group(); pend.position.set(.655, 1.42, 3.78); scene.add(pend); quiet(box(.004, .6, .008, 0, -.3, 0, M.brass, pend)); { const k = quiet(cyl(.055, .055, .008, 0, -.62, 0, M.brass, pend, 24)); k.rotation.z = Math.PI / 2; } solid(.62, 1, 3.52, 4.04);

  // Mutfak: tel dolap, kavanozlar, asılı bıçaklar, kurumuş patlıcan dizisi
  box(1.3, .05, .34, -2.7, .06, 3.76, M.dark); for (const x of [-3.33, -2.07]) box(.05, 1.95, .34, x, .97, 3.76, M.dark); for (const y of [.5, .98, 1.4, 1.92]) box(1.3, .035, .34, -2.7, y, 3.76, M.dark); box(1.3, 1.95, .02, -2.7, .97, 3.92, M.dark); solid(-3.38, -2.02, 3.55, 4);
  const brine = [0x4d5a22, 0x6b2a18, 0x7a6a34, 0x3a3a2a, 0x5a1712].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .15, transparent: true, opacity: .82 }));
  for (let i = 0; i < 13; i++) { const y = [.518, .998, 1.418][i % 3], x = -3.2 + (i % 5) * .245 + rnd() * .04, h = .17 + rnd() * .07, z = 3.72 + rnd() * .07; quiet(cyl(.056, .056, h, x, y + h / 2, z, brine[i % 5], root, 16)); quiet(cyl(.05, .05, .022, x, y + h + .012, z, i % 4 ? rust : bone, root, 16)); if (i % 4 === 1) { const e = quiet(new THREE.Mesh(new THREE.SphereGeometry(.028, 12, 9), bone)); e.position.set(x + .012, y + h * .5, z - .034); root.add(e); e.scale.set(1.2, 1.7, .9); } }
  { const b = quiet(cyl(.009, .009, 1.1, -4.86, 1.78, 1.65, rust)); b.rotation.x = Math.PI / 2; const hook = z => quiet(box(.006, .07, .006, -4.86, 1.75, z, rust)); for (const z of [1.2, 1.45, 1.75, 2.05]) hook(z);
    quiet(box(.006, .17, .1, -4.86, 1.52, 1.2, std(0x7f7a72, .35, null, .7))); quiet(box(.02, .1, .024, -4.86, 1.66, 1.18, M.dark)); quiet(box(.004, .06, .1, -4.852, 1.465, 1.2, lam(0x4a120c)));
    for (const [z, k] of [[1.45, .075], [1.75, .1]]) { const p = quiet(cyl(k, k * .86, .04, -4.86, 1.7 - k - .08, z, std(0x2a2624, .6, null, .5), root, 22)); p.rotation.z = Math.PI / 2; quiet(box(.012, .12, .018, -4.86, 1.69, z, M.black)); } quiet(box(.006, .24, .01, -4.86, 1.6, 2.05, M.metal)); const l = quiet(new THREE.Mesh(new THREE.SphereGeometry(.035, 14, 8, 0, 7, 1.57, 1.57), M.metal)); l.position.set(-4.84, 1.48, 2.05); root.add(l);
    const st = quiet(cyl(.004, .004, .95, -4.88, 1.85, 2.72, bone)); for (let i = 0; i < 9; i++) { const e = quiet(new THREE.Mesh(new THREE.CapsuleGeometry(.022, .06 + rnd() * .03, 4, 8), lam([0x1b0f16, 0x2a1210, 0x160d10][i % 3]))); e.position.set(-4.87 + rnd() * .02, 2.2 - i * .1, 2.72 + (i % 2 ? .035 : -.035)); e.rotation.x = i % 2 ? .7 : -.7; root.add(e); } }

  // Yatak odası: çarşafla örtülü ayna, sallanan sandalye
  { const g = new THREE.PlaneGeometry(.66, .92, 24, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 31) * .018 * (1 - p.getY(i)) + (p.getY(i) < -.3 ? .05 : 0)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x8f897c, side: 2 })); m.position.set(-2.3, 1.36, 4.15); m.rotation.z = .07; m.castShadow = true; scene.add(m); }
  const rocker = new THREE.Group(); rocker.position.set(-1.56, 0, 7.36); rocker.rotation.y = -2.5; scene.add(rocker); const rk = new THREE.Group(); rocker.add(rk);
  for (const x of [-.23, .23]) { const a = new THREE.Mesh(new THREE.TorusGeometry(.75, .018, 6, 20, 1.15), M.dark); a.rotation.set(0, Math.PI / 2, 0); a.rotation.z = 0; const w = new THREE.Group(); w.position.set(x, .768, 0); w.rotation.x = 0; a.rotation.order = 'YXZ'; a.rotation.z = -Math.PI / 2 - .575; w.add(a); rk.add(w); for (const z of [-.2, .2]) box(.032, .42, .032, x, .24, z, M.dark, rk); box(.032, .72, .032, x, .78, -.24, M.dark, rk).rotation.x = -.16; box(.04, .03, .44, x, .66, -.02, M.dark, rk); box(.03, .22, .03, x, .55, .18, M.dark, rk); }
  box(.5, .035, .46, 0, .45, 0, M.dark, rk); for (let i = 0; i < 5; i++) box(.05, .6, .015, -.16 + i * .08, .8, -.245, M.dark, rk).rotation.x = -.16; box(.5, .09, .03, 0, 1.13, -.3, M.dark, rk); const shawl = box(.4, .5, .03, .05, .92, -.262, lam(0x3d2430), rk, .012); shawl.rotation.x = -.16; solid(-1.98, -1.06, 6.98, 7.94);
  // Porselen bebek: her bakışta başka yerde
  const doll = new THREE.Group(); scene.add(doll); { const por = std(0xe6d9c8, .22), hair = lam(0x130d0a), dress = lam(0x6e1f1f), S = (R, x, y, z, m, sx = 1, sy = 1, sz = 1) => { const k = new THREE.Mesh(new THREE.SphereGeometry(R, 18, 14), m); k.position.set(x, y, z); k.scale.set(sx, sy, sz); doll.add(k); return k; };
    S(.052, 0, .262, 0, por, .92, 1.06, .95); S(.057, 0, .274, -.012, hair, 1, 1.02, .95); for (const x of [-.045, .045]) S(.02, x, .222, -.006, hair, .8, 2.3, .9); for (const x of [-.018, .018]) { S(.0105, x, .266, .0425, blackM, 1, 1.15, .6); quiet(S(.0028, x + .003, .27, .0495, new THREE.MeshBasicMaterial({ color: 0xfff4dd }))); } S(.006, 0, .24, .0475, lam(0x8c1f1a), 1.5, .7, .5); quiet(box(.0016, .036, .001, .029, .275, .0465, blackM, doll)).rotation.z = .5; quiet(box(.0014, .02, .001, .036, .262, .043, blackM, doll)).rotation.z = -.7;
    cyl(.026, .082, .16, 0, .13, 0, dress, doll, 16); cyl(.034, .034, .012, 0, .207, 0, bone, doll, 14); for (const e of [-1, 1]) { const a = cyl(.012, .01, .11, e * .052, .15, .022, dress, doll, 8); a.rotation.set(-.6, 0, e * .45); S(.012, e * .074, .105, .055, por); const l = cyl(.013, .012, .12, e * .03, .035, .1, por, doll, 8); l.rotation.x = Math.PI / 2 - .1; S(.017, e * .03, .036, .166, blackM, .8, .8, 1.2); } }
  const DOLL = [[-1.95, .82, 4.28, .35], [-3.02, .715, 6.5, 1.9], [-.66, .012, 7.62, 2.75], [4.2, .47, 2.66, Math.PI + .25]];

  // Banyo: çatlak ayna, pas, el izi, borular, kova
  decal(256, .5, .65, 1.9, 1.55, 7.904, Math.PI, (g, q) => { g.strokeStyle = 'rgba(225,235,235,.85)'; const cx = q * .62, cy = q * .36; for (let i = 0; i < 13; i++) { let a = i / 13 * 6.28 + rnd() * .3, x = cx, y = cy; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (rnd() - .5) * .5; x += Math.cos(a) * 34; y += Math.sin(a) * 34; g.lineTo(x, y); } g.stroke(); } g.lineWidth = 1; for (const R of [20, 47]) { g.beginPath(); for (let i = 0; i <= 13; i++) { const a = i / 13 * 6.28, d = R * (.8 + rnd() * .5); g.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } g.stroke(); } const v = g.createRadialGradient(q / 2, q / 2, q * .28, q / 2, q / 2, q * .72); v.addColorStop(0, 'rgba(20,14,8,0)'); v.addColorStop(1, 'rgba(20,14,8,.92)'); g.fillStyle = v; g.fillRect(0, 0, q, q); });
  const streak = (g, q) => { for (let i = 0; i < 16; i++) { const x = q * (.12 + rnd() * .76), h = q * (.3 + rnd() * .65), w = 3 + rnd() * 9, k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(92,46,18,.75)'); k.addColorStop(1, 'rgba(92,46,18,0)'); g.fillStyle = k; g.fillRect(x, 0, w, h); } };
  decal(128, .5, .9, 1.9, .72, 7.925, Math.PI, streak); decal(128, .7, 1.1, 3, 1.6, 7.925, Math.PI, streak); decal(128, .8, 1.2, 2.2, 2.1, 5.075, 0, streak); decal(128, 1.1, .9, -3.9, 1.35, .07, 0, streak, .8); decal(128, .9, 1, .5, 2.2, 7.925, Math.PI, streak, .7);
  decal(256, .3, .62, 1.075, 1.42, 7.05, Math.PI / 2, (g, q) => { g.fillStyle = 'rgba(46,16,10,.8)'; g.filter = 'blur(1.2px)'; const c = [q * .5, q * .26]; g.beginPath(); g.ellipse(c[0], c[1], 40, 21, 0, 0, 7); g.fill(); for (const [a, l] of [[-.62, 52], [-.24, 62], [.08, 64], [.4, 56], [1.35, 44]]) { g.save(); g.translate(...c); g.rotate(a); g.beginPath(); g.ellipse(0, -l * .75, 9, l * .36, 0, 0, 7); g.fill(); g.restore(); } g.globalAlpha = .5; for (let i = 0; i < 6; i++) { const x = c[0] - 40 + i * 14, h = 60 + rnd() * 95; const k = g.createLinearGradient(0, c[1], 0, c[1] + h); k.addColorStop(0, 'rgba(46,16,10,.9)'); k.addColorStop(1, 'rgba(46,16,10,0)'); g.fillStyle = k; g.fillRect(x, c[1], 9, h); } });
  for (const [x, z] of [[1.13, 7.86], [1.23, 7.87]]) quiet(cyl(.018, .018, 2.6, x, 1.35, z, rust, root, 10)); { const p = quiet(cyl(.018, .018, 2.6, 2.5, 2.3, 7.86, rust, root, 10)); p.rotation.z = Math.PI / 2; } cyl(.13, .1, .24, 1.28, .12, 7.62, M.metal, root, 20); quiet(cyl(.12, .12, .01, 1.28, .2, 7.62, std(0x1a0f0c, .1), root, 20)); const mop = cyl(.012, .012, 1.3, 1.2, .72, 7.66, M.wood); mop.rotation.z = .1; solid(1, 1.42, 7.42, 8);
  // Kapalı televizyonun camındaki yansıma
  const refl = new THREE.Mesh(new THREE.PlaneGeometry(.67, .45), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, map: tex(256, (g, q) => { const b = g.createRadialGradient(q / 2, q / 2, 10, q / 2, q / 2, q * .75); b.addColorStop(0, '#2b3338'); b.addColorStop(1, '#0a0d10'); g.fillStyle = b; g.fillRect(0, 0, q, q); g.filter = 'blur(3px)'; g.fillStyle = '#040506'; g.beginPath(); g.ellipse(150, 92, 23, 46, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(134, 118); g.quadraticCurveTo(104, 140, 98, 262); g.lineTo(202, 262); g.quadraticCurveTo(196, 140, 166, 118); g.fill(); g.filter = 'blur(1.4px)'; g.fillStyle = '#6d6353'; g.beginPath(); g.ellipse(150, 97, 12, 27, 0, 0, 7); g.fill(); g.fillStyle = '#e9d49a'; for (const x of [145, 155]) { g.beginPath(); g.ellipse(x, 90, 2.4, 4.4, 0, 0, 7); g.fill(); } g.fillStyle = '#0b0706'; g.beginPath(); g.ellipse(150, 110, 6.5, 4, 0, 0, 3.15); g.fill(); }) })); refl.rotation.y = Math.PI / 2; refl.position.set(1.462, .81, 4.2); scene.add(refl);

  // Oda kapıları
  const idoor = {};
  function roomDoor(k, x, z, dir) {
    const g = new THREE.Group(); g.position.set(x, 0, z + .02); scene.add(g); box(.045, 2.05, .86, 0, 1.03, .43, M.door, g); for (const y of [.55, 1.5]) for (const q of [.026, -.026]) box(.012, .68, .58, q, y, .43, M.dark, g);
    for (const q of [.05, -.05]) { box(.02, .02, .12, q, 1.03, .74, M.brass, g, .008); }
    idoor[k] = { g, a: 0, t: 0, dir, sp: 3, shut: [x - .06, x + .06, z, z + .9], open: dir < 0 ? [x - .88, x, z - .03, z + .07] : [x, x + .88, z - .03, z + .07] };
  }
  roomDoor('bed', -1, 5, -1); roomDoor('bath', 1, 5.5, 1);

  // Musluk ve duş perdesindeki gölge
  const faucet = cyl(.014, .014, .16, 1.9, .98, 7.86, M.metal); const spt = cyl(.012, .012, .14, 1.9, 1.05, 7.8, M.metal); spt.rotation.x = Math.PI / 2;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(.007, .011, .16, 8), new THREE.MeshBasicMaterial({ color: 0xa9c6cc, transparent: true, opacity: .5 })); water.position.set(1.9, .96, 7.74); water.visible = false; scene.add(water);
  const shTex = tex(256, (g, q) => { g.clearRect(0, 0, q, q); g.filter = 'blur(7px)'; g.fillStyle = 'rgba(4,8,8,.95)'; g.beginPath(); g.ellipse(128, 58, 25, 36, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(108, 80); g.quadraticCurveTo(60, 92, 58, 150); g.lineTo(52, 262); g.lineTo(204, 262); g.lineTo(198, 150); g.quadraticCurveTo(196, 92, 148, 80); g.fill(); }); shTex.repeat.set(1, 1);
  const shadeM = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0, depthWrite: false, fog: false }); const figure = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.62), shadeM); figure.rotation.y = -Math.PI / 2; figure.position.set(3.07, 1.13, 6.85); scene.add(figure);
  // Lamba altında uçuşan toz
  const DN = 90, dg = new THREE.BufferGeometry(), dpos = new Float32Array(DN * 3); for (let i = 0; i < DN; i++) { dpos[i * 3] = 3.2 + rnd() * 2; dpos[i * 3 + 1] = .8 + rnd(); dpos[i * 3 + 2] = 1 + rnd() * 2; } dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3)); const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffd9a0, size: .011, map: tex(32, (g, q) => { const k = g.createRadialGradient(q / 2, q / 2, 0, q / 2, q / 2, q / 2); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(.35, 'rgba(255,255,255,.55)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.clearRect(0, 0, q, q); g.fillStyle = k; g.fillRect(0, 0, q, q); }), transparent: true, opacity: .5, depthWrite: false })); scene.add(dust);

  // ---- Sokak
  const street = new THREE.Group(); scene.add(street);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), std(0x9aa0aa, .32, T.asphalt())); gnd.geometry.attributes.uv.array.forEach((v, i, a) => a[i] = v * (i % 2 ? 30 : 60)); gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, -.12, -15.1); gnd.receiveShadow = true; street.add(gnd);
  box(2.4, .12, 1.7, 0, -.06, -.9, lam(0x4b4a48), street); box(24, .1, .9, 0, -.07, -3.2, lam(0x2c2d30), street);
  const glow = T.glow();
  cyl(.05, .08, 5, -1.5, 2.4, -6, M.black, street); box(1.1, .06, .06, -1, 4.9, -6, M.black, street); const lh = box(.5, .09, .2, -.55, 4.85, -6, new THREE.MeshBasicMaterial({ color: 0xffd9a0, fog: false }), street); lh.castShadow = false;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffa948, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sp.scale.set(5.5, 5.5, 1); sp.position.set(-.55, 4.7, -6); street.add(sp);
  const bM = new THREE.MeshLambertMaterial({ color: 0x15171c });
  const lit = []; for (const [x, w, h] of [[-9, 7, 9], [-.5, 8, 7.2], [8.5, 8, 10]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 5), bM); b.position.set(x, h / 2 - .1, -17); street.add(b);
    for (let i = 0; i < 4; i++) for (let j = 0; j < Math.floor(h / 2.6); j++) { const on = rnd() > .74; const k = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.1), new THREE.MeshBasicMaterial({ color: on ? 0xd9a55a : 0x0b0d12 })); k.position.set(x - w / 2 + 1 + i * (w - 2) / 3, 1.7 + j * 2.6, -14.49); street.add(k); if (on) lit.push(k.material); }
  }
  (function branch(p, dir, len, r, n) { const e = p.clone().addScaledVector(dir, len), m = cyl(r * .65, r, len, 0, 0, 0, M.black, street, 6); m.position.copy(p).lerp(e, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); m.castShadow = false; if (n) for (let i = 0; i < 3; i++) branch(e, dir.clone().add(new THREE.Vector3(rnd() * 1.5 - .75, rnd() * .5 - .1, rnd() * 1.2 - .6)).normalize(), len * .7, r * .6, n - 1); })(new THREE.Vector3(-3.6, -.1, -7.5), new THREE.Vector3(.12, 1, 0).normalize(), 1.7, .12, 4);
  // Motosiklet
  const moto = new THREE.Group(); moto.position.set(1.5, -.1, -4.6); moto.rotation.y = -.5; street.add(moto);
  for (const x of [-.6, .6]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.2, .065, 10, 24), M.black); w.position.set(x, .27, 0); moto.add(w); }
  const red = std(0x5d1410, .3); box(.9, .16, .26, 0, .42, 0, red, moto, .06); box(.5, .3, .26, .35, .62, 0, red, moto, .08); box(.16, .6, .3, -.52, .72, 0, red, moto, .05); box(.05, .05, .62, -.5, 1.06, 0, M.black, moto); box(.55, .1, .28, .3, .81, 0, M.black, moto, .04);
  const sign = tex(256, (g, s) => { g.fillStyle = '#20382f'; g.fillRect(0, 0, s, s); g.fillStyle = '#e8dcb8'; g.textAlign = 'center'; g.font = '700 58px sans-serif'; g.fillText(tr('GECE'), s / 2, 118, s - 24); g.fillText(tr('LOKMA'), s / 2, 180, s - 24); });
  box(.5, .48, .5, .5, 1.12, 0, std(0xffffff, .5, null), moto).material = new THREE.MeshStandardMaterial({ map: sign, roughness: .4 });
  moto.children.at(-1).geometry = new THREE.BoxGeometry(.5, .48, .5);
  const hl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffe2b0, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })); hl.scale.set(.7, .7, 1); hl.position.set(-.64, .9, 0); moto.add(hl);
  // Yağmur
  const N = 520, rp = new Float32Array(N * 6), rv = []; const rg = new THREE.BufferGeometry();
  for (let i = 0; i < N; i++) { rv.push([rnd() * 14 - 7, rnd() * 7, -.7 - rnd() ** 1.6 * 9, 7 + rnd() * 3]); }
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xc9b18c, transparent: true, opacity: .3 })); rain.frustumCulled = false; scene.add(rain);

  // Salon penceresinin karşısındaki lamba
  cyl(.04, .07, 3.5, 5.2, 1.65, -7.4, M.black, street); box(.8, .05, .05, 4.85, 3.4, -7.4, M.black, street); const lh2 = box(.5, .09, .2, 4.5, 3.35, -7.4, new THREE.MeshBasicMaterial({ color: 0xffd9a0, fog: false }), street); lh2.castShadow = false;
  const sp2 = sp.clone(); sp2.material = sp.material.clone(); sp2.position.set(4.5, 3.2, -7.35); street.add(sp2);

  // ---- Işıklar (sayıları sabit kalır, yalnızca güçleri değişir)
  const hemi = new THREE.HemisphereLight(0x9aa6c0, 0x3a2a1c, .5); scene.add(hemi);
  function spot(color, x, y, z, tx, ty, tz, angle, pen, dist, shadow) {
    const l = new THREE.SpotLight(color, 0, dist, angle, pen, 1.5); l.position.set(x, y, z); l.target.position.set(tx, ty, tz); scene.add(l, l.target);
    if (shadow) { l.castShadow = true; l.shadow.mapSize.set(shadow, shadow); l.shadow.camera.near = .1; l.shadow.bias = -.002; l.shadow.normalBias = .02; l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; }
    return l;
  }
  const L = {
    hall: spot(0xffc27a, 0, 2.62, 2.9, 0, 0, 2.9, 1.46, .35, 10, 512),
    salon: spot(0xffbd73, 4.2, 1.9, 2, 4.2, 0, 2, 1.32, .5, 8, 1024),
    kitchen: spot(0xe8f0d8, -3, 2.62, 1.9, -3, 0, 1.9, 1.42, .4, 8, 512),
    bed: spot(0xffa860, -2.95, 2.58, 6.25, -3.15, 0, 5.95, 1.44, .5, 8, 512),
    street: spot(0xffa24a, -.4, 4.7, -6, .3, 0, 1.5, .95, .5, 22, 1024),
  };
  const lamp2 = spot(0xffa24a, 4.5, 3.3, -7.4, 4.3, 0, -5.9, .95, .8, 14);
  const bath = new THREE.PointLight(0xcfe6e2, 0, 3.6, 1.4); bath.position.set(2.4, 2.2, 6.9); scene.add(bath);
  const tvL = new THREE.PointLight(0x7fa8e0, 0, 4.5, 1.3); tvL.position.set(1.9, 1, 4.2); scene.add(tvL);
  const fix = (x, z) => { const m = cyl(.13, .16, .08, x, 2.64, z, new THREE.MeshBasicMaterial({ color: 0xffe0b0 })); m.castShadow = false; return m; };
  const fixtures = [fix(0, 2.9), fix(-3, 1.9), fix(2.4, 6.9), fix(-2.95, 6.25)];
  const base = { hall: 26, salon: 24, kitchen: 20, bed: 15 };

  const GC = hemi.groundColor.getHex();
  const W = {
    scene, door, slats, bedG: bed, solids, idoor, lever: lv, coat: coatG, coatG, prints, fog, doll, rocker: rk, refl, mk, items, homes, slip, water, pocket, figure, shadeM, note, plate1, plate2, chair1, chair2, stack, win, phoneLit, L, moto,
    power: 1, flick: 1, flash: 0, tvOn: false, curtainShut: false, doorA: 0, doorT: 0, dim: 1, lamp: { hall: 1, salon: 1, kitchen: 1, bed: 1, bath: 1 }, dug: {}, los: 1, sway: 0, lamp2: 1, handle: 0, rattle: 0, rock: 0, dollAt: 0, shower: 1, showerT: 1, clock: 0, clockOn: true, slam: 0, siren: 0, adapt: 0, cur: .24,
    refresh() { for (const k in L) L[k].shadow.needsUpdate = true; },
    setCurtain(v, now) { W.curtainShut = v; if (now) W.cur = v ? .97 : .24; },
    setLatch(v) { latch.rotation.z = v ? Math.PI / 2 : 0; W.refresh(); },
    setBolt(v) { bolt.position.x = typeof v === 'number' ? v : v ? .95 : .82; },
    blocks(kapisiz) { const o = [], c = items.chair; if (c.visible && c.position.x === homes.chair[0] && c.position.z === homes.chair[2]) o.push(chairSolid); if (!kapisiz) for (const k in idoor) { const d = idoor[k]; if (d.a < .75) o.push(d.shut); else if (d.a > 1.25) o.push(d.open); } return o; },
    setInner(k, open, now, sp = 3) { const d = idoor[k]; d.t = open ? 1.52 : 0; d.sp = sp; if (now) { d.a = d.t; d.g.rotation.y = d.dir * d.a; W.refresh(); } },
    resetItems() { for (const k in items) { const [x, y, z, a] = homes[k], o = items[k]; o.visible = true; o.position.set(x, y, z); o.rotation.set(0, a, 0); } },
    setDoll(i) { W.dollAt = i; const [x, y, z, a] = DOLL[i]; doll.position.set(x, y, z); doll.rotation.set(0, a, 0); W.refresh(); },
    setTime(h, m) { W.clock = h * 3600 + m * 60; },
    setDoor(a, now) { W.doorT = a; if (now) { W.doorA = a; door.rotation.y = -a; W.refresh(); } },
    update(dt, t) {
      const p = W.power * W.flick;
      for (const k in base) L[k].intensity = base[k] * p * W.lamp[k] * (W.dug[k] ?? 1) * W.dim;
      bath.intensity = 5 * p * W.lamp.bath * W.dim; hemi.intensity = (.12 + .6 * p * W.dim * W.los) + W.flash * 2.2 + (1 - p) * W.adapt * .75 + (W.fill || 0);
      hemi.color.setHex(W.power ? 0xb3aa9c : 0x6f86b0);
      fixtures.forEach((f, i) => { const o = ['hall', 'kitchen', 'bath', 'bed'][i], q = p * W.lamp[o] * (W.dug[o] ?? 1); f.material.color.setRGB(.05 + q, .05 + .8 * q, .05 + .58 * q); });
      { const q = p * (W.dug.salon ?? 1); shade.material.emissive.setRGB(.17 * q, .24 * q, .12 * q); } bs.material.emissive.setRGB(.5 * p, .3 * p, .12 * p);
      L.street.intensity = 150 + W.flash * 500; lamp2.intensity = 120 * W.lamp2; sp2.material.opacity = .55 * W.lamp2; lh2.material.color.setRGB(.05 + .95 * W.lamp2, .05 + .65 * W.lamp2, .05 + .3 * W.lamp2);
      if (W.siren) { const s = Math.sin(t * 7) > 0; L.street.color.setHex(s ? 0x3b62ff : 0xff3428); } else L.street.color.setHex(0xffa24a);
      const tvp = W.tvOn && W.power ? 1 : 0, fl = .7 + .3 * Math.sin(t * 9) * Math.sin(t * 3.7);
      tvL.intensity = 3.4 * tvp * fl; tvMat.color.setRGB(.04 + .4 * tvp * fl, .05 + .52 * tvp * fl, .06 + .7 * tvp * fl);
      if (tvp) tvMat.map.offset.set(Math.random(), Math.random());
      const cT = W.curtainShut ? .97 : .24; if (Math.abs(cT - W.cur) > .002) { W.cur += (cT - W.cur) * Math.min(1, dt * 5); L.street.shadow.needsUpdate = L.salon.shadow.needsUpdate = true; }
      curL.scale.x = curR.scale.x = W.cur;
      if (Math.abs(W.doorT - W.doorA) > .002) { W.doorA += (W.doorT - W.doorA) * Math.min(1, dt * 4); door.rotation.y = -W.doorA; L.street.shadow.needsUpdate = L.hall.shadow.needsUpdate = true; }
      for (const k in idoor) { const d = idoor[k]; if (Math.abs(d.t - d.a) > .003) { d.a += Math.sign(d.t - d.a) * Math.min(Math.abs(d.t - d.a), dt * d.sp * (.25 + Math.min(1, Math.abs(d.t - d.a)))); d.g.rotation.y = d.dir * d.a; for (const n of ['hall', 'bed']) L[n].shadow.needsUpdate = true; } }
      if (W.rattle > .01) { door.rotation.y = -W.doorA + (Math.sin(t * 71) + Math.sin(t * 113)) * .006 * W.rattle; W.rattle *= Math.exp(-dt * 3.2); if (W.rattle <= .01) door.rotation.y = -W.doorA; }
      if (W.rock > .004) { rk.rotation.x = Math.sin(t * 2.3) * W.rock; W.rock *= Math.exp(-dt * .09); } pend.rotation.x = W.clockOn && W.power ? Math.sin(t * Math.PI) * .13 : 0;
      knob.rotation.z = W.handle; if (Math.abs(W.showerT - W.shower) > .003) W.shower += (W.showerT - W.shower) * Math.min(1, dt * 5); sho.scale.x = W.shower; sho.position.z = sho.userData.z1 - sho.userData.w * W.shower / 2;
      if (W.sway > .001) { const sx = Math.sin(t * 1.7) * W.sway, sz = Math.sin(t * 1.25 + 1) * W.sway * .6; shade.position.x = 4.2 + sx; shade.position.z = 2 + sz; shade.rotation.z = sx * 1.1; shade.rotation.x = -sz * 1.1; L.salon.position.x = 4.2 + sx; L.salon.position.z = 2 + sz; L.salon.target.position.set(4.2 + sx * 3.4, 0, 2 + sz * 3.4); L.salon.shadow.needsUpdate = true; }
      if (W.clockOn && W.power) W.clock += dt; mh.rotation.z = -W.clock / 3600 * 6.2832; hh.rotation.z = -W.clock / 43200 * 6.2832; sh.rotation.z = -Math.floor(W.clock) / 60 * 6.2832;
      for (let i = 0; i < DN; i++) { dpos[i * 3] += Math.sin(t * .3 + i) * .0006; dpos[i * 3 + 1] += Math.sin(t * .2 + i * 2) * .0005; } dg.attributes.position.needsUpdate = true; dust.visible = p > .3;
      if (water.visible) water.scale.x = 1 + Math.sin(t * 40) * .15;
      for (let i = 0; i < N; i++) { const r = rv[i]; r[1] -= r[3] * dt; if (r[1] < -.1) r[1] += 7; const j = i * 6; rp[j] = r[0]; rp[j + 1] = r[1]; rp[j + 2] = r[2]; rp[j + 3] = r[0] + .02; rp[j + 4] = r[1] + .24; rp[j + 5] = r[2]; }
      rg.attributes.position.needsUpdate = true;
      W.flash *= Math.exp(-dt * 6); W.lowerUpdate?.();
      // Sabah: yağmur diner, gökyüzü açılır
      if (W.day !== W.dayWas) { W.dayWas = W.day; const d = W.day > 0; scene.background.setHex(d ? 0xb9c6cf : 0x070a10); scene.fog.color.setHex(d ? 0xc3cdd3 : 0x0a0d13); scene.fog.density = d ? .012 : .05; rain.visible = !d; d ? gnd.material.color.setRGB(4.5, 4.4, 4.2) : gnd.material.color.setHex(0x9aa0aa); bM.color.setHex(d ? 0x7c7f83 : 0x15171c); for (const m of lit) m.color.setHex(d ? 0x1b2228 : 0xd9a55a); }
      if (W.day) { hemi.intensity = 2.6; hemi.color.setHex(0xfff0dc); hemi.groundColor.setHex(0x8a7f70); L.street.color.setHex(0xffe2b4); L.street.intensity = 900; lamp2.intensity = 0; sp.visible = sp2.visible = false; } else { sp.visible = sp2.visible = true; hemi.groundColor.setHex(GC); }
    },
  };
  W.kit = { box, cyl, lam, std, tex, decal, speckle, M, solid, doll, lamp2 }; buildLower(W); W.setDoll(0); W.update(0, 0);
  return W;
}
