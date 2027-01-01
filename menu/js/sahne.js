// Ana menünün sahnesi: loş bir girişte yan yana üç kapı. Her kapı kendi hikâyesinin duvarında durur.
// Ölçü birimi metre. Orta kapı z=0'da; yan duvarlar oyuncuya doğru dönük. Kapının önü yerel +z.
import * as THREE from 'three';
import { t as tr, dil } from './dil.js';
import { ugur } from './ugur.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const ACI = 38 * Math.PI / 180, YARI = .62, KG = .92, KY = 2.1, H = 3.2, FOV = 60;
let seed = 31;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, V = (x, y, z) => new THREE.Vector3(x, y, z), cl = THREE.MathUtils.clamp;
const yumusak = k => k * k * (3 - 2 * k);
// Kapıların yeri ve yönü: sol, orta, sağ
export const YER = [[-1, 1], [0, 0], [1, -1]].map(([s, r]) => ({ x: s * (YARI + YARI * Math.cos(ACI)), z: Math.abs(s) * YARI * Math.sin(ACI), r: r * ACI }));

function tex(size, draw, rep = 1, color = true) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4; if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function speckle(g, s, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,240,210' : '0,0,0'},${rnd() * a})`; g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 2, 1 + rnd() * 2); } }

// ---------- Dokular: oyunlardaki duvar ve kapıların aynıları
const DOKU = {
  kagit: () => tex(256, (g, s) => { g.fillStyle = 'hsl(34 30% 36%)'; g.fillRect(0, 0, s, s); g.fillStyle = 'hsl(34 30% 31%)'; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 26, s); g.strokeStyle = 'hsl(42 40% 46%)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64 + 45, y = j * 64 + (i % 2) * 32 + 16; g.beginPath(); g.ellipse(x, y, 5, 11, 0, 0, 7); g.moveTo(x - 9, y + 14); g.quadraticCurveTo(x, y + 4, x + 9, y + 14); g.stroke(); } speckle(g, s, 900, .05); }, 1.1),
  ahsap: (h, l, w = 45) => tex(256, (g, s) => { g.fillStyle = `hsl(${h} ${w}% ${l}%)`; g.fillRect(0, 0, s, s); for (let i = 0; i < 90; i++) { g.strokeStyle = `hsla(${h} 50% ${l + (rnd() - .6) * 10}% / .55)`; g.lineWidth = 1 + rnd() * 2; const x = rnd() * s; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 14 - 7, s / 3, x + rnd() * 14 - 7, s / 1.5, x, s); g.stroke(); } }),
  tahta: (h, l, n = 5) => tex(512, (g, s) => { for (let i = 0; i < n; i++) { const w = s / n, q = l + (rnd() - .5) * 8; g.fillStyle = `hsl(${h} 42% ${q}%)`; g.fillRect(i * w, 0, w, s); for (let k = 0; k < 30; k++) { g.strokeStyle = `hsla(${h} 40% ${q + (rnd() - .65) * 14}% / .5)`; g.lineWidth = 1 + rnd() * 2; const x = i * w + rnd() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + rnd() * 6 - 3, s); g.stroke(); } for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(92,66,42,${.25 + rnd() * .4})`; g.beginPath(); g.ellipse(i * w + rnd() * w, rnd() * s, 2 + rnd() * 7, 8 + rnd() * 34, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(i * w, 0, 4, s); } speckle(g, s, 2600, .12); }),
  tas: () => tex(512, (g, s) => { g.fillStyle = '#2f2a23'; g.fillRect(0, 0, s, s); for (let y = 0; y < s;) { const h = Math.min(s - y, 44 + rnd() * 26); for (let x = -rnd() * 60; x < s;) { const w = 50 + rnd() * 74, l = 34 + rnd() * 18; g.fillStyle = `hsl(${32 + rnd() * 14} ${8 + rnd() * 9}% ${l}%)`; g.beginPath(); g.roundRect(x + 3, y + 3, w - 6, h - 6, 12); g.fill(); g.fillStyle = 'rgba(255,240,210,.09)'; g.fillRect(x + 10, y + 7, w - 22, 4); x += w; } y += h; } speckle(g, s, 5000, .16); }, .62),
  boya: () => tex(256, (g, s) => { g.fillStyle = '#8f9787'; g.fillRect(0, 0, s, s); speckle(g, s, 1500, .12); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(60,48,34,${rnd() * .5})`; g.beginPath(); g.ellipse(rnd() * s, rnd() * s, rnd() * 9, rnd() * 5, 0, 0, 7); g.fill(); } }),
  karo: () => tex(512, (g, s) => { g.fillStyle = '#0e0d0b'; g.fillRect(0, 0, s, s); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const l = ((i + j) % 2 ? 38 : 13) + rnd() * 5; g.fillStyle = `hsl(${(i + j) % 2 ? 40 : 150} ${(i + j) % 2 ? 15 : 9}% ${l}%)`; g.fillRect(i * 64, j * 64, 63, 63); } speckle(g, s, 7000, .12); g.strokeStyle = 'rgba(0,0,0,.24)'; for (let i = 0; i < 40; i++) { g.lineWidth = 1 + rnd() * 2; g.beginPath(); const x = rnd() * s, y = rnd() * s; g.moveTo(x, y); g.lineTo(x + rnd() * 90 - 45, y + rnd() * 90 - 45); g.stroke(); } }, .42),
  parilti: () => tex(128, (g, s) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.16, 'rgba(255,255,255,.42)'); r.addColorStop(.45, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); }),
};
const GL = `varying vec3 vW; uniform vec3 uLow; uniform vec4 uTur; float hs(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }`;
// Duvarın kiri: nem, akıntı, çatlak ve dökülen boya. uTur: (alt boya çizgisi, dökülme payı, kayma, taş mı)
function kirli(m, low, tur, yer) {
  const u = { value: new THREE.Color(low ?? 0xffffff) }, v = { value: new THREE.Vector4(...tur) };
  m.onBeforeCompile = sh => {
    sh.uniforms.uLow = u; sh.uniforms.uTur = v;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GL).replace('#include <color_fragment>', '#include <color_fragment>\n' + (yer
      ? '{ float st = ns(vW.xy*1.1)*.6 + ns(vW.xy*4.)*.4; diffuseColor.rgb *= mix(1., .42, smoothstep(.45, .8, st)) * mix(1., smoothstep(2.5, .7, 4.2 - vW.y), uTur.x); }'
      : `{ vec2 q = vec2(vW.x + uTur.z, vW.y); float st = ns(q*1.2)*.6 + ns(q*3.4)*.3 + ns(q*12.)*.1;
  float lw = 1. - smoothstep(uTur.x - .01, uTur.x, vW.y + (ns(q*vec2(30.,2.))-.5)*.004), ln = smoothstep(.022, .018, abs(vW.y - uTur.x - .012)) * step(.01, uTur.x);
  diffuseColor.rgb = mix(diffuseColor.rgb, uLow, lw); diffuseColor.rgb = mix(diffuseColor.rgb, uLow*.45, ln);
  float pe = ns(q*2.1 + 4.)*.7 + ns(q*9.)*.3, peel = smoothstep(uTur.y, uTur.y + .03, pe), rim = smoothstep(uTur.y - .05, uTur.y, pe) * (1. - peel);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.31,.27,.21)*(.75+.5*ns(q*18.)), peel*.9); diffuseColor.rgb *= 1. - .45*rim;
  float ao = mix(.35, 1., smoothstep(0., .5, vW.y)) * mix(.3, 1., smoothstep(3.2, 2.0, vW.y)) * mix(.45, 1., smoothstep(.0, .16, abs(vW.x) - .5));
  float run = smoothstep(.56, .86, ns(vec2(q.x*7., q.y*.5))) * smoothstep(.9, 2.7, vW.y), cr = (1. - smoothstep(0., .018, abs(ns(q*2.1 + 7.) - .5))) * smoothstep(.5, .72, ns(q*.8 + 3.));
  diffuseColor.rgb *= ao * mix(1., .5, smoothstep(.5, .82, st)) * mix(vec3(1.), vec3(1.03, .95, .8), st) * (1. - .5*run) * (1. - .6*cr); }`));
  }; m.customProgramCacheKey = () => 'kirli' + (yer ? 'yer' : ''); return m;
}

