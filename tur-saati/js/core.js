// Oyun çekirdeği: görüntü, serbest yürüme, arayüz, uyuma numarası ve bekçi saati. Hikâye bolum1.js içinde.
import * as THREE from 'three';
import { menu, cikis, ayarAdi, sesDugmesi } from './kopru.js';
import { buildWorld, room } from './world.js';
import { KN } from './bodrum.js';
import { buildMan } from './man.js';
import { buildSound } from './sound.js';
import { buildArms } from './el.js';
import { buildLight } from './isik.js';

export { THREE, room };
export const $ = id => document.getElementById(id), stage = $('stage'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp;
// Ayarlar: bakış hızı, parlaklık, titreşim
export const AY = { look: 1, light: 1, vib: 1 }; try { Object.assign(AY, JSON.parse(localStorage.getItem(ayarAdi('tur-ayar')))); } catch {}

// ---------- Görüntü
export const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; const expo = () => { renderer.toneMappingExposure = 1.45 * [.78, 1, 1.45][AY.light]; }; expo(); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
export const W = buildWorld(), man = buildMan(W.scene, { coat: 0x6d7869, hood: false, hair: 0x2b2824, gown: true }), riza = buildMan(W.scene, { coat: 0x8b97a6, hood: false, hair: 0xb9b5a8, lite: true, stripe: true }), nevin = buildMan(W.scene, { coat: 0x2b2a33, hood: false, hair: 0x3a2418, lite: true }), snd = buildSound();
export const camera = new THREE.PerspectiveCamera(76, .5, .05, 60); camera.rotation.order = 'YXZ'; W.scene.add(camera);
// El feneri: bekçinin asıl ışığı
export const pl = new THREE.SpotLight(0xffe9c4, 0, 16, .6, 1, .75); pl.position.set(.1, -.1, .1); pl.target.position.set(0, -.16, -3); pl.castShadow = true; pl.shadow.mapSize.set(512, 512); pl.shadow.camera.near = .3; pl.shadow.bias = -.003; pl.shadow.normalBias = .02; camera.add(pl, pl.target);
// Oyuncunun kolları ve ışık yardımcıları
export const el = buildArms(W.scene, camera), light = buildLight(W, man, [man, riza, nevin], camera);
{ const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); $('grain').style.backgroundImage = `url(${c.toDataURL()})`; }
let ratio = Math.min(devicePixelRatio || 1, 1.75);
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(stage); resize();

// ---------- Oyun zamanı: her bekleme burada çözülür, yeniden başlayınca hepsi silinir
export let t = 0; let waiters = [];
export const until = fn => new Promise(res => waiters.push({ fn, res })), wait = s => { const e = t + s; return until(() => t >= e); };
const events = {}; export const emit = n => { events[n] = (events[n] || 0) + 1; }, evt = n => { const c = events[n] || 0; return until(() => (events[n] || 0) > c); };
export const later = (s, f) => { const e = t + s; until(() => t >= e).then(f); };

// ---------- Yön bulma noktaları (yalnızca ipucu oku kullanır, oyuncu serbest yürür)
const n = (x, z, look, ...to) => ({ p: V(x, 1.55, z), look: look && V(...look), to });
export const N = {
  c0: n(.1, 1.3, [1.14, 1.3, 1.3], 'c1'), c1: n(0, 3.2, null, 'c0', 'c2', 'g', 's'), c2: n(0, 5.6, null, 'c1', 'c3'), c3: n(0, 7.9, null, 'c2', 'c4', 'a', 'b'), c4: n(-.1, 11.2, [-1.14, 1.3, 11.2], 'c3', 'c5'), c5: n(0, 13.4, null, 'c4', 'c6', 'cc', 'd'), c6: n(0, 17.9, null, 'c5', 'c7', 'w'), c7: n(.1, 20.1, [0, 1.2, 21], 'c6', 'lk'),
  g: n(-2.1, 3.45, [-4, 1, .6], 'c1', 'desk'), desk: n(-3.75, 1.75, [-3.8, .8, .5], 'g'), s: n(2.3, 3.1, [5.6, 1, 3.4], 'c1', 's2'), s2: n(5.1, 5.5, [5.2, 1.3, 6.44], 's'),
  a: n(-2.2, 8.85, [-5.2, .7, 7.1], 'c3', 'a2'), a2: n(-3.5, 7.1, [-5.6, .7, 7.1], 'a'), b: n(2.2, 7.45, [5.2, .7, 9.1], 'c3', 'b2'), b2: n(3.5, 9.1, [5.6, .7, 9.1], 'b'),
  cc: n(-2.2, 14.05, [-5.2, .7, 12.3], 'c5', 'cc2'), cc2: n(-3.5, 12.3, [-5.6, .7, 12.3], 'cc'), d: n(2.1, 12.75, [5, .7, 14.2], 'c5', 'd2'), d2: n(2.05, 15.5, [1.26, 1.3, 15.7], 'd', 'd3'), d3: n(3.7, 14, [5.6, .7, 14.2], 'd', 'd2'),
  w: n(-2.3, 17.95, [-5.7, .8, 19], 'c6', 'w2'), w2: n(-5.5, 17.25, [-6.34, 1.3, 17.2], 'w'), l: n(2.2, 19.45, [5.6, .8, 18.4], 'lk'), lk: n(.45, 19.4, null, 'c7', 'l', 'c6'),
};
// Kapı eşiği noktaları: ok, kapı kenarına değil kapının ortasına götürür
N.c6.to.push('lk'); for (const [d, c, x, z, e] of [['a', 'c3', -.4, 8.85, 'c4'], ['cc', 'c5', -.4, 14.05, 'c6'], ['d', 'c5', .4, 12.75, 'c4']]) { const k = d + 'k'; N[k] = n(x, z, null, c, d, e); N[e].to.push(k); N[c].to = N[c].to.map(q => q === d ? k : q); N[d].to = N[d].to.map(q => q === c ? k : q); }
N.l1 = n(4.4, 19.1, null, 'l', 'l2'); N.l.to.push('l1'); N.l2 = n(4.4, 17.3, [2.4, 1.3, 19.3], 'l1'); for (const k in KN) { const [x, z, look, ...to] = KN[k]; N[k] = n(x, z, look, ...to); }
export const F = {}, ACT = []; // o an açık olan bayraklar ve etkileşimler
export const HIDE = {}; // bolum1.js doldurur
snd.onbeat = v => { if (!calm && AY.vib && !snd.muted && v > .5 && navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.([24, 170, 16]); } catch {} };
snd.onhit = v => { if (!calm && AY.vib && !snd.muted && navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.([70, 40, 180 * Math.min(1, v) | 0]); } catch {} };
export const near2 = (p, d) => Math.hypot(p.x - cam.pos.x, p.z - cam.pos.z) < d;
export const facing = (p, c) => { const x = p.x - cam.pos.x, z = p.z - cam.pos.z, l = Math.hypot(x, z) || 1; return (-Math.sin(cam.yaw) * x - Math.cos(cam.yaw) * z) / l > c; };
const swing = k => { const d = W.idoor[k], open = () => { if (d.t < .5) { W.setInner(k, true, false, 2.2); snd.creak(.1, .07); } }; if (d.bz > t && d.bz < t + 1) return; d.bz = t + .5; if (F.run || F.push) return open(); knob(k, .5); wait(.13).then(open); };
// Kapı koluna uzanan el: kapı dönünce el de gider. side: kapının hangi yüzü
export const lever = (k, side) => a => { const d = W.idoor[k]; d.g.updateWorldMatrix(true, true); d.lev.localToWorld(pw.set(side * .062, .003, d.e * -.07)); nw.set(side, 0, 0).transformDirection(d.g.matrixWorld); return el.to(a, pw, nw, UP, 'tut'); };
export function knob(k, s = .45) { const d = W.idoor[k], side = Math.sign(cam.pos.x - (d.shut[0] + d.shut[1]) / 2) || 1, a = el.on(side * d.e < 0 ? el.R : el.L, lever(k, side), 15), m = a.n; d.lt = .55; snd.latch(0, .5); wait(.22).then(() => { d.lt = 0; }); wait(s).then(() => el.drop(a, 7, m)); return a; }

// ---------- Eldeki bekçi saati
export const held = new THREE.Group(); camera.add(held); held.visible = false; export const hand = { k: 0, kT: 0, key: null, has: false, low: 0, lum: 1, ms: [] };
{ const mcC = document.createElement('canvas'); mcC.width = mcC.height = 64; { const g = mcC.getContext('2d'), a = g.createRadialGradient(22, 20, 2, 32, 32, 34); a.addColorStop(0, '#fff3d8'); a.addColorStop(.25, '#a59c88'); a.addColorStop(.7, '#4a4840'); a.addColorStop(1, '#14140f'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); } const mc = new THREE.CanvasTexture(mcC); mc.colorSpace = THREE.SRGBColorSpace; const mS = document.createElement('canvas'); mS.width = mS.height = 64; { const g = mS.getContext('2d'), a = g.createRadialGradient(20, 18, 2, 32, 34, 36); a.addColorStop(0, '#ffffff'); a.addColorStop(.4, '#e9dccf'); a.addColorStop(.78, '#a08d80'); a.addColorStop(1, '#4b3d35'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); } const mcS = new THREE.CanvasTexture(mS); mcS.colorSpace = THREE.SRGBColorSpace; const c = W.tourClock(), hg = new THREE.Group(); c.scale.setScalar(.62); hg.add(c); held.add(hg); hand.clock = hg; el.holder(hg, 1, V(.004, -.016, -.0135), V(0, 0, -1), V(-.62, .78, .04), 'saat', V(.2, -.5, .1)); const k = new THREE.Group(); W.kit.cyl(.004, .004, .05, 0, -.03, 0, W.M.brass, k, 8); const r = new THREE.Mesh(new THREE.TorusGeometry(.012, .0035, 6, 14), W.M.brass); r.position.y = -.066; k.add(r); k.position.y = -.07; c.add(k); k.visible = false; hand.key = k; const m0 = new Map(); held.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = false; if (!m0.has(m.material)) { const q = new THREE.MeshMatcapMaterial({ matcap: el.mats.includes(m.material) ? mcS : mc, map: m.material.map, color: m.material.color, transparent: m.material.transparent }); q.color.multiplyScalar(el.mats.includes(m.material) ? .86 : m.material.map ? .62 : 1.1); m0.set(m.material, q); hand.ms.push([q, q.color.clone(), el.mats.includes(m.material) ? m.material : null]); } m.material = m0.get(m.material); }); }

// Kırk yıl sonra: hem kollar hem saati tutan el yaşlanır
export const yasli = on => { el.age(on); for (const [m, q, s] of hand.ms) if (s) { q.copy(s.color).multiplyScalar(.86); m.map = s.map; } hand.lum = 0; };

// ---------- Kamera
export const cam = { pos: V(0, 1.55, 3), yaw: 0, pitch: 0, by: 0, bp: 0, lim: null, move: null, turn: null, shake: 0, fov: 76, back: false, bk: 0, deep: 0 };
export const aim = (from, to) => { const d = to.clone().sub(from); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; };
export const near = (a, b) => b + Math.atan2(Math.sin(a - b), Math.cos(a - b)); // a'yı b'ye en yakın tura getir
export function turnTo(look, s = .7) { const [y, p] = aim(cam.move ? cam.move.b : cam.pos, look); cam.turn = { y0: cam.yaw, p0: cam.pitch, y1: near(y, cam.yaw), p1: p, k: 0, s }; }
export function fly(p, look, s = .9) { cam.move = { a: cam.pos.clone(), b: p.clone(), k: 0, s, soft: true }; if (look) turnTo(look, s); return until(() => !cam.move); }
export function put(node) { cam.pos.copy(N[node].p); cam.move = cam.turn = null; [cam.yaw, cam.pitch] = aim(cam.pos, N[node].look || V(0, 1.4, 0)); cam.lim = null; vel.set(0, 0, 0); }
export const at = (node, d = .95) => until(() => can() && near2(N[node].p, d) && room(N[node].p) === room(cam.pos));
// Serbest yürüme: çubuk ya da WASD, duvar ve eşyaya çarpar
export const stick = { x: 0, y: 0 }, vel = V(), R0 = .2; let stride = 0, foot = 0;
export const can = () => F.go && !F.busy && !hid.spot && !cam.move && !over;
function push(b, p = cam.pos, R0 = .2) { const x = clamp(p.x, b[0], b[1]), z = clamp(p.z, b[2], b[3]), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d >= R0) return; if (d > 1e-5) { p.x = x + dx / d * R0; p.z = z + dz / d * R0; } else { const o = [p.x - b[0], b[1] - p.x, p.z - b[2], b[3] - p.z], m = o.indexOf(Math.min(...o)); if (m === 0) p.x = b[0] - R0; if (m === 1) p.x = b[1] + R0; if (m === 2) p.z = b[2] - R0; if (m === 3) p.z = b[3] + R0; } }
// Sandalye yuvarlak engel: üstüne düz yürüyen takılmaz, yanından kayar
function round(m) { if (!m.visible || F.push) return; const p = cam.pos, c = m.position, R = .4 + R0; let dx = p.x - c.x, dz = p.z - c.z; if (Math.hypot(dx, dz) >= R) return; const side = Math.abs(vel.x) > Math.abs(vel.z); if (!side && Math.abs(dx) < .16) dx = c.x > 0 ? -.16 : .16; if (side && Math.abs(dz) < .16) dz = dz < 0 ? -.16 : .16; const d = Math.hypot(dx, dz) || 1; p.x = c.x + dx / d * R; p.z = c.z + dz / d * R; }
// Korkulan yere yaklaştıkça adımlar ağırlaşır
const creep = () => { if (!F.creep || F.run) return 1; const q = room(F.creep) === room(cam.pos); return q ? .5 + .5 * clamp((Math.hypot(F.creep.x - cam.pos.x, F.creep.z - cam.pos.z) - 1.2) / 2.6, 0, 1) : 1; };
function walkStep(dt) {
  let x = stick.x + (keys.d || keys.D ? 1 : 0) - (keys.a || keys.A ? 1 : 0), y = stick.y + (keys.w || keys.W ? 1 : 0) - (keys.s || keys.S ? 1 : 0); if (!can()) x = y = 0; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  const kb = F.sneak && !stick.id && !stick.x && !stick.y && !keys.Shift ? .55 : 1, sp = (F.run ? 2.8 : 1.95) * creep() * kb * (F.push ? .62 : F.old ? .6 : 1), s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), k = Math.min(1, dt * 9); vel.x += ((c * x - s * y) * sp - vel.x) * k; vel.z += ((-s * x - c * y) * sp - vel.z) * k;
  if (!can()) return 0; const ox = cam.pos.x, oz = cam.pos.z; cam.pos.x += vel.x * dt; cam.pos.z += vel.z * dt;
  for (const k in W.idoor) { const d = W.idoor[k], [a, b, z0, z1] = d.shut; if (d.t < .5 && d.a < .12 && !F.jam && F.locked !== k && cam.pos.z > z0 && cam.pos.z < z1 && Math.abs(cam.pos.x - (a + b) / 2) < R0 + .12 && Math.sign((a + b) / 2 - cam.pos.x) * vel.x > .5) swing(k); } // kapıya yürüyünce açılır
  const extra = W.blocks(); for (let i = 0; i < 2; i++) { for (const b of W.solids) push(b); for (const b of extra) push(b); round(W.chairW); }
  if (F.push) chairStep(dt, extra);
  const d = Math.hypot(cam.pos.x - ox, cam.pos.z - oz); stride += d; const L = F.run ? .95 : .66; if (stride > L) { stride -= L; foot ^= 1; const q = room(cam.pos); F.old ? snd.slipper(.4, foot ? .12 : -.12) : snd.step(F.run ? .95 : F.sneak ? .2 + .3 * Math.hypot(vel.x, vel.z) : .62, foot ? .12 : -.12, false, q === 'w' || q === 'l'); emit('step'); }
  cam.pos.y += (1.55 - cam.pos.y) * Math.min(1, dt * 6); return calm ? 0 : Math.sin(stride / L * Math.PI) * .026 * Math.min(1, d / dt / 1.2 || 0);
}
// Sandalye itmek: önünde durur, dönüşte biraz geriden gelir, duvara çarpınca seni de durdurur
let chA = 0, chD = 0; const chP = V(); export function grabChair() { chA = cam.yaw; chairStep(0, []); for (const s of [1, -1]) el.on(s > 0 ? el.R : el.L, grip(s), 9); }
export const grip = s => a => { W.chairW.updateWorldMatrix(true, false); W.chairW.localToWorld(pw.set(s * -.2465, .986, -.375)); nw.set(0, 1, .1).transformDirection(W.chairW.matrixWorld); uw.set(-s, 0, .12).transformDirection(W.chairW.matrixWorld); return el.to(a, pw, nw, uw, 'tut'); };
const deepIn = (p, r, extra) => { for (const L of [W.solids, extra]) for (const b of L) { const x = clamp(p.x, b[0], b[1]), z = clamp(p.z, b[2], b[3]); if (Math.hypot(p.x - x, p.z - z) < r) return true; } return false; }, good = { x: 0, z: 0, a: 0, ok: false };
function chairStep(dt, extra) {
  const c = cam.pos, da = near(cam.yaw, chA) - chA, ox = chP.x, oz = chP.z; if (!dt) good.ok = false; chA += clamp(da, -dt * 2.2, dt * 2.2); const place = () => chP.set(c.x - Math.sin(chA) * .92, 0, c.z - Math.cos(chA) * .92); place();
  for (let i = 0; i < 4; i++) { const x = chP.x, z = chP.z; for (const b of W.solids) push(b, chP, .27); for (const b of extra) push(b, chP, .27); c.x += chP.x - x; c.z += chP.z - z; for (const b of W.solids) push(b); for (const b of extra) push(b); place(); }
  if (good.ok && (deepIn(chP, .2, extra) || deepIn(c, .14, extra) || Math.hypot(c.x - good.x, c.z - good.z) > .25)) { c.x = good.x; c.z = good.z; chA = good.a; vel.set(0, 0, 0); place(); } else Object.assign(good, { x: c.x, z: c.z, a: chA, ok: true }); // sıkışırsa son sağlam yere döner
  W.chairW.position.copy(chP); W.chairW.rotation.y = chA + Math.PI; const m = Math.hypot(chP.x - ox, chP.z - oz); if (m < .5) chD += m; if (chD > 1.25) { chD = 0; snd.wheel(0, .32); W.refresh(); }
}
// Yatarken göz onu kendiliğinden izler; oyuncu ekranı sürüklerse bir süre karışmaz. Dönen işlev izlemeyi bitirir
export function izle(get, s = 2) {
  let on = true, last = t; until(() => { const dt = t - last; last = t; if (!on) return true; const P = cam.lim && get(); if (!P) return false; const [y, p] = aim(cam.pos, P), k = Math.min(1, dt * s), q = near(y, cam.by), w = Math.min(.62, p); cam.by += (q - cam.by) * k; cam.bp += (w - cam.bp) * k; if (!cam.turn && t - (cam.lk ?? -9) > 1.4) { cam.yaw += (near(y, cam.yaw) - cam.yaw) * k; cam.pitch += (w - cam.pitch) * k; } return false; });
  return () => { on = false; };
}
export function limit(y, p) { const T = cam.turn; cam.lim = [y, p]; cam.by = T ? T.y1 : cam.yaw; cam.bp = T ? T.p1 : cam.pitch; }