export function buildSahne(canvas, { calm = false } = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x020304); scene.fog = new THREE.FogExp2(0x050608, .05);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.4; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const camera = new THREE.PerspectiveCamera(FOV, .5, .05, 40); camera.rotation.order = 'YXZ'; scene.add(camera); camera.layers.enable(1);
  const lam = (color, map, o = {}) => new THREE.MeshLambertMaterial({ color, map: map || null, ...o }), std = (color, r = .6, map, metal = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: metal, map: map || null, ...o });
  const F1 = '"Barlow Condensed","Arial Narrow",sans-serif';
  const KR = DOKU.karo(), M = {
    d0: kirli(lam(0xffffff, DOKU.kagit()), 0x2b1a10, [.0, .735, 1.7, 0]), d1: kirli(lam(0xb9b096), 0x3f5f55, [1.25, .7, 5.2, 0]), d2: kirli(lam(0xd8d4cc, DOKU.tas()), 0, [0, 2, 9.4, 1]),
    yer: kirli(std(0xffffff, .55, KR), 0, [1, 0, 0, 0], true), yeric: kirli(std(0xffffff, .55, KR), 0, [0, 0, 0, 0], true), tavan: lam(0x1b1917), sup: lam(0x20140d), trim: lam(0x2b221b), beam: lam(0xffffff, DOKU.ahsap(24, 14, 30)),
    k0: std(0xffffff, .42, DOKU.ahsap(16, 19)), k0b: std(0xffffff, .5, DOKU.ahsap(14, 13)), k1: std(0xb4bca8, .5, DOKU.boya()), k1b: std(0x7d8573, .55), k2: std(0xffffff, .7, DOKU.tahta(203, 30)),
    brass: std(0xb98f3e, .3, null, .8), metal: std(0x9a9a98, .32, null, .8), iron: std(0x3a3835, .5, null, .4), black: std(0x0b0b0c, .45), red: std(0x8f231b, .45), rust: std(0x54402f, .75), paper: std(0xb08a5c, .85), white: std(0xd8d2c4, .5), mat: lam(0x4a3524), straw: lam(0x8a7440), blue: lam(0x1d4f9c), rope: lam(0x7d1f1a),
  };
  const mesh = (g, m, p, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; p.add(k); return k; };
  // Köşeleri yerel ölçüye göre dokulanan kutu
  function box(w, h, d, x, y, z, m, p, r = 0) { const g = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); if (!r) { const a = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < a.count; i++) Math.abs(n.getY(i)) > .5 ? u.setXY(i, a.getX(i), a.getZ(i)) : Math.abs(n.getX(i)) > .5 ? u.setXY(i, a.getZ(i), a.getY(i)) : u.setXY(i, a.getX(i), a.getY(i)); } return mesh(g, m, p); }
  const zemin = (w, h) => { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - .5) * w, u.getY(i) * h); return g; };
  const cyl = (r1, r2, h, x, y, z, m, p, rx = 0, rz = 0, seg = 14) => { const g = new THREE.CylinderGeometry(r1, r2, h, seg); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return mesh(g, m, p); };
  let ugurKoy = () => {}; const ug = new THREE.Group(), dilli = [], dilCiz = () => { for (const [c, t, d] of dilli) { const g = c.getContext('2d'); g.reset?.(); d(g, c.width, c.height); t.needsUpdate = true; } ugurKoy(); };
  const yazi = (w, h, x, y, z, p, draw, o = {}) => { const c = document.createElement('canvas'); c.width = o.k || 256; c.height = Math.round(c.width * h / w); draw(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (o.dil) dilli.push([c, t, draw]); const k = mesh(new THREE.PlaneGeometry(w, h), std(0xffffff, o.r ?? .55, t, 0, { transparent: !!o.a, depthWrite: !o.a, polygonOffset: !!o.a, polygonOffsetFactor: -2 }), p, x, y, z); k.castShadow = false; return k; };
  // Duran parçaları malzemesine göre birleştir: daha az çizim
  function birlestir(p) { const L = new Map(); for (const k of [...p.children]) { if (!k.isMesh || k.material.transparent) continue; k.updateMatrix(); const g = (k.geometry.index ? k.geometry.toNonIndexed() : k.geometry).clone().applyMatrix4(k.matrix); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n); if (!L.has(k.material)) L.set(k.material, []); L.get(k.material).push(g); p.remove(k); } for (const [m, l] of L) mesh(l.length > 1 ? mergeGeometries(l) : l[0], m, p); }

  // ---------- Duvarlar, kapılar, eşikteki ışık
  const EVRE = `varying vec2 vP; void main(){ vP = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
  const ISIK = `varying vec2 vP; uniform vec3 uC; uniform float uK, uF, uY;