// ---------- Arayüz
// Öbür parmak çubuktayken tarayıcı "click" üretmez; bu yüzden parmak kalkınca çalışır. detail 0: klavye ve test
export function press(b, fn) { b.onpointerup = e => { const r = b.getBoundingClientRect(); if (e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12) fn(); }; b.onclick = e => { if (!e.detail) fn(); }; }
export const goalEl = $('goal'), sub = $('sub'), ch = $('choices'); let goalNode = null, skip = 0;
let hintT = 0; export function goal(text, node = null) { goalEl.textContent = text; if (node !== goalNode) hintT = t + 9; goalNode = node; }
export const count = s => { $('cnt').textContent = s; };
export async function say(text, who = 'man', hold = 0) {
  sub.className = who; sub.textContent = text; const d = Math.max(1.7, .7 + text.length * .058) + hold; if (who === 'man') { snd.presence(); } if (who === 'man') man.talk = Math.min(d - .5, text.length * .055);
  const s = skip, t0 = t; await until(() => t > t0 + d || (skip > s && t > t0 + .35)); if (sub.textContent === text) sub.textContent = '';
}
export function choose(list, time = 0) {
  return new Promise(res => {
    let done = false; const end = t + time; ch.replaceChildren(); $('timer').hidden = !time;
    const pick = i => { if (done) return; done = true; ch.replaceChildren(); $('timer').hidden = true; until(() => true).then(() => res(i)); };
    list.forEach((x, i) => { const b = document.createElement('button'); b.textContent = x; press(b, () => { snd.click(); pick(i); }); ch.append(b); });
    if (time) until(() => { $('timer').firstElementChild.style.transform = `scaleX(${clamp((end - t) / time, 0, 1)})`; return done || t > end; }).then(() => pick(-1));
  });
}
export function phone(html, buttons, paper) {
  const d = document.querySelector('.dev'); d.classList.toggle('paper', !!paper); const p = $('ph'); p.innerHTML = html; $('phone').hidden = false; F.busy = true; until(() => true).then(() => { d.scrollTop = 0; });
  return new Promise(res => buttons.forEach((x, i) => { const b = document.createElement('button'); b.textContent = x; press(b, () => { if ($('phone').hidden) return; $('phone').hidden = true; F.busy = false; snd.click(); until(() => true).then(() => res(i)); }); p.append(b); if (paper) { const L = [...p.querySelectorAll('p')]; b.hidden = true; L.forEach(x => x.classList.add('ink')); (async () => { await wait(.5); for (const x of L) { x.classList.add('in'); snd.low(); await wait(x.querySelector('svg') ? .5 : .7 + x.textContent.length * .045); } b.hidden = false; })(); } }));
}
export function toast(text, c = '') { const e = $('toast'); e.textContent = text; e.className = c; e.style.opacity = 1; const n = toast.n = (toast.n || 0) + 1; wait(4).then(() => { if (toast.n === n) e.style.opacity = 0; }); }
// g: kaydırma yönü (r, l, u, d; t: bakılacak yere göre sağ ya da sol). Kaydırdıkça ilerler, parmak durursa yavaşça kendi gider
export function holder(label, g = '') {
  const b = $('hold'), ax = /[ud]/.test(g), sg = /[lu]/.test(g) ? -1 : 1; let x0 = 0, k0 = 0; b.hidden = false; b._on = false; b.className = g && 'sur ' + g; b.dataset.g = g; b._k = g ? 0 : 2; b._v = 0; b._m = t; b.lastElementChild.textContent = label; b.firstElementChild.style.transform = 'scaleX(0)';
  b.onpointerdown = e => { b._on = true; x0 = ax ? e.clientY : e.clientX; k0 = b._v; b._m = t; if (g) b._k = k0 + .03; b.setPointerCapture?.(e.pointerId); };
  b.onpointermove = e => { if (g && b._on) b._m = t, b._k = k0 + .03 + sg * ((ax ? e.clientY : e.clientX) - x0) / (ax ? 170 : b.clientWidth * .62); };
  b.onpointerup = b.onpointercancel = () => b._on = false; b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); b._on = true; b._k = 2; } }; b.onkeyup = b.onblur = () => b._on = false; b._set = x => { b._on = x; if (x) b._k = 2; }; return b;
}
// Hızlı basma: her dokunuş sayılır
export function masher(label) { const b = holder(label); b.className = 'mash'; b._n = 0; b.onkeydown = null; b.onpointerdown = e => { b._n++; b._on = true; b.setPointerCapture?.(e.pointerId); }; b._set = x => { if (x && !b._on) b._n++; b._on = x; }; return b; }
// Korkutucu eylem: ilerledikçe ağırlaşır, bırakınca geri çekilir. hnd: { a: 'R'|'L', put(kol, k), s, e, keep } elin uzandığı aralık; g: kaydırma yönü
export async function dread(label, need, { to, look, tick, slip, track, at = [], fov = 15, hnd, g } = {}) {
  const HS = [].concat(hnd || []);
  F.busy = true; F.dread = true; endStick(); await until(() => !cam.move); cam.turn = null; cam.lim = null; const p0 = cam.pos.clone(), y0 = cam.yaw, q0 = cam.pitch, end = to || p0, [ya, q1] = look ? aim(end, look) : [y0, q0], y1 = near(ya, y0), f0 = cam.fov, T0 = snd.tension, b = holder(...(g !== 't' ? [label, g] : y1 < y0 ? ['Sağa kaydır: ' + label, 'r'] : ['Sola kaydır: ' + label, 'l'])), left = at.slice(), arm = HS.map(h => el.on(el[h.a || 'R'], a => h.put(a, b._v), 7, 0, h.eb)); let v = 0, last = t, br = t + .8, was = false; snd.duck(.5, .3); snd.breath(true, .8);
  await until(() => {
    const dt = t - last; last = t; if (slip && was && !b._on && v > need * .12 && v < need) slip(); was = b._on; if (g && b._on && t - b._m > 2.4) b._k = Math.max(b._k, b._v + .05); v = clamp(b._on ? Math.min(v + dt * (1.12 - .42 * v / need), Math.max(b._k * need, v - dt * .45)) : v - dt * .45, 0, need); const k = b._v = v / need, e = k * k * (3 - 2 * k); snd.focus = .35 + .65 * k; snd.tension = Math.max(T0, .55 + .45 * k); snd.strings = .16 + .85 * k * k; $('dread').style.opacity = .25 + .55 * k; cam.fov = f0 - fov * e; cam.shake = Math.max(cam.shake, calm ? 0 : .0045 * k);
    cam.pos.lerpVectors(p0, end, e); if (track) { const [a, q] = aim(cam.pos, look), m = Math.min(1, k * 2.2), g = m * m * (3 - 2 * m); cam.yaw = y0 + (near(a, y0) - y0) * g; cam.pitch = q0 + (q - q0) * g; } else { cam.yaw = y0 + (y1 - y0) * e; cam.pitch = q0 + (q1 - q0) * e; } if (t > br) { br = t + 2.3 - 1.1 * k; snd.scared(.35 + .55 * k); } while (left.length && k >= left[0][0]) left.shift()[1](); tick?.(e, k); arm.forEach((a, i) => { const h = HS[i], s = h.s ?? .15; a.drive = clamp((k - s) / ((h.e ?? .6) - s), 0, 1) * (h.r ? 1 - clamp((k - h.r[0]) / (h.r[1] - h.r[0]), 0, 1) : 1); }); b.firstElementChild.style.transform = `scaleX(${k})`; return k >= 1;
  });
  arm.forEach((a, i) => { const m = a.n, h = HS[i]; a.drive = null; a.k = h.r ? 0 : 1; h.keep ? wait(h.keep).then(() => el.drop(a, h.out || 5, m)) : el.drop(a, h.out || 5); }); b.hidden = true; b.className = ''; F.dread = false; snd.focus = 0; snd.strings = 0; cam.fov = f0; $('dread').style.opacity = 0;
}
export const fade = async (v, s = .5) => { const e = $('fade'), a = +e.style.opacity || 0, t0 = t; await until(() => { const k = clamp((t - t0) / s, 0, 1); e.style.opacity = a + (v - a) * k; return k >= 1; }); };
export function card(html, solid, son) { const c = $('card'); c.hidden = false; c.className = solid ? 'solid' : ''; $('cardin').innerHTML = html; cikis($('cardin'), son); return c; }