float ayak(float x, float d){ float w = .05 + d*.05, s = .014 + d*.2, a = 0.; for (int i = 0; i < 2; i++){ float c = uF + (float(i)*2.-1.)*.09*(1.+d*.8); a = max(a, 1. - smoothstep(max(0., w - s), w + s, abs(x - c))); } return 1. - a*.95; }
void main(){ float x = (vP.x - .5) * 2.2, d = uY > .5 ? (1. - vP.y) * 1.5 : 0.; float e = 1. - smoothstep(.40 + d*.12, .455 + d*.75, abs(x)); float f = uY > .5 ? e * (exp(-d*2.6) * .5 / (1. + d*5.) + .035 * exp(-d*1.5) * (1. - smoothstep(.2, 1.4, d))) : (1. - smoothstep(.44, .45, abs(x))) * 1.15;
  gl_FragColor = vec4(uC * uK * f * ayak(x, d), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
  const RENK = [0xff9a3a, 0xd3efb4, 0xff6a20];
  const kapi = YER.map((y, i) => {
    const g = new THREE.Group(), st = new THREE.Group(), leaf = new THREE.Group(), ls = new THREE.Group(); g.position.set(y.x, 0, y.z); g.rotation.y = y.r; scene.add(g); g.add(st, leaf); leaf.add(ls); leaf.position.set(-KG / 2 + .012, 0, -.02);
    const D = [M.d0, M.d1, M.d2][i], xl = i === 0 ? -2.6 : -YARI, xr = i === 2 ? 2.6 : YARI, T = .16;
    box(-KG / 2 - xl, H, T, (xl - KG / 2) / 2, H / 2, -T / 2, D, st); box(xr - KG / 2, H, T, (xr + KG / 2) / 2, H / 2, -T / 2, D, st); box(KG, H - KY, T, 0, (H + KY) / 2, -T / 2, D, st);
    const cerceve = i === 2 ? M.beam : i ? M.trim : M.sup, f = i === 2 ? .1 : .075, d = i === 2 ? .24 : .2; for (const s of [-1, 1]) box(f, KY + f, d, s * (KG / 2 + f / 2 - .01), (KY + f) / 2, -.03, cerceve, st, .006); box(KG + f * 2, f, d, 0, KY + f / 2 - .005, -.03, cerceve, st, .006); box(KG, .034, .02, 0, KY - .016, .0195, cerceve, st); for (const s of [-1, 1]) box(.02, KY, .02, s * (KG / 2 - .009), KY / 2, .0195, cerceve, st);
    if (i < 2) for (const [a, b] of [[xl, -KG / 2 - f], [KG / 2 + f, xr]]) if (b - a > .02) box(b - a, .11, .03, (a + b) / 2, .055, .012, M.sup, st);
    // Eşikten sızan ışık: ince çizgi ve yere yayılan leke. uF: kapının arkasındaki ayakların yeri
    const u = { uC: { value: new THREE.Color(RENK[i]) }, uK: { value: 1 }, uF: { value: 9 } }, isik = yerde => new THREE.ShaderMaterial({ uniforms: { ...u, uY: { value: yerde } }, vertexShader: EVRE, fragmentShader: ISIK, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const cizgi = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .022), isik(0)); cizgi.position.set(0, .012, .004); cizgi.layers.set(1); g.add(cizgi); const leke = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), isik(1)); leke.rotation.x = -Math.PI / 2; leke.position.set(0, .006, .75); leke.renderOrder = 3; leke.layers.set(1); g.add(leke);
    const ic = new THREE.Mesh(zemin(2.4, 3), M.yeric); ic.rotation.x = -Math.PI / 2; ic.position.set(0, -.001, -1.62); ic.receiveShadow = true; ic.visible = false; g.add(ic);
    return { g, st, leaf, ls, u, a: 0, t: 0, sp: 1, rat: 0, y, n: V(Math.sin(y.r), 0, Math.cos(y.r)), ayak: null, ic };
  });

  // ---- 1. kapı: daire kapısı, gözetleme deliği, paspas, önüne bırakılmış paket
  { const { st, ls, g, leaf } = kapi[0], w = KG - .024, c = w / 2; box(w, KY - .03, .055, c, KY / 2 + .008, 0, M.k0, ls); for (const y of [.55, 1.5]) { box(.62, .72, .014, c, y, .031, M.k0b, ls); box(.5, .6, .02, c, y, .036, M.k0, ls); }
    box(.05, .21, .014, w - .07, 1.02, .034, M.brass, ls, .004); kapi[0].kol = new THREE.Group(); kapi[0].kol.position.set(w - .07, 1.06, .075); leaf.add(kapi[0].kol); box(.13, .02, .02, -.05, 0, 0, M.brass, kapi[0].kol, .008); cyl(.011, .011, .05, 0, 0, -.022, M.brass, kapi[0].kol, Math.PI / 2);
    cyl(.024, .024, .014, c, 1.53, .05, M.brass, ls, Math.PI / 2, 0, 20); const goz = new THREE.Mesh(new THREE.CircleGeometry(.0135, 18), new THREE.MeshBasicMaterial({ color: 0xffc069 })); goz.position.set(c, 1.53, .0578); leaf.add(goz); kapi[0].goz = goz;
    yazi(.105, .105, c, 1.7, .0472, leaf, (q, W, h) => { q.fillStyle = '#b98f3e'; q.beginPath(); q.arc(W / 2, h / 2, W * .49, 0, 7); q.fill(); q.fillStyle = '#1b120a'; q.font = `800 ${h * .74}px ${F1}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('7', W / 2, h * .54); }, { a: 1, r: .8 });
    box(.66, .018, .42, 0, .012, .34, M.mat, st); yazi(.6, .36, 0, .0225, .34, g, (q, W, h) => { q.fillStyle = '#4a3524'; q.fillRect(0, 0, W, h); speckle(q, W, 2600, .3); q.strokeStyle = 'rgba(214,190,140,.5)'; q.lineWidth = 5; q.strokeRect(12, 12, W - 24, h - 24); q.fillStyle = 'rgba(222,200,150,.8)'; q.font = `800 ${h * .3}px ${F1}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(tr('HOŞ GELDİNİZ'), W / 2, h * .53, W * .82); }, { r: .95, dil: 1 }).rotation.x = -Math.PI / 2;
    // Paket: ağzı kıvrık kese kâğıdı ve üstündeki fiş
    const pk = new THREE.Group(); pk.position.set(.2, .02, .3); pk.rotation.y = -.35; g.add(pk); box(.21, .27, .13, 0, .135, 0, M.paper, pk); box(.21, .045, .05, 0, .285, .012, M.paper, pk); box(.215, .012, .055, 0, .265, .012, M.sup, pk); birlestir(pk); yazi(.085, .15, .02, .17, .0665, pk, (q, W, h) => { q.fillStyle = '#e9e2cf'; q.fillRect(0, 0, W, h); q.fillStyle = '#2a241c'; for (let i = 0; i < 8; i++) q.fillRect(W * .12, h * (.1 + i * .075), W * (.3 + (i * 37 % 10) * .045), h * .025); q.font = `800 ${h * .15}px ${F1}`; q.fillText(tr('1 KİŞİLİK'), W * .1, h * .88, W * .8); }, { k: 128, r: .8, dil: 1 });
    // Nazar boncuğu, öbür dillerde o ülkenin kapı uğuru
    ug.position.set(0, KY + .24, 0); g.add(ug); ugurKoy = () => { ug.clear(); if (dil !== 'tr') { const u = ugur(THREE, dil); u.position.z = .014; ug.add(u); } else for (const [r, m, z] of [[.062, M.blue, 0], [.042, lam(0xc9c3b2), .006], [.029, lam(0x59b7e0), .011], [.014, lam(0x07070a), .016]]) cyl(r, r, .012, 0, 0, .012 + z, m, ug, Math.PI / 2, 0, 26); }; ugurKoy(); }
  // ---- 2. kapı: huzurevi, 13 plakası, telli buzlu cam, boyaya kazınmış sayım, kilitte 7 numaralı anahtar
  { const { ls, leaf, u } = kapi[1], w = KG - .024, c = w / 2; box(w, KY - .03, .055, c, KY / 2 + .008, 0, M.k1, ls); box(w - .1, .19, .008, c, .14, .031, M.metal, ls, .002);
    const pr = (x, y, a, b, k = .022, d = .014) => { for (const s of [-1, 1]) { box(k, b + k * 2, d, x + s * (a + k) / 2, y, .028 + d / 2, M.k1b, ls, .004); box(a, k, d, x, y + s * (b + k) / 2, .028 + d / 2, M.k1b, ls, .004); } };
    pr(c, .58, .6, .5); pr(c, 1.42, .21, .56, .026, .018); const cam2 = new THREE.Mesh(new THREE.PlaneGeometry(.21, .56), new THREE.ShaderMaterial({ uniforms: u, vertexShader: EVRE, fragmentShader: `varying vec2 vP; uniform vec3 uC; uniform float uK, uF; float hs(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }
void main(){ vec2 p = (vP - .5) * vec2(.21, .56), q = vP * vec2(21., 56.); float buz = ns(q*1.1)*.55 + ns(q*2.7)*.45; vec3 c = uC * uK * (.10 + .15*buz) * (.45 + .75*vP.y);
  vec2 w = abs(fract(vec2(p.x + p.y, p.x - p.y) / .034) - .5); float tel = smoothstep(.43, .475, max(w.x, w.y));
  float X = p.x - uF + (buz - .5)*.02, Y = p.y + (buz - .5)*.02, bas = length(vec2(X*1.28, Y - .1)) - .118, om = max(abs(X) - .23, Y + .03 + X*X*1.5); float sil = 1. - smoothstep(-.02, .035, min(bas, om));
  gl_FragColor = vec4(mix(c * (1. - .95*sil), uC*.012, tel*.72), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` })); cam2.position.set(c, 1.42, .0295); leaf.add(cam2);
    box(.05, .2, .01, w - .07, 1.0, .032, M.brass, ls, .003); kapi[1].kol = new THREE.Group(); kapi[1].kol.position.set(w - .07, 1.05, .07); leaf.add(kapi[1].kol); box(.13, .02, .02, -.05, 0, 0, M.brass, kapi[1].kol, .008); cyl(.011, .011, .05, 0, 0, -.022, M.brass, kapi[1].kol, Math.PI / 2);
    yazi(.2, .15, c, 1.88, .0295, leaf, (q, W, h) => { q.fillStyle = '#e4dabb'; q.beginPath(); q.roundRect(2, 2, W - 4, h - 4, 18); q.fill(); q.strokeStyle = '#3a3126'; q.lineWidth = 7; q.stroke(); q.fillStyle = '#1b1510'; q.font = `800 ${h * .84}px ${F1}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('13', W / 2, h * .555); for (let i = 0; i < 9; i++) { q.fillStyle = 'rgba(96,54,28,.55)'; q.beginPath(); q.ellipse(rnd() * W, rnd() * h, 3 + rnd() * 9, 2 + rnd() * 6, 0, 0, 7); q.fill(); } }, { a: 1, r: .95 });
    yazi(.5, .4, c, .58, .0292, leaf, (q, W, h) => { q.lineCap = 'round'; for (let r = 0; r < 3; r++) for (let i = 0; i < (r < 2 ? 5 : 3); i++) { const y = h * (.1 + r * .29), x = W * (.13 + i * .13); q.strokeStyle = 'rgba(34,26,18,.92)'; q.lineWidth = W * .018; q.beginPath(); if (i === 4) { q.moveTo(W * .06, y + h * .19); q.lineTo(W * .6, y + h * .02); } else { q.moveTo(x + rnd() * 5, y); q.lineTo(x + rnd() * 10 - 5, y + h * .2); } q.stroke(); } }, { k: 400, a: 1, r: .9 }); }
  // ---- 3. kapı: köy evi, mavi tahta, demir halka, kınalı eller, at nalı
  { const { st, ls, leaf } = kapi[2], w = KG - .024, c = w / 2; box(w, KY - .03, .055, c, KY / 2 + .008, 0, M.k2, ls); for (const y of [.28, 1.05, 1.82]) box(w - .02, .1, .026, c, y, .04, M.beam, ls); for (const y of [.28, 1.05, 1.82]) for (const x of [.06, .32, .57, .83]) cyl(.011, .011, .008, x, y, .056, M.iron, ls, Math.PI / 2, 0, 8);
    kapi[2].kol = new THREE.Group(); kapi[2].kol.position.set(w - .13, 1.27, .045); leaf.add(kapi[2].kol); const h = mesh(new THREE.TorusGeometry(.055, .009, 8, 26), M.iron, kapi[2].kol, 0, -.052, .012); h.rotation.x = -.12; cyl(.02, .026, .03, 0, 0, 0, M.iron, kapi[2].kol, Math.PI / 2, 0, 12); box(.05, .16, .008, w - .13, 1.24, .031, M.iron, ls, .003);
    const cp = new THREE.Group(); cp.position.set(w - .13, 1.17, .075); leaf.add(cp); box(.016, .15, .004, .004, -.07, 0, M.rope, cp); box(.013, .12, .004, -.012, -.055, .004, M.rope, cp); cp.children.forEach((q, i) => { q.rotation.z = i ? -.16 : .1; }); kapi[2].cap = cp;
    const el = (q, x, y, s, rot, fl) => { q.save(); q.translate(x, y); q.rotate(rot); q.scale(fl ? -s : s, s); q.fillStyle = 'rgba(96,22,10,.86)'; q.beginPath(); q.ellipse(0, 0, 25, 29, 0, 0, 7); q.fill(); [[-22, -34, 7.5, 21, -.26], [-7, -46, 7.5, 25, -.07], [9, -45, 7.5, 24, .1], [24, -33, 6.5, 19, .3], [-36, 4, 8, 20, -1.0]].forEach(([a, b, r1, r2, t]) => { q.beginPath(); q.ellipse(a, b, r1, r2, t, 0, 7); q.fill(); }); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 240; i++) { q.fillStyle = `rgba(0,0,0,${rnd() * .8})`; q.fillRect(-46 + rnd() * 92, -76 + rnd() * 108, 1 + rnd() * 3.4, 1 + rnd() * 3.4); } q.restore(); };
    yazi(.5, .5, .33, 1.44, .0295, leaf, (q, W, h) => { el(q, W * .36, h * .42, 1.12, -.12, false); el(q, W * .72, h * .72, .74, .2, true); }, { k: 400, a: 1, r: .8 });
    const nal = mesh(new THREE.TorusGeometry(.075, .014, 6, 26, Math.PI * 1.5), M.iron, st, 0, KY + .24, .03); nal.rotation.z = Math.PI * .75 + Math.PI; nal.scale.set(1, 1.2, .5); }
  for (const k of kapi) { birlestir(k.st); birlestir(k.ls); }

  // Kilitteki anahtar ve kendi kendine sallanan kırmızı etiketi
  const anahtar = new THREE.Group(); anahtar.position.set(KG - .094, .955, .05); kapi[1].leaf.add(anahtar); { const h = mesh(new THREE.TorusGeometry(.017, .0045, 6, 16), M.brass, kapi[1].leaf, KG - .094, .955, .062); h.rotation.y = 1.2; const k = cyl(.0045, .0045, .04, KG - .094, .955, .04, M.brass, kapi[1].leaf, Math.PI / 2, 0, 8); k.castShadow = false; for (let j = 0; j < 5; j++) { const t = mesh(new THREE.TorusGeometry(.007, .002, 5, 8), M.metal, anahtar, 0, -.022 - .0105 * j, .012); t.rotation.y = j % 2 * 1.57; } box(.052, .085, .006, 0, -.12, .012, M.red, anahtar, .002); yazi(.044, .05, 0, -.124, .0158, anahtar, (q, W, h) => { q.fillStyle = '#e4dabb'; q.fillRect(0, 0, W, h); q.fillStyle = '#1b1510'; q.font = `800 ${h * .9}px ${F1}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('7', W / 2, h * .55); }, { k: 64 }); }
  // Gemici feneri: köy kapısının yanında asılı
  const fener = new THREE.Group(); fener.position.set(.66, 1.42, .1); kapi[2].g.add(fener); { cyl(.045, .05, .02, 0, -.09, 0, M.iron, fener); cyl(.03, .045, .03, 0, .075, 0, M.iron, fener); cyl(.032, .032, .13, 0, -.012, 0, std(0xffb45c, .3, null, 0, { emissive: 0xff8a2a, emissiveIntensity: .9, transparent: true, opacity: .55 }), fener).castShadow = false; for (const s of [-1, 1]) cyl(.0035, .0035, .17, s * .045, -.01, 0, M.iron, fener); cyl(.003, .003, .1, 0, .13, 0, M.iron, fener); }
  const parT = DOKU.parilti(), par = (renk, s, op) => new THREE.Sprite(new THREE.SpriteMaterial({ map: parT, color: renk, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })), fp = par(0xff9440, 1, .5); fp.scale.setScalar(.75); fener.add(fp);

  // ---------- Zemin ve ıslak yansıma
  const yer = new THREE.Mesh(zemin(9, 9), M.yer); yer.rotation.x = -Math.PI / 2; yer.position.z = 4.2; yer.receiveShadow = true; scene.add(yer);
  const ayna = new Reflector(new THREE.PlaneGeometry(6, 5.4), { textureWidth: 512, textureHeight: 1024, clipBias: .002, multisample: 0, shader: {
    name: 'IslakYer', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vQ; void main(){ vU = textureMatrix * vec4(position, 1.); vQ = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vU; varying vec3 vQ; float hs(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }
void main(){ vec2 u = vU.xy / vU.w; float s = ns(vQ.xz*1.3)*.65 + ns(vQ.xz*5.)*.35, su = smoothstep(.34, .62, s); vec2 dal = (vec2(ns(vQ.xz*9.), ns(vQ.xz*9. + 7.)) - .5) * .012; vec3 c = vec3(0.); float bl = mix(.02, .006, su);
  for (int i = -3; i <= 3; i++){ float k = float(i); c += texture2D(tDiffuse, u + dal + vec2(k*.0022, k*bl)).rgb; } c /= 7.; float uz = smoothstep(5.6, .4, vQ.z);
  gl_FragColor = vec4(c * mix(.2, .85, su) * uz * color, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` } });
  ayna.material.transparent = true; ayna.material.blending = THREE.AdditiveBlending; ayna.material.depthWrite = false; ayna.rotation.x = -Math.PI / 2; ayna.position.set(0, .004, 2.7); ayna.renderOrder = 2; ayna.camera?.layers.enable(2); ayna.material.uniforms.color.value = new THREE.Color(0xffffff); scene.add(ayna);
  const tavan = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), M.tavan); tavan.rotation.x = Math.PI / 2; tavan.position.set(0, H, 4); scene.add(tavan);

  // Havada asılı toz
  const TN = 70, tp = new Float32Array(TN * 3); for (let i = 0; i < TN; i++) tp.set([(rnd() - .5) * 3.4, rnd() * 2.7, .6 + rnd() * 3.6], i * 3); const tG = new THREE.BufferGeometry(); tG.setAttribute('position', new THREE.BufferAttribute(tp, 3)); const toz = new THREE.Points(tG, new THREE.PointsMaterial({ map: parT, size: .022, color: 0xffdca8, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending })); toz.frustumCulled = false; scene.add(toz);

  // ---------- Işıklar: sayıları hiç değişmez
  const hemi = new THREE.HemisphereLight(0x5d6f86, 0x1b1510, .5); scene.add(hemi);
  const lamba = new THREE.SpotLight(0xffc48a, 30, 11, .82, .85, 1.25); lamba.position.set(.1, 3.05, 2.9); lamba.target.position.set(0, .75, .1); lamba.castShadow = true; lamba.shadow.mapSize.set(1024, 1024); lamba.shadow.camera.near = .6; lamba.shadow.camera.far = 8; lamba.shadow.bias = -.002; lamba.shadow.normalBias = .02; scene.add(lamba, lamba.target);
  const odak = new THREE.SpotLight(0xffffff, 0, 8, .62, .95, 1.1); scene.add(odak, odak.target); const ODAK = [0xffb566, 0xe9f0d2, 0xa9c4ee];
  const yuz = new THREE.PointLight(0xffb878, 0, 2.6, 1.4); scene.add(yuz);

  // ---------- Kamera durakları: -1 giriş, 0-2 kapı önü. kay: görüntüyü yukarı kaydırır (merceği eğmeden)
  let W0 = 390, H0 = 844; const TN2 = Math.tan(FOV * Math.PI / 360) * 2;
  function durak(i, yakin = 0) {
    const asp = W0 / H0; if (i < 0) { const D = .7 + 1.6 / (TN2 / 2 * asp), y = 1.45; return { p: V(0, y, Math.max(6, D)), yaw: 0, kay: .5 + y / (TN2 * Math.max(6, D)) - (H0 < 640 ? S.taban - .015 : S.taban) }; }
    const k = kapi[i], d = Math.max(2.1, Math.min(3.1, KY / (TN2 * .68))) - yakin, y = 1.42; return { p: V(k.y.x, y, k.y.z).addScaledVector(k.n, d), yaw: k.y.r, kay: .5 + y / (TN2 * d) - S.taban2 - yakin * .16 };
  }
  const cam = { p: V(), yaw: 0, kay: 0, a: null, b: null, k: 1, s: 1 };
  const S = {
    scene, camera, renderer, kapi, cam, M, lamba, odak, yuz, anahtar, fener, taban: .575, taban2: .8, guc: 0, gucT: 0, sec: -1, vurgu: -1, tit: [], t: 0, kisi: null, kar: 1,
    boyut(w, h) { W0 = w; H0 = h; camera.aspect = w / h; camera.updateProjectionMatrix(); if (cam.k >= 1) S.git(S.sec, 0); },
    // Kameranın gideceği yer. s: süre
    git(i, s = 1.1, yakin = 0) { S.sec = i; const b = durak(i, yakin); if (!s) { Object.assign(cam, { p: b.p, yaw: b.yaw, kay: b.kay, k: 1 }); return Promise.resolve(); } cam.a = { p: cam.p.clone(), yaw: cam.yaw, kay: cam.kay }; cam.b = b; cam.k = 0; cam.s = s; return new Promise(r => { cam.son?.(); cam.son = r; }); },
    // Lambanın titremesi: [süre, güç] dizisi
    titre(n = 5) { if (calm) { S.tit = [[.25, .55]]; return; } S.tit = []; for (let i = 0; i < n; i++) S.tit.push([.03 + Math.random() * .09, i % 2 ? 1 : .05 + Math.random() * .25]); },
    // Kapının arkasında dolaşan ayaklar: dur=true ise ortada bekler
    ayak(i, dur, s = 3.2) { const y = Math.random() < .5 ? -1 : 1; kapi[i].ayak = { y, dur, k: 0, s }; return y; },
    vur(i, v = 1) { kapi[i].rat = v; },
    ac(i, a = 1.32, sp = 1) { kapi[i].t = a; kapi[i].sp = sp; },
    async kisiYukle(i) {
      S.kisi ||= []; if (S.kisi[i] !== undefined) return; S.kisi[i] = null; let m; if (i === 0) m = (await import('../kapida-biri-var/js/man.js')).buildMan(scene); if (i === 1) m = (await import('../tur-saati/js/man.js')).buildMan(scene, { coat: 0x6d7869, hood: false, hair: 0x2b2824, gown: true, lite: true }); if (i === 2) m = (await import('../iki-kere/js/people.js')).buildPerson(scene, { kind: 'yenge', scale: 1.06, evil: 1, back: true });
      if (m.rig) scene.remove(m.rig); if (m.key) m.key.removeFromParent(); S.kisi[i] = m; m.hide(); try { await renderer.compileAsync(scene, camera); } catch {}
    },
    goster(i, uz = 1.05) { const m = S.kisi?.[i], k = kapi[i]; if (!m) return; m.g.traverse(o => o.layers.set(0)); const p = V(.02, 0, -uz).applyMatrix4(k.g.matrixWorld); m.show(p.x, p.z, k.y.r); S.kisiI = i; S.yuzK = 0; yuz.position.copy(V(.1, 1.36, -uz + .62).applyMatrix4(k.g.matrixWorld)); return m; },
    // Lamba yanarken bir an önünde duran karaltı
    siluet(v) { const m = S.kisi?.[0]; if (!m) return; if (!v) { m.hide(); S.kisiI = -1; S.yuzK = 0; return; } const z = cam.p.z - 2.25; m.g.traverse(o => o.layers.set(0)); m.show(.03, z, 0); m.smile = m.smileT = .9; m.tilt = m.tiltT = .16; S.kisiI = 0; yuz.position.set(.12, 1.32, z + .6); yuz.intensity = S.yuzK = .32; m.look = camera.position; for (let k = 0; k < 4; k++) m.update(.05, S.t); },
    yansi(i, v) { const m = S.kisi?.[i]; if (!m || !ayna.camera) return false; if (v) { m.g.traverse(o => o.layers.set(2)); m.show(.02, .5, 0); m.smile = m.smileT = .9; S.kisiI = i; } else if (S.yan) { m.hide(); m.g.traverse(o => o.layers.set(0)); if (S.kisiI === i) S.kisiI = -1; } S.yan = v; return true; },
    kapat() { for (const k of kapi) { k.t = k.a = 0; k.leaf.rotation.y = 0; k.u.uK.value = 1; k.sondur = 0; } if (S.kisi) for (const m of S.kisi) m?.hide(); yuz.intensity = S.yuzK = 0; S.kisiI = -1; },
    guncelle(dt) {
      const t = S.t += dt; S.guc += (S.gucT - S.guc) * Math.min(1, dt * 7);
      let L = S.guc * (.93 + .07 * Math.sin(t * 13.1) * Math.sin(t * 5.7)); if (S.tit.length) { const q = S.tit[0]; q[2]?.(); q[2] = null; L *= q[1]; if ((q[0] -= dt) <= 0) S.tit.shift(); } S.isik = L;
      lamba.intensity = 34 * L * (S.sec < 0 ? 1 : .55) * S.kar; hemi.intensity = .16 + .5 * L * S.kar; const sal = calm ? 0 : 1; lamba.position.x = .1 + Math.sin(t * .8) * .16 * sal; lamba.position.z = 2.9 + Math.cos(t * .63) * .08 * sal;
      const od = S.sec >= 0 ? [17, 11, 19][S.sec] * (.35 + .65 * L) * S.guc * S.kar : 0; odak.intensity += (od - odak.intensity) * Math.min(1, dt * 4); if (S.sec >= 0) { const k = kapi[S.sec]; odak.position.set(k.y.x, 3.05, k.y.z).addScaledVector(k.n, 1.45); odak.position.x += Math.sin(t * .7) * .1; odak.target.position.set(k.y.x, .9, k.y.z); odak.color.setHex(ODAK[S.sec]); }
      for (const [i, k] of kapi.entries()) {
        if (Math.abs(k.t - k.a) > .002) { k.a += Math.sign(k.t - k.a) * Math.min(Math.abs(k.t - k.a), dt * k.sp * (.16 + Math.min(1, Math.abs(k.t - k.a) * 1.6))); } k.rat *= Math.exp(-dt * 5); if (i === 2) k.kol.rotation.x = -k.rat * .7 * Math.abs(Math.sin(t * 21)); k.leaf.rotation.y = k.a + (k.rat > .01 ? (Math.sin(t * 71) + Math.sin(t * 113)) * .0045 * k.rat : 0);
        k.ic.visible = k.a > .001; k.kol.rotation.z += ((k.kolT || 0) - k.kol.rotation.z) * Math.min(1, dt * (k.kolH || 12));
        let f = 9; if (k.ayak) { const A = k.ayak; A.k += dt / A.s; const q = A.k; f = A.dur ? (q < .3 ? A.y * .75 * (1 - yumusak(q / .3)) : q < .8 ? Math.sin(t * 1.3) * .008 : -A.y * .75 * yumusak((q - .8) / .2)) : A.y * (.75 - 1.5 * q); if (q >= 1) k.ayak = null; } k.u.uF.value = f;
        k.vg = (k.vg || 0) + ((S.vurgu === i ? 1 : 0) - (k.vg || 0)) * Math.min(1, dt * 9); k.u.uK.value = (k.sondur ? 0 : 1) * (1 + 1.3 * k.vg) * (i === 2 ? 1.25 + .3 * Math.sin(t * 9.3) * Math.sin(t * 4.1) + .15 * Math.sin(t * 23) : 1.25 + .05 * Math.sin(t * 17)) * (k.t > .3 ? 0 : 1);
      }
      kapi[0].goz.material.color.setHex(kapi[0].karanlik > 0 || kapi[0].sondur || kapi[0].t ? 0x050302 : 0xffc069); if (kapi[0].karanlik > 0) kapi[0].karanlik -= dt;
      anahtar.rotation.z = Math.sin(t * 5.2) * (S.sall || 0); S.sall = (S.sall || 0) * Math.exp(-dt * .35); fener.rotation.z = Math.sin(t * 1.1) * .05; fp.material.opacity = .42 + .1 * Math.sin(t * 11) * Math.sin(t * 7); kapi[2].cap.rotation.z = Math.sin(t * 1.7) * .06;
      for (let i = 0; i < TN; i++) { tp[i * 3] += Math.sin(t * .3 + i) * .0006; tp[i * 3 + 1] -= dt * (.012 + (i % 5) * .003); if (tp[i * 3 + 1] < 0) tp[i * 3 + 1] = 2.7; } tG.attributes.position.needsUpdate = true; toz.material.opacity = .32 * L;
      yuz.intensity += ((S.yuzK || 0) * (.7 + .3 * Math.sin(t * 31) * Math.sin(t * 17)) - yuz.intensity) * Math.min(1, dt * 14); if (S.kisi && S.kisiI >= 0) { const m = S.kisi[S.kisiI]; if (m) { m.look = camera.position; m.update(dt, t); } }
      if (cam.k < 1) { cam.k = Math.min(1, cam.k + dt / cam.s); const e = yumusak(cam.k); cam.p.lerpVectors(cam.a.p, cam.b.p, e); cam.yaw = cam.a.yaw + (cam.b.yaw - cam.a.yaw) * e; cam.kay = cam.a.kay + (cam.b.kay - cam.a.kay) * e; if (cam.k >= 1) { const f = cam.son; cam.son = null; f?.(); } }
      camera.position.copy(cam.p); camera.position.x += Math.sin(t * .47) * .018 * sal; camera.position.y += Math.sin(t * .71) * .011 * sal; camera.rotation.set(Math.sin(t * .53) * .003 * sal, cam.yaw + Math.sin(t * .39) * .006 * sal, 0); camera.setViewOffset(W0, H0, 0, cam.kay * H0, W0, H0);
      return L;
    },
    dilCiz, // dil değişti: paspas, fiş ve uğur yeniden çizilir
    ciz() { renderer.render(scene, camera); },
    // Ekranda kapının kapladığı alan (yüzde): düğmeler bunun üstüne oturur
    alan(i) { camera.updateMatrixWorld(true); const k = kapi[i], q = [[-KG / 2, 0], [KG / 2, 0], [-KG / 2, KY], [KG / 2, KY]].map(([x, y]) => V(x, y, 0).applyMatrix4(k.g.matrixWorld).project(camera)), X = q.map(v => (v.x + 1) / 2), Y = q.map(v => (1 - v.y) / 2); return { l: Math.min(...X), r: Math.max(...X), t: Math.min(...Y), b: Math.max(...Y) }; },
  };
  scene.updateMatrixWorld(true); return S;
}