// Eylem düğmeleri, eşya işaretleri ve ipucu oku
const pool = [], pv = V(); let actKey = '', edgeP = null;
const reach = a => (!a.r || a.r === room(cam.pos)) && near2(a.p, a.d) && (facing(a.p, .35) || near2(a.p, .6));
function route(a, b) { if (a === b) return b; const q = [[a]], seen = { [a]: 1 }; while (q.length) { const p = q.shift(), l = p.at(-1); if (l === b) return p[1]; for (const n of N[l].to) if (!seen[n]) { seen[n] = 1; q.push([...p, n]); } } }
function nearest() { const q = room(cam.pos); let b = 'c1', d = 99; for (const k in N) if (room(N[k].p) === q) { const e = Math.hypot(N[k].p.x - cam.pos.x, N[k].p.z - cam.pos.z); if (e < d) { d = e; b = k; } } return b; }
function hint() { if (!goalNode) return null; const q = room(cam.pos); if (room(N[goalNode].p) === q) return (ACT.find(a => a.go && a.r === q && a.on() && !String(a.go).startsWith('pick')) || N[goalNode]).p; const a = nearest(), n = route(a, goalNode); return near2(N[a].p, .8) || room(N[n].p) === q ? N[n].p : N[a].p; }
function spots() {
  const ok = can(), w = stage.clientWidth, h = stage.clientHeight, q = room(cam.pos), marks = []; $('row').hidden = !ok; if (!ok && stick.id != null) endStick(); if (ok && tut && stick.id == null) geriTut();
  const acts = ok ? ACT.filter(a => a.on() && reach(a)).sort((a, b) => !!a.go - !!b.go) : [], lab = a => typeof a.l === 'function' ? a.l() : a.l, key = acts.map(lab).join('|');
  if (key !== actKey) { actKey = key; $('acts').replaceChildren(...acts.map(a => { const b = document.createElement('button'); b.textContent = lab(a); if (a.go) b.className = 'goal'; press(b, () => { if (!can() || !a.on()) return; a.do ? a.do() : (snd.click(), emit(a.go)); }); return b; })); }
  if (ok) for (const a of ACT) if (!a.mute && a.on() && (a.r === q || (!a.r && near2(a.p, 2))) && (a.go || near2(a.p, a.iz ? 3.2 : 2.6))) marks.push([a.p, !!a.go, 0, a.iz]);
  let edge = 0; const hp = ok && (F.run || t > hintT) ? hint() : null; if (hp && !marks.some(m => m[0] === hp)) marks.push([V(hp.x, 1.2, hp.z), true, 1]);
  marks.forEach(([p, g, far, iz], i) => {
    let b = pool[i]; if (!b) { b = pool[i] = document.createElement('i'); $('spots').append(b); }
    pv.copy(p).applyMatrix4(camera.matrixWorldInverse); const front = pv.z < -.1, vx = pv.x; pv.applyMatrix4(camera.projectionMatrix); const x = (pv.x + 1) / 2 * w, y = clamp((1 - pv.y) / 2 * h, 70, h - 200), vis = front && x > 4 && x < w - 4;
    b.hidden = !vis; b.className = 'sp' + (g ? ' goal' : iz ? ' iz' : ''); if (vis) b.style.transform = `translate(${x | 0}px,${y | 0}px)`; else if (g && hp && (far || p === hp)) { edge = vx > 0 ? 1 : -1; edgeP = p; }
  });
  for (let i = marks.length; i < pool.length; i++) pool[i].hidden = true;
  const e = $('edge'); e.hidden = !edge; if (edge) e.className = edge > 0 ? 'r' : 'l';
}
press($('edge'), () => edgeP && turnTo(edgeP, .5));

// Yürüme çubuğu
const sb = $('stick'), kn = sb.firstElementChild; function endStick() { stick.x = stick.y = 0; stick.id = null; kn.style.transform = ''; }
// Araya jumpscare ya da sahne girince çubuk kaybolur ama parmak hâlâ basılıdır: çubuk geri gelince aynı parmakla yürümeye devam eder
let tut = null; const tutBirak = e => { if (tut && e.pointerId === tut.pointerId) tut = null; }; addEventListener('pointermove', e => { if (tut && e.pointerId === tut.pointerId) { tut.clientX = e.clientX; tut.clientY = e.clientY; } }, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, tutBirak, true);
function geriTut() { stick.id = tut.pointerId; try { sb.setPointerCapture(tut.pointerId); } catch {} mv(tut); }
const mv = e => { if (e.pointerId !== stick.id) return; const b = sb.getBoundingClientRect(), R = b.width * .36; let x = e.clientX - b.x - b.width / 2, y = e.clientY - b.y - b.height / 2; const m = Math.hypot(x, y); if (m > R) { x *= R / m; y *= R / m; } kn.style.transform = `translate(${x}px,${y}px)`; const f = v => Math.abs(v) < .12 ? 0 : v; stick.x = f(x / R); stick.y = f(-y / R); };
sb.addEventListener('pointerdown', e => { tut = { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY }; stick.id = e.pointerId; sb.setPointerCapture(e.pointerId); mv(e); }); sb.addEventListener('pointermove', mv); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) sb.addEventListener(n, e => e.pointerId === stick.id && endStick());

// Dokunma
let drag = null;
$('c').addEventListener('pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0 }; $('c').setPointerCapture(e.pointerId); });
$('c').addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.d += Math.abs(dx) + Math.abs(dy); if (drag.d > 6) { if (!cam.move) cam.turn = null; look(dx, dy); } });
for (const n of ['pointerup', 'pointercancel']) $('c').addEventListener(n, e => { if (!drag || e.pointerId !== drag.id) return; if (drag.d < 8) skip++; drag = null; });
function look(dx, dy) { cam.lk = t; const k = 2.5 * [.62, 1, 1.5][AY.look] / stage.clientWidth; cam.yaw -= dx * k; cam.pitch = clamp(cam.pitch - dy * k, -1.1, .9); }
const keys = {}; addEventListener('keydown', e => { keys[e.key] = 1; if (e.key === ' ' && hid.spot) { e.preventDefault(); hid.on = true; } if (e.key === ' ' && !$('hold').hidden && !e.repeat && document.activeElement !== $('hold')) { e.preventDefault(); $('hold')._set?.(true); } if (e.key === 'q' || e.key === 'Q') cam.back = true; if (/^[1-4]$/.test(e.key)) ch.children[e.key - 1]?.click(); if (e.key === 'e' || e.key === 'E') $('acts').lastElementChild?.click(); }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; }); addEventListener('keyup', e => { keys[e.key] = 0; if (e.key === ' ') { hid.on = false; $('hold')._set?.(false); } if (e.key === 'q' || e.key === 'Q') cam.back = false; });
{ const b = $('back'); b.onpointerdown = e => { cam.back = true; b.className = 'on'; b.setPointerCapture?.(e.pointerId); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { cam.back = false; b.className = ''; }; }
sesDugmesi($('snd'), snd, AY); cikis($('pause'));
export { endStick };

// ---------- Duraklatma ve ayarlar. Sayfa arkaya alınınca oyun kendiliğinden durur
let halt = false;
function drawPause() {
  $('pgoal').textContent = goalEl.textContent ? 'Sıradaki iş: ' + goalEl.textContent : ''; $('pfind').innerHTML = G.list?.() || '';
  $('pset').replaceChildren(...[['look', 'Bakış hızı', ['Yavaş', 'Normal', 'Hızlı']], ['light', 'Parlaklık', ['Koyu', 'Normal', 'Açık']], ['vib', 'Titreşim', ['Kapalı', 'Açık']]].map(([k, l, o]) => { const d = document.createElement('div'), s = document.createElement('span'), g = document.createElement('div'); d.className = 'set'; s.textContent = l; g.className = 'seg'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', l); o.forEach((x, i) => { const b = document.createElement('button'); b.textContent = x; b.setAttribute('aria-pressed', AY[k] === i); b.onclick = () => { AY[k] = i; expo(); try { localStorage.setItem(ayarAdi('tur-ayar'), JSON.stringify(AY)); } catch {} drawPause(); renderer.render(W.scene, camera); }; g.append(b); }); d.append(s, g); return d; }));
}
function pause(v) { if (v === halt || (v && (!F.go || over || !$('card').hidden))) return; halt = v; $('pause').hidden = !v; snd.hold(v); endStick(); tut = null; hid.on = false; cam.back = false; if ($('hold')._on) $('hold')._on = false; if (v) { drawPause(); $('pgo').focus?.({ preventScroll: true }); } }
$('pz').onclick = () => pause(true); $('pgo').onclick = () => pause(false); $('pnew').onclick = () => { pause(false); G.begin(G.fresh(), true); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); }); addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') pause(!halt); });

// ---------- Uyuyor gibi yapmak: göz kapalıyken görmezsin, açıkken yakalanırsın. air: sakinlik, noise: şüphe
export const hid = { spot: null, air: 1, noise: 0, on: false, gasp: 0, lock: false, lid: 0 };
{ const b = $('breath'); b.onpointerdown = e => { hid.on = true; b.setPointerCapture?.(e.pointerId); }; b.onpointerup = b.onpointercancel = () => hid.on = false; b.onclick = e => e.preventDefault(); }
press($('out'), () => { if (!hid.lock) leave(); });
export async function panic(text, sec) { const b = $('mute'); let hit = false; b.textContent = text; b.hidden = false; press(b, () => { hit = true; }); const e = t + sec; await until(() => hit || t > e); b.hidden = true; return hit; }
export async function hide(k) { F.busy = true; hid.spot = k; hid.air = 1; hid.noise = 0; hid.on = false; const h = HIDE[k]; hand.has = false; h.breath ? snd.creak(0, .16, 7) : snd.springs(0, .7); $('out').textContent = h.breath ? 'Çık' : 'Kalk'; h.enter?.(); $('breath').textContent = h.breath ? 'Basılı tut: nefesini tut' : 'Basılı tut: gözlerini kapat'; await fly(h.p, h.look, 1.5); limit(.75, .4); $('hide').hidden = false; $('out').hidden = false; emit('hidden'); }
export async function leave() { const k = hid.spot; if (!k) return; hid.spot = null; $('hide').hidden = true; cam.lim = null; hid.on = false; hand.has = true; HIDE[k].breath ? snd.creak(0, .16, 7) : snd.springs(0, .6); HIDE[k].exit?.(); await fly(N[HIDE[k].node].p, HIDE[k].look, 1.2); F.busy = false; emit('left'); }
function stealth(dt) {
  if (!hid.spot) { hid.lid += -hid.lid * Math.min(1, dt * 9); $('lids').style.opacity = hid.lid; return; }
  hid.gasp -= dt; const shut = hid.on && hid.gasp <= 0, eye = F.eye && hid.lock; const br = HIDE[hid.spot].breath; hid.lid += ((shut && !br ? 1 : 0) - hid.lid) * Math.min(1, dt * 16); $('lids').style.opacity = hid.lid; $('lids').className = eye ? 'lit' : '';
  if (shut) { hid.air -= dt / 11; if (hid.air <= 0) { hid.air = .15; hid.gasp = 1.5; hid.noise += .4; snd.gasp(); } } else hid.air = Math.min(1, hid.air + dt * (eye ? .02 : .24));
  hid.gr = eye ? (hid.gr || 0) + (shut ? 0 : dt) : 0; if (eye && !shut && hid.gr > .5) hid.noise += dt / 1.5; else hid.noise = Math.max(0, hid.noise - dt * (eye ? .05 : .12)); if (F.intro) hid.noise = Math.min(.9, hid.noise);
  hid.t = (hid.t || 0) - dt; if (hid.t < 0 && hid.gasp <= 0) { hid.t = shut ? 2.1 : 1.6; hid.in = !hid.in; snd.breath(hid.in, eye ? .45 : .8); }
  hid.mb = (hid.mb || 0) - dt; const d = man.g.visible ? Math.hypot(man.g.position.x - cam.pos.x, man.g.position.z - cam.pos.z) : 99; if (d < 2.2 && hid.mb < 0) { hid.mb = 2.7; snd.mbreath(clamp(.95 / (.5 + d * .5), .3, .95), loc(man.g.position)[1]); }
  $('air').style.transform = `scaleX(${clamp(hid.air, 0, 1)})`; $('noise').style.transform = `scaleX(${clamp(hid.noise, 0, 1)})`; $('breath').className = hid.gasp > 0 ? 'gasp' : shut ? 'on' : '';
  $('red').style.opacity = eye && !shut ? .3 + hid.noise * .7 : hid.noise * .3; snd.tension = eye ? 1 : hid.lock ? .7 : .5; snd.strings = eye ? .85 : hid.lock ? .25 : .1; if (hid.noise >= 1 && hid.lock) { hid.noise = .99; caught(br ? 'Nefesini duydu.' : 'Uyumadığını gördü.'); }
}

// ---------- Adamın yürüyüşü
export const seg = V(), pan = () => loc(man.g.position);
export async function go(points, sp = .95) {
  for (const [x, z] of points) {
    const a = man.g.position.clone(), b = V(x, 0, z), d = a.distanceTo(b), t0 = t, ry = near(Math.atan2(b.x - a.x, b.z - a.z), man.g.rotation.y), r0 = man.g.rotation.y; if (d < .02) continue; man.walk = 1; let st = 0;
    await until(() => {
      const s = (t - t0) * sp, k = Math.min(1, s / d); man.g.position.x = a.x + (b.x - a.x) * k; man.g.position.z = a.z + (b.z - a.z) * k; man.g.rotation.y = r0 + (ry - r0) * Math.min(1, (t - t0) * 2.6);
      if (s > st * .62) { st++; seg.copy(man.g.position).setY(1.5).applyMatrix4(camera.matrixWorldInverse); const r = Math.hypot(seg.x, seg.z); const v = clamp(2.4 / (r + .9), .3, 1.25), q = room(man.g.position); snd.boot(v, clamp(seg.x / 4, -.9, .9), q === 'w' || q === 'l'); if (!calm && r < 4) cam.shake = Math.max(cam.shake, .012 * v); } return k >= 1;
    }); man.walk = 0;
  }
}
export async function turnMan(x, z, s = .7) { const p = man.g.position, r0 = man.g.rotation.y, r1 = near(Math.atan2(x - p.x, z - p.z), r0), t0 = t; await until(() => { const k = Math.min(1, (t - t0) / s); man.g.rotation.y = r0 + (r1 - r0) * k; return k >= 1; }); }
export async function flicker(n = 5) { for (let i = 0; i < n; i++) { W.flick = calm ? .5 : i % 2 ? 1 : .08; snd.tube(i % 2 ? .3 : .12); await wait(.05 + Math.random() * .12); } W.flick = 1; }
export const mood = (a, b = 0) => { snd.tension = a; snd.strings = b; };
export const glance = (p, s = 1) => { if (can() && !drag && !facing(p, .97)) turnTo(p, s); };
export const clock = s => { const [h, m] = s.split('.'); W.setTime(+h, +m); $('clock').textContent = s; };

// ---------- Kayıt ve yeniden başlatma: bölüm dosyası G üzerinden bağlanır
export let S = {}; export let over = false; export const G = { begin: null, retry: () => {}, key: 'tur-saati-1' };
export const setS = s => { S = s; }, store = s => { G.saved = structuredClone(s); try { localStorage.setItem(G.key, JSON.stringify(s)); } catch {} }, checkpoint = cp => { S.cp = cp; store(S); };
export const reset = () => { waiters = []; over = false; el.clear(); for (const k in W.idoor) W.idoor[k].lt = W.idoor[k].bz = 0; W.foot = null; endStick(); vel.set(0, 0, 0); };
export async function caught(why) {
  if (over) return; over = true; if (F.pryk) ease[F.pryk] = (ease[F.pryk] || 0) + 1; snd.strings = 0; waiters = []; clearUI(); el.clear(); F.go = false; F.busy = true; snd.tension = 1; hid.spot = null; hid.lid = 0; $('lids').style.opacity = 0;
  const y = cam.yaw, f = V(-Math.sin(y), 0, -Math.cos(y)); cam.move = cam.turn = null; cam.lim = [0, 0]; cam.by = y; cam.bp = 0; cam.pitch = 0; if (cam.pos.y < 1.2) cam.pos.y = 1.5; cam.fov = 62; man.torchOn = false; man.low = false; man.lean = 0; man.walk = 0; man.show(cam.pos.x + f.x * 1.1, cam.pos.z + f.z * 1.1, y); man.look = cam.pos; man.headDown = 0; man.dy = cam.pos.y - 1.83; man.light = 1.9; man.smile = man.smileT = 1; man.tilt = .12; hand.has = false;
  cam.deep = 0; cam.bk = 0; man.run = 0; man.scream = 1; man.under = 1; man.light = .8; man.head.rotation.set(0, 0, 0); const t0 = t; snd.jump(1); cam.shake = calm ? 0 : .09; await until(() => { const k = Math.min(1, (t - t0) / .28), d = 1.1 - .69 * k; man.g.position.x = cam.pos.x + f.x * d; man.g.position.z = cam.pos.z + f.z * d; cam.shake = calm ? 0 : .02; return t > t0 + 1.15; });
  $('fade').style.opacity = 1; await wait(1.1); man.hide(); snd.tension = .1; card(`<h1>Yakalandın</h1><p>${why} Sabah deftere yine on iki yazılacak.</p><button id="again">Bu andan yeniden dene</button><button class="alt" id="new">Geceyi baştan başlat</button>`, true); $('again').onclick = () => G.begin(G.saved); $('new').onclick = () => G.begin(G.fresh(), true);
}
// ---------- Jumpscare: yalnızca yüzü, bir anda bütün ekranda. world: olduğu yerde (dolabın aralığından), yoksa simsiyah boşlukta
export async function jump(sec = .8, o = {}) {
  if (over) return; const g = man.g, K = ['look', 'light', 'torchOn', 'smile', 'smileT', 'dy', 'lean', 'low', 'walk', 'stare', 'tilt', 'headDown', 'run'], sv = K.map(k => man[k]), vis = g.visible, px = g.position.x, pz = g.position.z, ry = g.rotation.y, had = hand.has, b0 = F.busy, f0 = cam.fov, q0 = cam.pitch, lim = cam.lim, on = pl.on;
  F.busy = true; endStick(); vel.set(0, 0, 0); sub.textContent = ''; cam.lim = null; if (!o.world) { cam.deep = 40; cam.pitch = 0; hand.has = false; pl.on = false; } man.show(0, 0, 0); const bg = W.scene.background.getHex(), kc = man.key.color.getHex(), eye = V(); if (!o.world) W.scene.background.setHex(0); man.key.color.setHex(0xe8e4d2); man.under = 1; man.head.rotation.set(0, 0, 0); Object.assign(man, { look: eye, light: .55, torchOn: false, smile: 1, smileT: 1, lean: 0, low: false, walk: 0, run: 0, stare: 1, headDown: 0, scream: 1, wide: .5 });
  const t0 = t; snd.jump(o.v || 1); $('fade').style.opacity = 0; await until(() => {
    const s = t - t0, k = Math.min(1, s / .11), d = (o.world || .4) + .3 * (1 - k), fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), j = calm ? 0 : 1; g.position.x = cam.pos.x + fx * d; g.position.z = cam.pos.z + fz * d; g.rotation.y = cam.yaw + j * Math.sin(t * 57) * .07; man.tilt = .1 + j * Math.sin(t * 43) * .09; eye.copy(cam.pos).setY(cam.pos.y - cam.deep); man.dy = cam.pos.y - 1.775 - cam.deep + j * Math.sin(t * 71) * .006; cam.shake = calm ? 0 : .035; cam.fov = f0 + (60 - f0) * k; return s > sec;
  });
  if (o.cut !== 0) $('fade').style.opacity = 1; K.forEach((k, i) => { man[k] = sv[i]; }); man.scream = 0; man.under = 0; man.key.color.setHex(kc); W.scene.background.setHex(bg); g.position.set(px, 0, pz); g.rotation.y = ry; if (!vis) man.hide(); cam.deep = 0; cam.fov = f0; cam.pitch = q0; cam.lim = lim; hand.has = had; pl.on = on; snd.hush = Math.max(snd.hush, 1); if (o.cut !== 0) { await wait(o.cut || .4); $('fade').style.opacity = 0; } F.busy = b0;
}

// ---------- Kapı boğuşmaları. Yakalandıkça bir sonraki deneme biraz kolaylaşır
export const ease = {}; const soft = k => 1 - .2 * Math.min(2, ease[k] || 0), lost = (k, why) => { ease[k] = (ease[k] || 0) + 1; return caught(why); };
const still = () => { F.busy = true; endStick(); vel.set(0, 0, 0); cam.lim = null; };
export const doorSet = k => (v, j = 0) => { const d = W.idoor[k]; d.t = d.a = (1 - v) * .85; d.g.rotation.y = d.dir * (d.a + j); W.refresh(); };
// Oyuncunun elleri: itilen kapıda iki avuç yapışık. Yerler kapının kendi ölçüsünde, kapı dönünce el de döner. w: dünya ölçüsünde
const pw = V(), nw = V(), uw = V(), UP = V(0, 1, 0); let lift = 0;
const arms = H => { if (!H) return; for (const [k, a] of [['r', el.R], ['l', el.L]]) { const h = H[k]; if (!h) { a.want = 0; continue; } el.on(a, a => { pw.copy(h.p); nw.copy(h.n); uw.copy(h.up || UP); if (!h.w && H.g) { H.g.updateWorldMatrix(true, false); H.g.localToWorld(pw); nw.transformDirection(H.g.matrixWorld); uw.transformDirection(H.g.matrixWorld); } el.to(a, pw, nw, uw, h.pose || 'duz', h.hold ? 0 : lift); }, 15); } };
const pairs = (s, far, near) => s > 0 ? { r: far, l: near } : { r: near, l: far }; // far: kapının serbest kenarına yakın el
const SPOT = k => { const [a, b, z0, z1] = W.idoor[k].shut, x = (a + b) / 2, s = Math.sign(x); return { el: { g: W.idoor[k].g, ...pairs(s, { p: V(s * .034, 1.34, -.72), n: V(s, 0, 0) }, { p: V(s * .034, 1.5, -.46), n: V(s, 0, 0) }) }, set: doorSet(k), pos: V(x + s * .98, 1.52, z0 - .06), look: V(x, 1.45, z0 + .2), man: [x - s * .4, z0 + .2], step: [s * .2, 0], hand: (p, v) => { const q = (1 - v) * .85; return p.set(x + s * (.9 * Math.sin(q) - .05), 1.36, z1 - .9 * Math.cos(q) - .04); } }; };
// Kapıyı yüzüne kapat: hızlı bastıkça kapanır, durunca o iter
export async function shove(key, o = {}) {
  const D = { ...(W.idoor[key] ? SPOT(key) : {}), ...o }, E = soft(key) * (o.force || 1); still(); goal(''); let v = o.from ?? .34; D.set(v); man.show(...D.man); man.g.rotation.y = Math.atan2(D.pos.x - D.man[0], D.pos.z - D.man[1]); Object.assign(man, { look: cam.pos, light: 1.35, torchOn: false, walk: 0, run: 0, smile: 1, smileT: 1, scream: 1, dy: D.dy || 0 });
  lift = 0; arms(D.el); await fly(D.trk ? D.trk(v) : D.pos, D.look, o.fly ?? .28); const b = masher(o.label || 'Hızlı bas: kapıyı kapat!'), t0 = t; let n = 0, last = t, sg = t + .55, p = 0, bump = 0; const hp = V(); pl.on = true; snd.scream(0, .55, true); mood(1, 1); const pc = F.close; F.close = .22;
  await until(() => {
    const dt = t - last; last = t; const k = b._n - n; n = b._n; if (k) { bump = 1; snd.thump(0, .55); if (Math.random() < .35) snd.creak(0, .16, 3); } v += k * .058; bump = Math.max(0, bump - dt * 7);
    if (t > sg) { p = 1; sg = t + .95 + Math.random() * .75; snd.pound(1, 0, 1.45); cam.shake = calm ? 0 : .07; if (Math.random() < .5) snd.scream(0, .5, true); else snd.nail(0, .4); } p = Math.max(0, p - dt * 2.6); lift = Math.max(0, p - .3) * .08 * (1 - bump); if (t > t0 + 1.2) v -= dt * (.17 + p * .32) * E * (t > t0 + 9 ? Math.max(.25, .85 - (t - t0 - 9) * .06) : 1); v = clamp(v, 0, 1);
    D.set(v, p * .09 * (.6 + .4 * Math.sin(t * 70)) * (1 - v * .6) - bump * .02); man.scream = p > .25 ? 1 : .25; man.g.position.x = D.man[0] + D.step[0] * (p * .8 + (1 - v) * .4); man.g.position.z = D.man[1] + D.step[1] * (p * .8 + (1 - v) * .4); man.reach = D.hand && v < .78 ? D.hand(hp, v) : null; { const P = D.trk ? D.trk(v) : D.pos; cam.pos.lerpVectors(P, D.look, (D.pull ? -.05 : .06) * bump); cam.pos.y = P.y; } cam.shake = Math.max(cam.shake, calm ? 0 : .007); $('red').style.opacity = .75 * (1 - v); b.firstElementChild.style.transform = `scaleX(${v})`; o.tick?.(v); if (v <= 0) { lost(key, o.why || 'Kapıyı yüzüne kapatamadın.'); } return v >= 1;
  });
  F.close = pc; b.hidden = true; b.className = ''; man.reach = null; man.hide(); man.dy = 0; $('red').style.opacity = 0; D.set(1); lift = 0; el.off(5); snd.slam(1.5); snd.lock(2.4); cam.shake = calm ? 0 : .08; snd.scared(1); ease[key] = 0;
}
// Koşup vuruyor: gelirken tut, çekilince bırak. Güç biterse kapı aralanır, yeniden boğuşursun
export async function rams(key, o = {}) {
  const D = { ...(W.idoor[key] ? SPOT(key) : {}), ...o }; still(); goal(''); let b = holder(''), pw = 1, bad = 0, end = false, last = t, p = 0; const say2 = (x, c) => { b.lastElementChild.textContent = x; b.className = c; }; lift = .085; arms(D.el);
  until(() => { const dt = t - last; last = t; p = Math.max(0, p - dt * 3.2); if (!b.hidden) lift = Math.max(p * .05, lift + ((b._on ? 0 : .085) - lift) * Math.min(1, dt * 11)); if (b.hidden) return end; pw = clamp(pw + (b._on ? -.27 : .5) * dt, 0, 1); if (pw <= 0) { b._on = false; snd.gasp(); } b.firstElementChild.style.transform = `scaleX(${pw})`; if (p > 0) D.set(1, p * .07 * (.6 + .4 * Math.sin(t * 70))); return end; });
  for (let i = 0; i < (o.n || 3); i++) {
    say2('Bırak, nefes al', 'rest'); for (let q = 0; q < 3; q++) { snd.boot(.85 - q * .2, .1); await wait(.3); } snd.hush = 1; await wait(.35 + Math.random() * 1.1); if (i === 1) { snd.mbreath(.7, .1); await wait(.7); }
    say2('Tut! Koşuyor', 'now'); snd.scared(.8); for (let q = 0; q < 6; q++) { snd.boot(.6 + q * .13, 0); await wait(.17 - q * .008); }
    if (b._on && pw > .03) { p = 1; D.set(1, .06); snd.pound(2, 0, 1.6, .12); snd.scream(0, .42, true); cam.shake = calm ? 0 : .09; await wait(.45); if (o.lines?.[i]) o.lines[i](); await wait(.5); }
    else { b.hidden = true; snd.crash(1.1, 0); snd.jump(.7); cam.shake = calm ? 0 : .1; await shove(key, { ...o, from: .42 - .09 * Math.min(2, bad++), fly: .1 }); b = holder(''); pw = .7; arms(D.el); await wait(.3); }
  }
  end = true; b.hidden = true; b.className = ''; D.set(1); el.off(4);
}
// Sıkışmış kapıyı omuzla aç: bu sırada kovalama sürer
export async function pry(k, need = 12) {
  still(); goal(''); const d = W.idoor[k], [a, b0, z0, z1] = d.shut, x = (a + b0) / 2, s = Math.sign(x), P = V(x - s * .72, 1.55, (z0 + z1) / 2); snd.rattle(0, 1); lift = 0; arms({ g: d.g, ...pairs(s, { p: V(-s * .034, 1.42, -.3), n: V(-s, 0, 0) }, { p: V(-s * .064, 1.02, -.765), n: V(-s, 0, 0), pose: 'tut', hold: 1 }) }); await fly(P, V(x, 1.35, (z0 + z1) / 2 - .1), .22); const b = masher('Hızlı bas: kapı sıkışmış!'); let v = 0, n = 0, last = t, bump = 0; const pc = F.close; F.close = .4; need *= soft('pry' + k); F.pryk = 'pry' + k;
  await until(() => { const dt = t - last; last = t; const q = b._n - n; n = b._n; if (q) { bump = 1; snd.pound(1, 0, .8); snd.rattle(0, .6); cam.shake = calm ? 0 : .035; } bump = Math.max(0, bump - dt * 6); lift = .05 * (1 - bump); v = clamp(v + q / need - dt * .12, 0, 1); d.g.rotation.y = d.dir * (.1 * v + .05 * bump); cam.pos.lerpVectors(P, V(x, 1.55, P.z), .3 * bump); b.firstElementChild.style.transform = `scaleX(${v})`; W.refresh(); return v >= 1; });
  b.hidden = true; b.className = ''; F.close = pc; F.pryk = null; ease['pry' + k] = 0; lift = 0; el.off(6); snd.crash(.9, 0); snd.slam(1); cam.shake = calm ? 0 : .06; W.setInner(k, true, false, 14);
}
export function clearUI() { $('hide').className = ''; ch.replaceChildren(); sub.textContent = ''; $('toast').style.opacity = 0; cam.deep = 0; cam.back = false; for (const i of ['timer', 'hold', 'hide', 'phone', 'mute', 'skip', 'back']) $(i).hidden = true; $('red').style.opacity = 0; $('dread').style.opacity = 0; snd.focus = 0; $('cap').style.opacity = 0; goal(''); count(''); hid.on = false; }

// ---------- Döngü
function tick(dt) {
  t += dt; for (const w of waiters.slice()) { if (!waiters.includes(w)) continue; if (w.fn()) { const i = waiters.indexOf(w); if (i >= 0) { waiters.splice(i, 1); w.res(); } } }
  const T = cam.turn, m = cam.move, ease = k => k * k * (3 - 2 * k);
  if (keys.ArrowLeft) look(380 * dt, 0); if (keys.ArrowRight) look(-380 * dt, 0); if (keys.ArrowUp) look(0, 200 * dt); if (keys.ArrowDown) look(0, -200 * dt);
  if (T) { T.k = Math.min(1, T.k + dt / T.s); const e = ease(T.k); cam.yaw = T.y0 + (T.y1 - T.y0) * e; cam.pitch = T.p0 + (T.p1 - T.p0) * e; if (T.k >= 1) cam.turn = null; }
  let bob = 0;
  if (m) { m.k = Math.min(1, m.k + dt / m.s); cam.pos.lerpVectors(m.a, m.b, ease(m.k)); if (m.k >= 1) cam.move = null; } else { bob = walkStep(dt); if (!F.dread && can()) { const c = creep(), f = 76 - 14 * (1 - c) * 2; cam.fov += (f - cam.fov) * Math.min(1, dt * 1.6); $('dread').style.opacity = (1 - c) * 1.3; } }
  if (cam.lim && !cam.turn) { cam.yaw = clamp(cam.yaw, cam.by - cam.lim[0], cam.by + cam.lim[0]); cam.pitch = clamp(cam.pitch, cam.bp - cam.lim[1], cam.bp + cam.lim[1]); }
  cam.shake *= Math.exp(-dt * 5); const j = cam.shake; camera.position.copy(cam.pos); camera.position.y += bob + (calm ? 0 : Math.sin(t * 1.3) * .004) - cam.deep; { const run = !!F.chase && F.go && !over; $('back').hidden = !run || !can(); cam.bk += ((run && cam.back && can() ? 1 : 0) - cam.bk) * Math.min(1, dt * 14); if (cam.bk < .002) cam.bk = 0; } camera.rotation.set(cam.pitch + (Math.random() - .5) * j, cam.yaw + cam.bk * Math.PI + (Math.random() - .5) * j, 0);
  if (camera.fov !== cam.fov) { camera.fov = cam.fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); light.update(dt, t, cam);
  W.adapt += ((!W.power && !pl.on ? 1 : hid.spot ? .8 : 0) - W.adapt) * Math.min(1, dt * .6);
  pl.intensity += ((pl.on && F.go ? 13 * (F.close || light.k * (hand.kT ? .72 : 1)) : 0) - pl.intensity) * Math.min(1, dt * (pl.on ? 7 : 26)); pl.shadow.autoUpdate = pl.intensity > .5; W.moonTo(cam.pos); stealth(dt); G.tick?.(dt);
  held.visible = !!F.go && !over && !hid.spot && hand.has && $('phone').hidden; hand.k += (hand.kT - hand.k) * Math.min(1, dt * 7);
  // Biri konuşurken ya da sağ el başka işteyken saat aşağı iner, yazının önünü kapatmaz
  { const c = hand.clock, k = hand.k, busy = el.R.want || el.R.k > .05; hand.low += ((hand.kT ? 0 : busy ? 3 : sub.textContent || !$('hold').hidden || ch.childElementCount ? 1 : 0) - hand.low) * Math.min(1, dt * 6); c.position.set(.082 - .078 * k, -.118 + .1 * k - .125 * hand.low + (cam.move && !hand.kT ? -.02 : bob * .5), -.3 + .05 * k); c.rotation.set(-.35 + .3 * k, -.18 * (1 - k), .06 * (1 - k)); const lm = pl.on ? 1 : .3 + .45 * W.power * W.flick; if (Math.abs(lm - hand.lum) > .012) { hand.lum += (lm - hand.lum) * Math.min(1, dt * 8); for (const [m, q] of hand.ms) m.color.copy(q).multiplyScalar(hand.lum); } }
  el.update(dt, over || cam.deep > 0 || !$('phone').hidden, calm);
  man.update(dt, t); riza.update(dt, t); nevin.update(dt, t); W.update(dt, t); snd.update(dt, t, { open: false, tv: W.radioOn ? loc(RAD) : [0, 0], fuzz: F.fuzz, loud: F.loud, tap: F.water ? loc(TUB) : [0, 0] }); ambience();
}
const RAD = V(6.1, 1, 5.2), TUB = V(-5.7, .6, 19.6);
// Yer yüzünden ses şiddeti ve yönü; duvar arkası kısılır
export function loc(p) { seg.copy(p).applyMatrix4(camera.matrixWorldInverse); const d = Math.hypot(seg.x, seg.z), q = room(p) === room(cam.pos) ? 1 : .42; return [q / (1 + d * d * .11), clamp(seg.x / (d + .8), -.9, .9)]; }

// ---------- Binanın sesleri: horlama, öksürük, boru, tekerlek
const MUR = ['Uyuyor musun?', 'Kıpırdama.', 'Seni saydım.', 'Gözünü kapat.', 'Bir kişi fazla.', 'Kim konuştu?'];
const amb = { n: 8, s: 3, tk: 0, h: 0 }, HAUNT = [['w', V(-5.7, 1, 19.5), (p, v) => { for (let i = 0; i < 4; i++) later(i * .7, () => snd.drip(p, .34 * v)); }], ['w', V(-4, 1.4, 16), (p, v) => snd.pipe(p, .32 * v)], ['l', V(4, 1, 19), (p, v) => { snd.creak(p, .13 * v, 9); snd.hanger(p, .4 * v); }], ['s', V(1.7, .9, 5.3), (p, v) => snd.piano(p, .5 * v)], ['s', V(3, .5, 2.3), (p, v) => snd.chair(p)], ['h', V(0, .3, 14), (p, v) => snd.wheel(p, .5 * v)], ['h', V(0, 0, 18), (p, v) => { for (let i = 0; i < 4; i++) later(i * .62, () => snd.slipper(.5 * v, p)); }], ['h', V(0, 1, 0), (p, v) => snd.window(p, .7 * v)], ['', V(0, 3, 9), () => snd.above(.45)], ['', V(0, -1, 16), p => snd.groan(p, .2)], ['A', V(-5, 1, 6), (p, v) => snd.cough(p, .7 * v)], ...[['A', -4, 7.5], ['B', 4, 9], ['C', -4, 12.5], ['D', 4, 14]].map(([r, x, z]) => [r, V(x, 1.5, z), (p, v) => F.mute || snd.talk(MUR[Math.random() * MUR.length | 0], p, .75 * v)]), ['C', V(-5, 1, 12), (p, v) => snd.cough(p, .7 * v)], ['h', V(-1, 2.7, 9), (p, v) => snd.pipe(p, .3 * v)], ['', V(1, 2, 7), (p, v) => snd.mice(p, .3 * v)]];
function ambience() {
  if (over || !F.go) return; for (const k of ['n', 's', 'h']) if (amb[k] > t + 90) amb[k] = t + 4;
  if (W.clockOn && Math.floor(W.clock) !== amb.tk) { amb.tk = Math.floor(W.clock); const [v, p] = loc(V(-1.1, 2.2, 3.45)); snd.tick(.2 * v, p, amb.tk % 2); if (hand.has && !hid.spot && !F.busy) snd.tick(.03, .3, amb.tk % 2); }
  if (t > amb.s && !F.nosnore) { amb.s = t + 1.1 + Math.random(); let b = null, d = 1e9; for (const x of W.beds) if (x.on && !x.still) { const q = Math.hypot(x.c.x - cam.pos.x, x.c.z - cam.pos.z) * (.6 + Math.random() * .8); if (q < d) { d = q; b = x; } } if (b) { const [v, p] = loc(b.c); snd.snore(p, Math.min(.5, v * .55), b.k === 'f'); } }
  if (hid.lock || F.quiet) return; if (t > amb.h && W.power && Math.random() < .5) { snd.tube(.1); } if (t > amb.h) amb.h = t + 3 + Math.random() * 5;
  if (t > amb.n && !F.busy) { amb.n = t + (12 - 6 * snd.tension) * (.65 + Math.random() * .7); const me = room(cam.pos), L = HAUNT.filter(h => (h[0] !== me || h[0] === 'h') && h !== amb.last && Math.hypot(h[1].x - cam.pos.x, h[1].z - cam.pos.z) > 3), h = amb.last = L[Math.random() * L.length | 0], [v, p] = loc(h[1]); h[2](p, Math.max(.55, v * 1.9)); if (Math.random() < .2 && W.power) flicker(3); }
}
let last = 0, slow = 0, frames = 0;
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || 0); const raw = ms - last; last = ms; if (game.pause || halt) return;
  tick(dt); spots(); renderer.render(W.scene, camera);
  if (raw < 130 && ++frames > 40) { slow = slow * .95 + raw * .05; if (slow > 42 && ratio > 1) { ratio = Math.max(1, ratio * .85); slow = 18; frames = 0; resize(); } } // yavaş telefonda çözünürlüğü düşür
}
// Test için: game.ff(sn) zamanı ileri sarar, arayüzü de günceller
export const game = window.game = { get S() { return S; }, F, W, man, riza, nevin, cam, hid, el, light, AY, pause, hold: pause, get halt() { return halt; }, N, ACT, HIDE, snd, stick, G, emit, put, route, nearest, hint, room, look, can, pl, hand, get goalNode() { return goalNode; }, get t() { return t; }, get over() { return over; }, pause: false, info: renderer.info, ui: spots, render() { spots(); renderer.render(W.scene, camera); }, kapat() { halt = true; renderer.dispose(); renderer.forceContextLoss(); }, async ff(s) { for (let i = 0; i < s * 20; i++) { tick(.05); for (let k = 0; k < 6; k++) await null; } spots(); } };
// Açılışta her malzeme ve doku bir kez hazırlanır, oyun sırasında takılma olmaz
export async function warm() {
  const off = [], cull = []; W.scene.traverse(o => { if (!o.visible) { off.push(o); o.visible = true; } if (o.isMesh && o.frustumCulled) { cull.push(o); o.frustumCulled = false; } });
  const back = () => { off.forEach(o => { o.visible = false; }); }; back(); try { await renderer.compileAsync(W.scene, camera); } catch {}
  off.forEach(o => { o.visible = true; }); W.refresh(); renderer.render(W.scene, camera); back(); cull.forEach(o => { o.frustumCulled = true; }); W.refresh(); if (!menu) requestAnimationFrame(frame);
}
export const dondur = () => requestAnimationFrame(frame);
