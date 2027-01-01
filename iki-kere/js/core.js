// Oyun çekirdeği: görüntü, serbest yürüme, arayüz, saklanma, kapı boğuşması. Hikâye bolum1.js içinde.
import * as THREE from 'three';
import { t as tr, cevir as ceviri, saat, dilTest, tus } from './dil.js';
import { menu, cikis, ayarAdi, sesDugmesi } from './kopru.js';
import { buildWorld, room } from './world.js';
import { buildPerson, buildCrowd } from './people.js';
import { buildSound } from './sound.js';
import { buildArms } from './el.js';
import { korku } from './korku.js';

export { THREE, room };
export const $ = id => document.getElementById(id), stage = $('stage'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp;
// Ayarlar: bakış hızı, parlaklık, titreşim
export const AY = { look: 1, light: 1, vib: 1 }; try { Object.assign(AY, JSON.parse(localStorage.getItem(ayarAdi('iki-ayar')))); } catch {}

// ---------- Görüntü
export const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; const expo = () => { renderer.toneMappingExposure = 1.45 * [.78, 1, 1.45][AY.light]; }; expo(); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
export const W = buildWorld(), anne = buildPerson(W.scene, { kind: 'anne', scale: .92 }), baba = buildPerson(W.scene, { kind: 'baba', scale: .98 }), cin = buildPerson(W.scene, { kind: 'anne', scale: .92, back: true }), yenge = buildPerson(W.scene, { kind: 'yenge', scale: 1.06, evil: 1, back: true }), crowd = buildCrowd(W.scene, 16), snd = buildSound();
export let man = yenge; export const cast = m => { man = m; return m; }; // o an sahnenin korkutanı
export const EY = 1.14; // çocuk boyu
export const camera = new THREE.PerspectiveCamera(76, .5, .05, 60); camera.rotation.order = 'YXZ'; W.scene.add(camera);
// Çocuğun elleri. kollar: her karede yerine konan bütün kollar (2. bölüm babanın ve onun ellerini de ekler)
export const el = buildArms(W.scene, camera, { skin: 0xc08a68, sleeve: '#4f6f80', rib: '#3b5563' }), kollar = [el]; export const ufak = (E, k) => { for (const a of [E.R, E.L]) { a.H.h.scale.setScalar(k); a.fore.scale.set(k, 1, k); } }; ufak(el, .84);
// Gemici feneri: elde taşınan sıcak ışık
export const pl = new THREE.SpotLight(0xffb566, 0, 13, .82, 1, .95); pl.position.set(.1, -.06, .12); pl.target.position.set(0, -.1, -3); pl.castShadow = true; pl.shadow.mapSize.set(512, 512); pl.shadow.camera.near = .3; pl.shadow.bias = -.003; pl.shadow.normalBias = .02; camera.add(pl, pl.target);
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
const n = (x, z, look, ...to) => ({ p: V(x, EY, z), look: look && V(...look), to });
export const N = {
  h0: n(0, .95, [0, 1.1, 0], 'h1', 'y0'), h1: n(0, 1.95, null, 'h0', 'h2', 'kk', 'ok'), h2: n(0, 3.8, null, 'h1', 'h3'), h3: n(0, 5.5, null, 'h2', 'ek', 'ck'),
  ok: n(.72, 1.95, null, 'h1', 'o1'), o1: n(1.75, 1.95, null, 'ok', 'o2'), o2: n(2.3, 1.2, [3.6, .5, 2], 'o1'),
  kk: n(-.72, 1.45, null, 'h1', 'k1'), k1: n(-1.75, 1.5, [-3.6, .8, 2.8], 'kk'), ek: n(-.72, 5.35, null, 'h3', 'e1'), e1: n(-1.75, 5.3, [-3.4, 1, 5.7], 'ek', 'e2', 'e3'),
  ck: n(.72, 5.65, null, 'h3', 'c1'), c1: n(1.75, 5.65, [1.1, .9, 5.65], 'ck', 'c2'), c2: n(3.2, 5.55, null, 'c1', 'c3', 'c4', 'c5'), c3: n(4.85, 5.72, [5.6, 1.35, 5.85], 'c2', 'c4', 'c5'), c4: n(3.4, 5.72, [3.5, .5, 6.7], 'c2', 'c3', 'c5'), c5: n(3.5, 5.2, [3.4, .75, 4.5], 'c2', 'c3', 'c4'),
  y0: n(0, -1, [0, 1, 0], 'h0', 'y1'), y1: n(-.6, -4.4, null, 'y0', 'y2'), y2: n(-.4, -7.8, null, 'y1', 'y3'), y3: n(-.6, -11.6, null, 'y2', 'y4', 'yd'), yd: n(-3.5, -11.9, [-4.9, .3, -12.4], 'y3'), y4: n(0, -16, null, 'y3', 'y5'), y5: n(0, -19, [0, 1, -20], 'y4', 'b0'),
  // 2. bölüm: büyüklerin odası ve ahırın içi
  e2: n(-4.15, 4.9, [-5.6, 1.4, 5.25], 'e1'), e3: n(-2.05, 6.05, [-2.05, .4, 6.8], 'e1'), b0: n(0, -20.55, [0, 1.1, -23], 'y5', 'b1', 'g1'), b1: n(-2.62, -20.75, null, 'b0', 'b2'), b2: n(-2.6, -22.8, [0, 1.2, -22.9], 'b1', 'g0'), g0: n(-1.25, -24.75, [-1.25, 1.2, -25.7], 'g1', 'b2'), g1: n(0, -24.75, [0, 1.2, -25.7], 'g0', 'g2', 'b0'), g2: n(1.25, -24.75, [1.25, 1.2, -25.7], 'g1'),
};
export const F = {}, ACT = []; // o an açık olan bayraklar ve etkileşimler
export const HIDE = {}; // bolum1.js doldurur
snd.onbeat = v => { if (!calm && AY.vib && !snd.muted && v > .5 && navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.([24, 170, 16]); } catch {} };
snd.onhit = v => { if (!calm && AY.vib && !snd.muted && navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.([70, 40, 180 * Math.min(1, v) | 0]); } catch {} };
export const near2 = (p, d) => Math.hypot(p.x - cam.pos.x, p.z - cam.pos.z) < d;
export const facing = (p, c) => { const x = p.x - cam.pos.x, z = p.z - cam.pos.z, l = Math.hypot(x, z) || 1; return (-Math.sin(cam.yaw) * x - Math.cos(cam.yaw) * z) / l > c; };

// ---------- Eldeki bekçi saati
export const held = new THREE.Group(); camera.add(held); held.visible = false; export const hand = { k: 0, has: false };
{ const c = W.lantern(); c.scale.setScalar(.95); held.add(c); hand.lamp = c; held.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = false; if (m.material.isMeshStandardMaterial && !m.material.transparent) m.material = new THREE.MeshStandardMaterial({ color: m.material.color, roughness: m.material.roughness, metalness: .2, emissive: m.material.color, emissiveIntensity: .16 }); }); }

// ---------- Kamera
export const cam = { ey: 0, pos: V(0, 1.14, 3), yaw: 0, pitch: 0, by: 0, bp: 0, lim: null, move: null, turn: null, shake: 0, fov: 76, back: false, bk: 0 };
export const aim = (from, to) => { const d = to.clone().sub(from); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; };
export const near = (a, b) => b + Math.atan2(Math.sin(a - b), Math.cos(a - b)); // a'yı b'ye en yakın tura getir
export function turnTo(look, s = .7) { const [y, p] = aim(cam.move ? cam.move.b : cam.pos, look); cam.turn = { y0: cam.yaw, p0: cam.pitch, y1: near(y, cam.yaw), p1: p, k: 0, s }; }
export function fly(p, look, s = .9) { cam.move = { a: cam.pos.clone(), b: p.clone(), k: 0, s, soft: true }; if (look) turnTo(look, s); return until(() => !cam.move); }
export function put(node) { cam.pos.copy(N[node].p); cam.move = cam.turn = null; [cam.yaw, cam.pitch] = aim(cam.pos, N[node].look || V(0, 1.2, 0)); cam.lim = null; vel.set(0, 0, 0); }
export const at = (node, d = .95) => until(() => can() && near2(N[node].p, d) && room(N[node].p) === room(cam.pos));
// Serbest yürüme: çubuk ya da WASD, duvar ve eşyaya çarpar
export const stick = { x: 0, y: 0 }, vel = V(), R0 = .2; let stride = 0, foot = 0;
export const can = () => F.go && !F.busy && !hid.spot && !cam.move && !over;
function push(b, p = cam.pos, R0 = .2) { const x = clamp(p.x, b[0], b[1]), z = clamp(p.z, b[2], b[3]), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d >= R0) return; if (d > 1e-5) { p.x = x + dx / d * R0; p.z = z + dz / d * R0; } else { const o = [p.x - b[0], b[1] - p.x, p.z - b[2], b[3] - p.z], m = o.indexOf(Math.min(...o)); if (m === 0) p.x = b[0] - R0; if (m === 1) p.x = b[1] + R0; if (m === 2) p.z = b[2] - R0; if (m === 3) p.z = b[3] + R0; } }
// Korkulan yere yaklaştıkça adımlar ağırlaşır
const creep = () => { if (!F.creep || F.run) return 1; const q = room(F.creep) === room(cam.pos); return q ? .5 + .5 * clamp((Math.hypot(F.creep.x - cam.pos.x, F.creep.z - cam.pos.z) - 1.2) / 2.6, 0, 1) : 1; };
// ---------- Kapı kanadı: holden itilir, odadan çekilir. Açıyı oyuncunun gücü belirler; bırakınca kapı olduğu yerde kalır
// u: odaya doğru, w: menteşeden kola doğru. Kanat açısı 0 kapalı, 1.5 duvara dayalı
export const UP = V(0, 1, 0); const BOY = .88, KOL = .42, GOVDE = .235, eg = V(), en = V(), eu = V();
const kanat = k => { const d = W.idoor[k], x0 = (d.shut[0] + d.shut[1]) / 2; return { k, d, x0, s: Math.sign(x0), hz: d.shut[3] }; };
const cevir = (d, a) => { if ((d.ses = (d.ses || 0) + Math.abs(a - d.a)) > .15) { d.ses = 0; snd.creak(.1, .07 + .1 * snd.tension, 4); } d.a = d.t = a; d.g.rotation.y = d.dir * a; W.refresh(); };
// Oyuncunun eli: iterken avuç kapıda, çekerken kolda. Fener sağ eldeyse yalnız sol el kullanılır
// Sahnelerde bir kapı parçasına tutunan el. p ve n kapının kendi ölçüsünde
export const tutun = (a, g, p, n, up = UP, pose = 'tut', sp = 9) => el.on(a, q => { g.updateWorldMatrix(true, false); g.localToWorld(eg.copy(typeof p === 'function' ? p() : p)); el.to(q, eg, en.copy(n).transformDirection(g.matrixWorld), eu.copy(up).transformDirection(g.matrixWorld), pose); }, sp);
let ek = null; function elKapi(K, dt, cek, m = .5) {
  if (!K) { if (ek && (ek.bos += dt) > .16) { for (const [a, n] of ek.L) el.drop(a, 7, n); ek = null; } return; } if (ek && ek.k === K.k && ek.cek === cek) { ek.bos = 0; ek.m += (clamp(m, .3, .68) - ek.m) * Math.min(1, dt * 5); return; }
  if (ek) for (const [a, n] of ek.L) el.drop(a, 9, n); const E = ek = { k: K.k, cek, bos: 0, m: clamp(m, .3, .68), L: [] }, yan = cek ? K.s : -K.s, koy = (p, pose) => q => { K.d.g.updateWorldMatrix(true, false); K.d.g.localToWorld(eg.copy(p())); el.to(q, eg, en.set(yan, 0, 0).transformDirection(K.d.g.matrixWorld), UP, pose); }, P = V();
  const ekle = (a, f) => { el.on(a, f, 13); E.L.push([a, a.n]); }; if (cek) ekle(hand.has || K.s > 0 ? el.L : el.R, koy(() => P.set(yan * .064, 1, -.8), 'tut')); else { const sag = V(), sol = V(); ekle(el.L, koy(() => sol.set(yan * .03, 1.0, -E.m - K.s * .085), 'duz')); if (!hand.has) ekle(el.R, koy(() => sag.set(yan * .03, 1.06, -E.m + K.s * .085), 'duz')); }
}
function kanatlar(dt, ox, oz) {
  let iten = null, im = 0; for (const k in W.idoor) {
    const K = kanat(k), { d, x0, s, hz } = K, p = cam.pos; let u = (p.x - x0) * s, w = hz - p.z; if (Math.abs(u) > 1.5 || w < -.5 || w > 1.5) continue; const u0 = (ox - x0) * s, w0 = hz - oz, serbest = !F.jam && F.locked !== k && Math.abs(d.t - d.a) < .02;
    const uzak = (a, x, y) => y * Math.sin(a) - x * Math.cos(a), e0 = uzak(d.a, u0, w0), e1 = uzak(d.a, u, w), m = u * Math.sin(d.a) + w * Math.cos(d.a), hiz = (Math.abs(e0) - Math.abs(e1)) / dt; // e > 0: hol tarafı
    if (serbest && m > .04 && m < BOY + .12 && hiz > .12) {
      if (e0 > 0 && e1 < KOL && d.a < 1.44) { // it: kanat kol boyu önde gider
        const r = Math.hypot(u, w), son = Math.min(1.5, Math.atan2(u, w) + Math.asin(Math.min(1, KOL / r))), guc = (F.run ? 5 : d.a < .2 ? .5 : 1.35) * clamp(hiz / 1.1, .35, 1); if (d.a < .01) snd.latch(0, .6); iten = K; im = m;
        if (son > d.a) cevir(d, Math.min(son, d.a + guc * dt)); const sinir = Math.min(KOL, e0), n0 = uzak(d.a, u0, w0), n1 = uzak(d.a, u, w); if (n1 < sinir && n0 > n1) { const f = Math.min(1, (sinir - n1) / (n0 - n1)); u += (u0 - u) * f; w += (w0 - w) * f; } if (d.a > 1.2) { d.t = 1.5; d.sp = 1.4; }
      } else if (e0 < 0 && e1 > -.5 && d.a < 1) { F.cek = { k, u: u0, w: w0, a: d.a, bos: 0 }; if (!F.cekti) { F.cekti = 1; if (!S.cekti) { S.cekti = 1; toast('Kapı sana doğru açılıyor: çubuğu geri çek'); } } snd.latch(0, .6); vel.set(0, 0, 0); p.x = ox; p.z = oz; return; }
    }
    // Gövde hiçbir açıda kanadın içine giremez
    const sa = Math.sin(d.a), ca = Math.cos(d.a), q = clamp(u * sa + w * ca, 0, BOY), dx = u - q * sa, dy = w - q * ca, r = Math.hypot(dx, dy); if (r < GOVDE && r > 1e-4) { u += dx / r * (GOVDE - r); w += dy / r * (GOVDE - r); } p.x = x0 + s * u; p.z = hz - w;
  }
  elKapi(iten, dt, false, im);
}
// Çek: el kolda, kanat açıldıkça bir adım geri ve yana çekilirsin
function cekis(dt, x, y) {
  const C = F.cek, K = kanat(C.k), { d, x0, s, hz } = K, g = Math.min(1, Math.hypot(x, y)), guc = g < .2 ? 0 : (y < -.2 ? 1.7 : .85) * (d.a < .18 ? .42 : 1) * (F.run ? 2.4 : 1) * g; C.bos = guc ? 0 : C.bos + dt; vel.set(0, 0, 0);
  const birak = () => { F.cek = null; elKapi(null, 1); }; if (F.jam || F.locked === C.k || C.bos > 1.2) return birak(); if (guc) cevir(d, d.a + guc * dt); elKapi(K, dt, true);
  const q = C.a > .72 ? 1 : clamp((d.a - C.a) / (.78 - C.a), 0, 1), e = q * q * (3 - 2 * q), k = Math.min(1, dt * 9); cam.pos.x += (x0 + s * (C.u + (.82 - C.u) * e) - cam.pos.x) * k; cam.pos.z += (hz - (C.w + (1.02 - C.w) * e) - cam.pos.z) * k;
  if (guc && !drag) { const b = clamp((d.a - .42) / .4, 0, 1), sa = Math.sin(d.a), ca = Math.cos(d.a), [yy, pp] = aim(cam.pos, V(x0 + s * (.74 * sa * (1 - b) - .2 * b), 1.02 + .06 * b, hz - .74 * ca * (1 - b) - .55 * b)), r = Math.min(1, dt * (b ? 3.6 : 5)); cam.yaw += (near(yy, cam.yaw) - cam.yaw) * r; cam.pitch += (pp - cam.pitch) * r; } if (d.a > 1.1) { d.t = 1.5; d.sp = 1.6; birak(); }
}
function walkStep(dt) {
  let x = stick.x + (keys.d || keys.D ? 1 : 0) - (keys.a || keys.A ? 1 : 0), y = stick.y + (keys.w || keys.W ? 1 : 0) - (keys.s || keys.S ? 1 : 0); if (!can()) x = y = 0; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  const kb = F.sneak && !stick.id && !stick.x && !stick.y && !keys.Shift ? .55 : 1, sp = (F.run ? 2.75 : 1.75) * (F.slow || 1) * creep() * kb, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), k = Math.min(1, dt * 9); vel.x += ((c * x - s * y) * sp - vel.x) * k; vel.z += ((-s * x - c * y) * sp - vel.z) * k;
  if (!can()) { F.cek = null; elKapi(null, dt); return 0; } const ox = cam.pos.x, oz = cam.pos.z; if (!F.cek) { cam.pos.x += vel.x * dt; cam.pos.z += vel.z * dt; }
  if (F.cek) cekis(dt, x, y); else kanatlar(dt, ox, oz);
  const extra = W.blocks(); for (let i = 0; i < 2; i++) { for (const b of W.solids) push(b); for (const b of extra) push(b); }
  const d = Math.hypot(cam.pos.x - ox, cam.pos.z - oz); stride += d; const L = F.run ? .85 : .56; if (stride > L) { stride -= L; foot ^= 1; const q = room(cam.pos); snd.step((F.run ? .95 : F.sneak ? .2 + .3 * Math.hypot(vel.x, vel.z) : .55), foot ? .12 : -.12, false, false, q === 'y' || q === 'b'); emit('step'); }
  cam.pos.y += (EY - cam.pos.y) * Math.min(1, dt * 6); return calm ? 0 : Math.sin(stride / L * Math.PI) * .026 * Math.min(1, d / dt / 1.2 || 0);
}
export function limit(y, p) { const T = cam.turn; cam.lim = [y, p]; cam.by = T ? T.y1 : cam.yaw; cam.bp = T ? T.p1 : cam.pitch; }

// ---------- Arayüz
// Öbür parmak çubuktayken tarayıcı "click" üretmez; bu yüzden parmak kalkınca çalışır. detail 0: klavye ve test
export function press(b, fn) { b.onpointerup = e => { const r = b.getBoundingClientRect(); if (e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12) fn(); }; b.onclick = e => { if (!e.detail) fn(); }; }
export const goalEl = $('goal'), sub = $('sub'), ch = $('choices'); let goalNode = null, skip = 0;
let hintT = 0; export function goal(text, node = null) { goalEl.textContent = tr(text); if (node !== goalNode) hintT = t + 9; goalNode = node; }
export function toast(s, c = '') { const e = $('toast'); e.textContent = tr(s); e.className = c; e.style.opacity = 1; const n = toast.n = (toast.n || 0) + 1; wait(4).then(() => { if (toast.n === n) e.style.opacity = 0; }); }
export const count = s => { $('cnt').textContent = s; };
const at0 = m => () => m().g.visible ? m().g.position : null; // kim konuşuyor: altyazı rengi, ses, ağız
export const VOICE = { anne: { c: 'anne', k: 'anne', m: () => anne, p: at0(() => anne) }, baba: { c: 'baba', k: 'baba', m: () => baba, p: at0(() => baba) }, ses: { c: 'ses', k: 'ses', m: () => cin, p: () => F.from || (cin.g.visible ? cin.g.position : null), v: 1.1 } };
export async function say(text, who = 'man', hold = 0) { text = tr(text);
  const V0 = VOICE[who]; sub.className = V0 ? V0.c : who; sub.textContent = text; const d = Math.max(1.7, .7 + text.length * .058) + hold, tk = Math.min(d - .5, text.length * .055); if (V0) { const [q, a] = V0.p() ? loc(V0.p()) : [1, 0]; snd.talk(text, a, Math.min(1.1, .45 + q * .75) * (V0.v || 1), V0.k, 0, q > .3); V0.m()?.g.visible && (V0.m().talk = tk); }
  const s = skip, t0 = t; await until(() => t > t0 + d || (skip > s && t > t0 + .35)); if (sub.textContent === text) sub.textContent = '';
}
export function choose(list, time = 0) {
  return new Promise(res => {
    let done = false; const end = t + time; ch.replaceChildren(); $('timer').hidden = !time;
    const pick = i => { if (done) return; done = true; ch.replaceChildren(); $('timer').hidden = true; until(() => true).then(() => res(i)); };
    list.forEach((x, i) => { const b = document.createElement('button'); b.textContent = tr(x); press(b, () => { snd.click(); pick(i); }); ch.append(b); });
    if (time) until(() => { $('timer').firstElementChild.style.transform = `scaleX(${clamp((end - t) / time, 0, 1)})`; return done || t > end; }).then(() => pick(-1));
  });
}
export function phone(html, buttons, paper) {
  const d = document.querySelector('.dev'); d.classList.toggle('paper', !!paper); const p = $('ph'); p.innerHTML = html; ceviri(p); $('phone').hidden = false; F.busy = true; until(() => true).then(() => { d.scrollTop = 0; });
  return new Promise(res => buttons.forEach((x, i) => { const b = document.createElement('button'); b.textContent = tr(x); press(b, () => { if ($('phone').hidden) return; $('phone').hidden = true; F.busy = false; snd.click(); until(() => true).then(() => res(i)); }); p.append(b); if (paper) { const L = [...p.querySelectorAll('p')]; b.hidden = true; L.forEach(x => x.classList.add('ink')); (async () => { await wait(.5); for (const x of L) { x.classList.add('in'); snd.low(); await wait(x.querySelector('svg') ? .5 : .7 + x.textContent.length * .045); } b.hidden = false; })(); } }));
}
export function holder(label) { const b = $('hold'); b.hidden = false; b._on = false; b.className = ''; b.lastElementChild.textContent = tr(label); b.firstElementChild.style.transform = 'scaleX(0)'; b.onpointerdown = e => { b._on = true; b.setPointerCapture?.(e.pointerId); }; b.onpointerup = b.onpointercancel = () => b._on = false; b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); b._on = true; } }; b.onkeyup = b.onblur = () => b._on = false; b._set = x => b._on = x; return b; }
// Hızlı basma: her dokunuş sayılır
export function masher(label) { const b = holder(label); b.className = 'mash'; b._n = 0; b.onkeydown = null; b.onpointerdown = e => { b._n++; b._on = true; b.setPointerCapture?.(e.pointerId); }; b._set = x => { if (x && !b._on) b._n++; b._on = x; }; return b; }
export async function dread(label, need, { to, look, tick, slip, track, at = [], fov = 15 } = {}) {
  F.busy = true; F.dread = true; endStick(); await until(() => !cam.move); cam.turn = null; cam.lim = null; const p0 = cam.pos.clone(), y0 = cam.yaw, q0 = cam.pitch, end = to || p0, [ya, q1] = look ? aim(end, look) : [y0, q0], y1 = near(ya, y0), f0 = cam.fov, T0 = snd.tension, b = holder(label), left = at.slice(); let v = 0, last = t, br = t + .8, was = false; snd.duck(.5, .3); snd.breath(true, .8);
  await until(() => {
    const dt = t - last; last = t; if (slip && was && !b._on && v > need * .12 && v < need) slip(); was = b._on; v = clamp(v + (b._on ? dt * (1.12 - .42 * v / need) : -dt * .45), 0, need); const k = v / need, e = k * k * (3 - 2 * k); snd.focus = .35 + .65 * k; snd.tension = Math.max(T0, .55 + .45 * k); snd.strings = .16 + .85 * k * k; $('dread').style.opacity = .25 + .55 * k; cam.fov = f0 - fov * e; cam.shake = Math.max(cam.shake, calm ? 0 : .0045 * k);
    cam.pos.lerpVectors(p0, end, e); if (track) { const [a, q] = aim(cam.pos, look), m = Math.min(1, k * 2.2), g = m * m * (3 - 2 * m); cam.yaw = y0 + (near(a, y0) - y0) * g; cam.pitch = q0 + (q - q0) * g; } else { cam.yaw = y0 + (y1 - y0) * e; cam.pitch = q0 + (q1 - q0) * e; } if (t > br) { br = t + 2.3 - 1.1 * k; snd.scared(.35 + .55 * k); } while (left.length && k >= left[0][0]) left.shift()[1](); tick?.(e, k); b.firstElementChild.style.transform = `scaleX(${k})`; return k >= 1;
  });
  b.hidden = true; F.dread = false; snd.focus = 0; snd.strings = 0; cam.fov = f0; $('dread').style.opacity = 0;
}
export const fade = async (v, s = .5) => { const e = $('fade'), a = +e.style.opacity || 0, t0 = t; await until(() => { const k = clamp((t - t0) / s, 0, 1); e.style.opacity = a + (v - a) * k; return k >= 1; }); };
export function card(html, solid, son) { const c = $('card'); c.hidden = false; c.className = solid ? 'solid' : ''; $('cardin').innerHTML = html; ceviri($('cardin')); cikis($('cardin'), son); return c; }

// Eylem düğmeleri, eşya işaretleri ve ipucu oku
const pool = [], pv = V(); let actKey = '', edgeP = null;
const reach = a => (!a.r || a.r === room(cam.pos)) && near2(a.p, a.d) && (facing(a.p, .35) || near2(a.p, .6));
function route(a, b) { if (a === b) return b; const q = [[a]], seen = { [a]: 1 }; while (q.length) { const p = q.shift(), l = p.at(-1); if (l === b) return p[1]; for (const n of N[l].to) if (!seen[n]) { seen[n] = 1; q.push([...p, n]); } } }
function nearest() { const q = room(cam.pos); let b = 'h1', d = 99; for (const k in N) if (room(N[k].p) === q) { const e = Math.hypot(N[k].p.x - cam.pos.x, N[k].p.z - cam.pos.z); if (e < d) { d = e; b = k; } } return b; }
function hint() { if (!goalNode) return null; const q = room(cam.pos); if (room(N[goalNode].p) === q) return (ACT.find(a => a.go && a.r === q && a.on() && !String(a.go).startsWith('pick')) || N[goalNode]).p; const a = nearest(), n = route(a, goalNode); return near2(N[a].p, .8) || room(N[n].p) === q ? N[n].p : N[a].p; }
function spots() {
  const ok = can(), w = stage.clientWidth, h = stage.clientHeight, q = room(cam.pos), marks = []; $('row').hidden = !ok; if (!ok && stick.id != null) endStick(); if (ok && tut && stick.id == null) geriTut();
  const yuz = p => { const x = p.x - cam.pos.x, z = p.z - cam.pos.z; return (-Math.sin(cam.yaw) * x - Math.cos(cam.yaw) * z) / (Math.hypot(x, z) || 1); }, izler = ok ? ACT.filter(a => a.iz && a.on() && reach(a)).sort((a, b) => yuz(b.p) - yuz(a.p)) : []; // yan yana iki tuhaflık varsa baktığın
  const acts = ok ? ACT.filter(a => a.on() && reach(a) && (!a.iz || a === izler[0])).sort((a, b) => !!a.go - !!b.go) : [], lab = a => typeof a.l === 'function' ? a.l() : a.l, key = acts.map(a => lab(a) + (a.k || '')).join('|');
  if (key !== actKey) { actKey = key; $('acts').replaceChildren(...acts.map(a => { const b = document.createElement('button'); b.textContent = tr(lab(a)); if (a.go) b.className = 'goal'; press(b, () => { if (!can() || !a.on()) return; a.do ? a.do() : (snd.click(), emit(a.go)); }); return b; })); }
  if (ok) for (const a of ACT) if (!a.mute && a.on() && (a.r === q || (!a.r && near2(a.p, 2))) && (a.go || near2(a.p, a.iz ? 3.4 : 2.6))) marks.push([a.p, !!a.go, 0, a.iz]);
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
let tut = null; const birak = e => { if (tut && e.pointerId === tut.pointerId) tut = null; }; addEventListener('pointermove', e => { if (tut && e.pointerId === tut.pointerId) { tut.clientX = e.clientX; tut.clientY = e.clientY; } }, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, birak, true);
function geriTut() { stick.id = tut.pointerId; try { sb.setPointerCapture(tut.pointerId); } catch {} mv(tut); }
const mv = e => { if (e.pointerId !== stick.id) return; const b = sb.getBoundingClientRect(), R = b.width * .36; let x = e.clientX - b.x - b.width / 2, y = e.clientY - b.y - b.height / 2; const m = Math.hypot(x, y); if (m > R) { x *= R / m; y *= R / m; } kn.style.transform = `translate(${x}px,${y}px)`; const f = v => Math.abs(v) < .12 ? 0 : v; stick.x = f(x / R); stick.y = f(-y / R); };
sb.addEventListener('pointerdown', e => { tut = { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY }; stick.id = e.pointerId; sb.setPointerCapture(e.pointerId); mv(e); }); sb.addEventListener('pointermove', mv); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) sb.addEventListener(n, e => e.pointerId === stick.id && endStick());

// Dokunma
let drag = null;
$('c').addEventListener('pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0 }; $('c').setPointerCapture(e.pointerId); });
$('c').addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.d += Math.abs(dx) + Math.abs(dy); if (drag.d > 6) { if (!cam.move) cam.turn = null; look(dx, dy); } });
for (const n of ['pointerup', 'pointercancel']) $('c').addEventListener(n, e => { if (!drag || e.pointerId !== drag.id) return; if (drag.d < 8) skip++; drag = null; });
function look(dx, dy) { const k = 2.5 * [.62, 1, 1.5][AY.look] / stage.clientWidth; cam.yaw -= dx * k; cam.pitch = clamp(cam.pitch - dy * k, -1.1, .9); }
const keys = {}; addEventListener('keydown', e => { keys[tus(e)] = 1; if (e.key === ' ' && hid.spot) { e.preventDefault(); hid.on = true; } if (e.key === ' ' && !$('hold').hidden && !e.repeat && document.activeElement !== $('hold')) { e.preventDefault(); $('hold')._set?.(true); } if (/^q$/i.test(tus(e))) cam.back = true; if (/^[1-3]$/.test(e.key)) ch.children[e.key - 1]?.click(); if (e.key === 'e' || e.key === 'E') $('acts').lastElementChild?.click(); }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; }); addEventListener('keyup', e => { keys[tus(e)] = 0; if (e.key === ' ') { hid.on = false; $('hold')._set?.(false); } if (/^q$/i.test(tus(e))) cam.back = false; });
{ const b = $('back'); b.onpointerdown = e => { cam.back = true; b.className = 'on'; b.setPointerCapture?.(e.pointerId); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { cam.back = false; b.className = ''; }; }
sesDugmesi($('snd'), snd, AY); cikis($('pause'));
export { endStick };

// ---------- Duraklatma ve ayarlar. Sayfa arkaya alınınca oyun kendiliğinden durur
let halt = false;
function drawPause() {
  $('pgoal').textContent = goalEl.textContent ? tr('Sıradaki iş: ' + goalEl.textContent) : '';
  $('pset').replaceChildren(...[['look', 'Bakış hızı', ['Yavaş', 'Normal', 'Hızlı']], ['light', 'Parlaklık', ['Koyu', 'Normal', 'Aydınlık']], ['vib', 'Titreşim', ['Kapalı', 'Açık']]].map(([k, l, o]) => { const d = document.createElement('div'), s = document.createElement('span'), g = document.createElement('div'); d.className = 'set'; s.textContent = tr(l); g.className = 'seg'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', tr(l)); o.forEach((x, i) => { const b = document.createElement('button'); b.textContent = tr(x); b.setAttribute('aria-pressed', AY[k] === i); b.onclick = () => { AY[k] = i; expo(); try { localStorage.setItem(ayarAdi('iki-ayar'), JSON.stringify(AY)); } catch {} drawPause(); renderer.render(W.scene, camera); }; g.append(b); }); d.append(s, g); return d; }));
}
function pause(v) { if (v === halt || (v && (!F.go || over || !$('card').hidden))) return; halt = v; $('pause').hidden = !v; snd.hold(v); endStick(); tut = null; hid.on = false; cam.back = false; if ($('hold')._on) $('hold')._on = false; if (v) { drawPause(); $('pgo').focus?.({ preventScroll: true }); } }
$('pz').onclick = () => pause(true); $('pgo').onclick = () => pause(false); $('pnew').onclick = () => { pause(false); G.begin(G.fresh(), true); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); }); addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') pause(!halt); });

// ---------- Uyuyor gibi yapmak: göz kapalıyken görmezsin, açıkken yakalanırsın. air: sakinlik, noise: şüphe
export const hid = { spot: null, air: 1, noise: 0, on: false, gasp: 0, lock: false, lid: 0 };
{ const b = $('breath'); b.onpointerdown = e => { hid.on = true; b.setPointerCapture?.(e.pointerId); }; b.onpointerup = b.onpointercancel = () => hid.on = false; b.onclick = e => e.preventDefault(); }
press($('out'), () => { if (!hid.lock) leave(); });
export async function panic(text, sec) { const b = $('mute'); let hit = false; b.textContent = tr(text); b.hidden = false; press(b, () => { hit = true; }); const e = t + sec; await until(() => hit || t > e); b.hidden = true; return hit; }
export async function hide(k) { F.busy = true; hid.spot = k; hid.air = 1; hid.noise = 0; hid.on = false; const h = HIDE[k]; hand.has = false; h.breath ? snd.cloth(0, .5) : snd.springs(0, .7); $('out').textContent = tr('Çık'); h.enter?.(); $('breath').textContent = tr(h.breath ? 'Basılı tut: nefesini tut' : 'Basılı tut: gözlerini kapat'); await fly(h.p, h.look, 1.5); limit(.75, .4); $('hide').hidden = false; $('out').hidden = false; emit('hidden'); }
export async function leave() { const k = hid.spot; if (!k) return; hid.spot = null; $('hide').hidden = true; cam.lim = null; hid.on = false; hand.has = true; snd.cloth(0, .5); HIDE[k].exit?.(); await fly(N[HIDE[k].node].p, HIDE[k].look, 1.2); F.busy = false; F.go = true; emit('left'); }
function stealth(dt) {
  if (!hid.spot) { hid.lid += -hid.lid * Math.min(1, dt * 9); $('lids').style.opacity = hid.lid; return; }
  hid.gasp -= dt; const shut = hid.on && hid.gasp <= 0, eye = F.eye && hid.lock; const br = HIDE[hid.spot].breath; hid.lid += ((shut && !br ? 1 : 0) - hid.lid) * Math.min(1, dt * 16); $('lids').style.opacity = hid.lid; $('lids').className = eye ? 'lit' : '';
  if (shut) { hid.air -= dt / 11; if (hid.air <= 0) { hid.air = .15; hid.gasp = 1.5; hid.noise += .4; snd.gasp(); } } else hid.air = Math.min(1, hid.air + dt * (eye ? .02 : .24));
  hid.gr = eye ? (hid.gr || 0) + (shut ? 0 : dt) : 0; if (eye && !shut && hid.gr > .5) hid.noise += dt / 1.5; else hid.noise = Math.max(0, hid.noise - dt * (eye ? .05 : .12)); if (F.intro) hid.noise = Math.min(.9, hid.noise);
  hid.t = (hid.t || 0) - dt; if (hid.t < 0 && hid.gasp <= 0) { hid.t = shut ? 2.1 : 1.6; hid.in = !hid.in; snd.breath(hid.in, eye ? .45 : .8); }
  hid.mb = (hid.mb || 0) - dt; const d = man.g.visible ? Math.hypot(man.g.position.x - cam.pos.x, man.g.position.z - cam.pos.z) : 99; if (d < 2.2 && hid.mb < 0) { hid.mb = 2.7; snd.mbreath(clamp(.95 / (.5 + d * .5), .3, .95), loc(man.g.position)[1]); }
  $('air').style.transform = `scaleX(${clamp(hid.air, 0, 1)})`; $('noise').style.transform = `scaleX(${clamp(hid.noise, 0, 1)})`; $('breath').className = hid.gasp > 0 ? 'gasp' : shut ? 'on' : '';
  $('red').style.opacity = eye ? (shut ? .28 + hid.noise * .2 : .34 + hid.noise * .66) : hid.noise * .22; snd.tension = eye ? 1 : hid.lock ? .7 : .5; snd.strings = eye ? .85 : hid.lock ? .25 : .1; if (hid.noise >= 1 && hid.lock) { hid.noise = .99; caught(br ? 'Nefesini duydu.' : 'Nefesini duydu.'); }
}

// ---------- Adamın yürüyüşü
export const seg = V(), pan = () => loc(man.g.position);
export async function go(points, sp = .95) {
  for (const [x, z] of points) {
    const a = man.g.position.clone(), b = V(x, 0, z), d = a.distanceTo(b), t0 = t, ry = near(Math.atan2(b.x - a.x, b.z - a.z), man.g.rotation.y), r0 = man.g.rotation.y; if (d < .02) continue; man.walk = 1; let st = 0;
    await until(() => {
      const s = (t - t0) * sp, k = Math.min(1, s / d); man.g.position.x = a.x + (b.x - a.x) * k; man.g.position.z = a.z + (b.z - a.z) * k; man.g.rotation.y = r0 + (ry - r0) * Math.min(1, (t - t0) * 2.6);
      if (s > st * .62) { st++; seg.copy(man.g.position).setY(1.5).applyMatrix4(camera.matrixWorldInverse); const r = Math.hypot(seg.x, seg.z); const v = clamp(2.4 / (r + .9), .3, 1.25), q = room(man.g.position); snd.bare(v, clamp(seg.x / 4, -.9, .9), q === 'y'); if (!calm && r < 4) cam.shake = Math.max(cam.shake, .012 * v); } return k >= 1;
    }); man.walk = 0;
  }
}
export async function turnMan(x, z, s = .7) { const p = man.g.position, r0 = man.g.rotation.y, r1 = near(Math.atan2(x - p.x, z - p.z), r0), t0 = t; await until(() => { const k = Math.min(1, (t - t0) / s); man.g.rotation.y = r0 + (r1 - r0) * k; return k >= 1; }); }
export async function flicker(n = 5) { for (let i = 0; i < n; i++) { W.flick = calm ? .5 : i % 2 ? 1 : .08; snd.tube(i % 2 ? .3 : .12); await wait(.05 + Math.random() * .12); } W.flick = 1; }
export const mood = (a, b = 0) => { snd.tension = a; snd.strings = b; };
export const glance = (p, s = 1) => { if (can() && !drag && !facing(p, .97)) turnTo(p, s); };
export const clock = s => { $('clock').textContent = saat(s); };

// ---------- Kayıt ve yeniden başlatma: bölüm dosyası G üzerinden bağlanır
export let S = {}; export let over = false; export const G = { begin: null, retry: () => {}, key: 'iki-kere-1' };
export const setS = s => { S = s; }, store = s => { G.saved = structuredClone(s); try { localStorage.setItem(G.key, JSON.stringify(s)); } catch {} }, checkpoint = cp => { S.cp = cp; store(S); };
export const reset = () => { KO.iptal(); waiters = []; over = false; for (const k of kollar) k.clear(); endStick(); vel.set(0, 0, 0); };
export async function caught(why) {
  if (over || F.gone || F.js) return; F.gone = over = true; if (F.pryk) ease[F.pryk] = (ease[F.pryk] || 0) + 1; snd.strings = 0; waiters = []; clearUI(); for (const k of kollar) k.clear(); F.go = false; F.busy = true; snd.tension = 1; hid.spot = null; hid.lid = 0; $('lids').style.opacity = 0;
  crowd.set(false); for (const m of [anne, baba]) m.hide(); snd.fest(0); cam.move = cam.turn = null; cam.lim = null; cam.bk = 0; over = false; F.go = true; await G.olum(); over = true; F.go = false; $('fade').style.opacity = 1; await wait(1.1); man.hide(); snd.tension = .1; F.fails = (F.fails || 0) + 1;
  card(`<h1>Seni aldı</h1><p>${why}</p><button id="again">Bu andan yeniden dene</button><button class="alt" id="new">Baştan başla</button>`, true); $('again').onclick = () => G.begin(G.saved); $('new').onclick = () => G.begin(G.fresh(), true);
}
// Korku anlarının ortak düzeni; anların kendisi anlar.js'te
export const KO = korku({ W, cam, F, snd, $, calm, until, wait, endStick, vel, el, pl, hand, aim, cast, t: () => t, over: () => over, man: () => man, ten: 0x9b9184, tirnak: 0x3d3226, kol: 0x5e2f30, parmak: 1.22 });

// ---------- Kapı boğuşmaları. Yakalandıkça bir sonraki deneme biraz kolaylaşır
export const ease = {}; const soft = k => 1 - .2 * Math.min(2, ease[k] || 0), lost = (k, why) => { ease[k] = (ease[k] || 0) + 1; return caught(why); };
// Oyuncunun elleri: itilen kapıda iki avuç yapışık durur. Yerler kapının kendi ölçüsünde; kapı dönünce el de döner
const pq = V(), nq = V(); let lift = 0;
const arms = H => { if (!H) return; for (const [h, a] of [[H.r, el.R], [H.l, el.L]]) el.on(a, a => { H.g.updateWorldMatrix(true, false); H.g.localToWorld(pq.copy(h)); nq.copy(H.n).transformDirection(H.g.matrixWorld); el.to(a, pq, nq, UP, 'duz', lift); }, 15); };
const still = () => { F.busy = true; endStick(); vel.set(0, 0, 0); cam.lim = null; };
export const doorSet = k => (v, j = 0) => { const d = W.idoor[k]; d.t = d.a = (1 - v) * .85; d.g.rotation.y = d.dir * (d.a + j); W.refresh(); };
const SPOT = k => { const [a, b, z0, z1] = W.idoor[k].shut, x = (a + b) / 2, s = Math.sign(x), uz = V(s * .029, 1.38, -.7), yk = V(s * .029, 1.27, -.44); return { el: { g: W.idoor[k].g, n: V(s, 0, 0), r: s > 0 ? uz : yk, l: s > 0 ? yk : uz }, set: doorSet(k), pos: V(x + s * 1, EY + .04, z0 - .08), look: V(x, 1.34, z0 + .2), man: [x - s * .42, z0 + .2], step: [s * .2, 0], hand: (p, v) => { const q = (1 - v) * .85; return p.set(x + s * (.9 * Math.sin(q) - .05), 1.36, z1 - .9 * Math.cos(q) - .04); } }; };
// Kapıyı yüzüne kapat: hızlı bastıkça kapanır, durunca o iter
const FRONT = { el: { g: W.door, n: V(0, 0, 1), r: V(.7, 1.42, .034), l: V(.36, 1.33, .034) }, set: (v, j = 0) => { W.doorA = W.doorT = (1 - v) * .84; W.door.rotation.y = -(W.doorA + j); W.refresh(); }, pos: V(.72, EY + .04, 1.2), look: V(.3, 1.34, -.1), man: [.29, -.36], step: [.03, .12], hand: (p, v) => { const a = (1 - v) * .84; return p.set(-.46 + .88 * Math.cos(a), 1.22, .88 * Math.sin(a) - .05); } };
const spotOf = k => k === 'dis' ? FRONT : SPOT(k);
export async function shove(key, o = {}) {
  const D = { ...spotOf(key), ...o }, E = soft(key) * (o.force || 1); still(); goal(''); let v = o.from ?? .34; D.set(v); man.show(...D.man); man.g.rotation.y = Math.atan2(D.pos.x - D.man[0], D.pos.z - D.man[1]); Object.assign(man, { look: cam.pos, light: 1.1, walk: 0, run: 0, smile: 1, smileT: 1, scream: 1, dy: D.dy || 0 });
  lift = 0; arms(D.el); await fly(D.pos, D.look, o.fly ?? .28); const b = masher(o.label || 'Hızlı bas: kapıyı kapat!'), t0 = t; let n = 0, last = t, sg = t + .55, p = 0, bump = 0; const hp = V(); pl.on = true; snd.scream(0, .55, true); mood(1, 1); const pc = F.close; F.close = .22;
  await until(() => {
    const dt = t - last; last = t; const k = b._n - n; n = b._n; if (k) { bump = 1; snd.thump(0, .55); if (Math.random() < .35) snd.creak(0, .16, 3); } v += k * .058; bump = Math.max(0, bump - dt * 7);
    if (t > sg) { p = 1; sg = t + .95 + Math.random() * .75; snd.pound(1, 0, 1.45); cam.shake = calm ? 0 : .07; if (Math.random() < .5) snd.scream(0, .5, true); else snd.nail(0, .4); } p = Math.max(0, p - dt * 2.6); lift = Math.max(0, p - .3) * .08 * (1 - bump); if (t > t0 + 1.2) v -= dt * (.17 + p * .32) * E * (t > t0 + 9 ? Math.max(.25, .85 - (t - t0 - 9) * .06) : 1); v = clamp(v, 0, 1);
    D.set(v, p * .09 * (.6 + .4 * Math.sin(t * 70)) * (1 - v * .6) - bump * .02); man.scream = p > .25 ? 1 : .2; man.g.position.x = D.man[0] + D.step[0] * (p * .8 + (1 - v) * .4); man.g.position.z = D.man[1] + D.step[1] * (p * .8 + (1 - v) * .4); man.reach = D.hand && v < .78 ? D.hand(hp, v) : null; cam.pos.lerpVectors(D.pos, D.look, .06 * bump); cam.pos.y = D.pos.y; cam.shake = Math.max(cam.shake, calm ? 0 : .007); $('red').style.opacity = .75 * (1 - v); b.firstElementChild.style.transform = `scaleX(${v})`; o.tick?.(v); if (v <= 0) { lost(key, o.why || 'Kapıyı kapatamadın.'); } return v >= 1;
  });
  F.close = pc; b.hidden = true; b.className = ''; man.reach = null; man.hide(); man.dy = 0; $('red').style.opacity = 0; D.set(1); lift = 0; el.off(5); snd.slam(1.5); snd.lock(2.4); D.bolt?.(); cam.shake = calm ? 0 : .08; snd.scared(1); ease[key] = 0;
}
// Koşup vuruyor: gelirken tut, çekilince bırak. Güç biterse kapı aralanır, yeniden boğuşursun
export async function rams(key, o = {}) {
  const D = { ...spotOf(key), ...o }; still(); goal(''); let b = holder(''), pw = 1, bad = 0, end = false, last = t, p = 0; const say2 = (x, c) => { b.lastElementChild.textContent = tr(x); b.className = c; }; lift = .085; arms(D.el);
  until(() => { const dt = t - last; last = t; p = Math.max(0, p - dt * 3.2); if (!b.hidden) lift = Math.max(p * .05, lift + ((b._on ? 0 : .085) - lift) * Math.min(1, dt * 11)); if (b.hidden) return end; pw = clamp(pw + (b._on ? -.27 : .5) * dt, 0, 1); if (pw <= 0) { b._on = false; snd.gasp(); } b.firstElementChild.style.transform = `scaleX(${pw})`; if (p > 0) D.set(1, p * .07 * (.6 + .4 * Math.sin(t * 70))); return end; });
  for (let i = 0; i < (o.n || 3); i++) {
    say2('Bırak, nefes al', 'rest'); for (let q = 0; q < 3; q++) { snd.bare(.95 - q * .2, .1); await wait(.3); } snd.hush = 1; await wait(.35 + Math.random() * 1.1); if (i === 1) { snd.mbreath(.7, .1); await wait(.7); }
    say2('Tut! Koşuyor', 'now'); snd.scared(.8); for (let q = 0; q < 6; q++) { snd.bare(.7 + q * .14, 0); await wait(.17 - q * .008); }
    if (b._on && pw > .03) { p = 1; D.set(1, .06); snd.pound(2, 0, 1.6, .12); snd.scream(0, .42, true); cam.shake = calm ? 0 : .09; await wait(.45); if (o.lines?.[i]) o.lines[i](); await wait(.5); }
    else { b.hidden = true; snd.crash(1.1, 0); snd.jump(.7); cam.shake = calm ? 0 : .1; await shove(key, { ...o, from: .42 - .09 * Math.min(2, bad++), fly: .1 }); b = holder(''); pw = .7; arms(D.el); await wait(.3); }
  }
  end = true; b.hidden = true; b.className = ''; D.set(1); el.off(4);
}
export function clearUI() { $('hide').className = ''; ch.replaceChildren(); sub.textContent = ''; $('toast').style.opacity = 0; cam.back = false; for (const i of ['timer', 'hold', 'hide', 'phone', 'mute', 'skip', 'back']) $(i).hidden = true; $('red').style.opacity = 0; $('dread').style.opacity = 0; snd.focus = 0; $('cap').style.opacity = 0; goal(''); count(''); hid.on = false; }

// ---------- Döngü
function tick(dt) {
  t += dt; for (const w of waiters.slice()) { if (!waiters.includes(w)) continue; if (w.fn()) { const i = waiters.indexOf(w); if (i >= 0) { waiters.splice(i, 1); w.res(); } } }
  const T = cam.turn, m = cam.move, ease = k => k * k * (3 - 2 * k);
  if (keys.ArrowLeft) look(380 * dt, 0); if (keys.ArrowRight) look(-380 * dt, 0); if (keys.ArrowUp) look(0, 200 * dt); if (keys.ArrowDown) look(0, -200 * dt);
  if (T) { T.k = Math.min(1, T.k + dt / T.s); const e = ease(T.k); cam.yaw = T.y0 + (T.y1 - T.y0) * e; cam.pitch = T.p0 + (T.p1 - T.p0) * e; if (T.k >= 1) cam.turn = null; }
  let bob = 0;
  if (m) { m.k = Math.min(1, m.k + dt / m.s); cam.pos.lerpVectors(m.a, m.b, ease(m.k)); if (m.k >= 1) cam.move = null; } else { bob = walkStep(dt); if (!F.dread && can()) { const c = creep(), f = F.fov || 76 - 14 * (1 - c) * 2; cam.fov += (f - cam.fov) * Math.min(1, dt * 1.6); $('dread').style.opacity = (1 - c) * 1.3; } }
  if (cam.lim && !cam.turn) { cam.yaw = clamp(cam.yaw, cam.by - cam.lim[0], cam.by + cam.lim[0]); cam.pitch = clamp(cam.pitch, cam.bp - cam.lim[1], cam.bp + cam.lim[1]); }
  cam.shake *= Math.exp(-dt * 5); const j = cam.shake; camera.position.copy(cam.pos); camera.position.y += bob + (calm ? 0 : Math.sin(t * 1.3) * .004); for (const m of [anne, baba, cin, yenge]) if (m !== man) m.light = 0; { const run = !!F.chase && F.go && !over; $('back').hidden = !run || !can(); cam.bk += ((run && cam.back && can() ? 1 : 0) - cam.bk) * Math.min(1, dt * 14); if (cam.bk < .002) cam.bk = 0; } camera.rotation.set(cam.pitch + (Math.random() - .5) * j, cam.yaw + cam.bk * Math.PI + (Math.random() - .5) * j, 0);
  if (camera.fov !== cam.fov) { camera.fov = cam.fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld();
  W.adapt += ((!W.power && !pl.on ? 1 : hid.spot ? .8 : 0) - W.adapt) * Math.min(1, dt * .6);
  pl.intensity += ((pl.on && F.go ? 9.5 * (.93 + .07 * Math.sin(t * 9) * Math.sin(t * 3.3)) * (F.close || 1) : 0) - pl.intensity) * Math.min(1, dt * (pl.on ? 7 : 26)); pl.shadow.autoUpdate = pl.intensity > .5; stealth(dt); G.tick?.(dt);
  held.visible = !!F.go && !over && !hid.spot && hand.has && $('phone').hidden; hand.low = (hand.low || 0) + ((el.R.want ? 1 : F.cek ? .5 : 0) - (hand.low || 0)) * Math.min(1, dt * 9); held.position.set(.105 - .02 * bob, -.29 + (cam.move ? -.02 : bob * .6) - .34 * hand.low, -.36); held.rotation.z = Math.sin(t * 2.6) * .05 * (1 + bob * 20); hand.lamp.fl.scale.y = 1.8 + .3 * Math.sin(t * 13);
  for (const m of [anne, baba, cin, yenge]) m.update(dt, t); for (const k of kollar) k.update(dt, over || F.js || !$('phone').hidden, calm); man.lit(); if (crowd.on) { crowd.tick?.(dt); crowd.write(); } W.update(dt, t, cam.pos); const yd = 'yb'.includes(room(cam.pos)); snd.update(dt, t, { open: yd, tv: [0, 0], tap: [0, 0] }); ambience();
}
// Yer yüzünden ses şiddeti ve yönü; duvar arkası kısılır
export function loc(p) { seg.copy(p).applyMatrix4(camera.matrixWorldInverse); const d = Math.hypot(seg.x, seg.z), q = room(p) === room(cam.pos) ? 1 : .42; return [q / (1 + d * d * .11), clamp(seg.x / (d + .8), -.9, .9)]; }

// ---------- Evin ve gecenin sesleri. Davulun uzaklığı oyuncunun yerinden hesaplanır
const amb = { n: 8, k: 2, w: 9 }, BARN = V(0, 1.5, -22), HAUNT = [['', V(3, 2.6, 5), () => snd.above(.3)], ['h', V(0, 1, 6), (p, v) => snd.creak(p, .13 * v, 8)], ['k', V(-3, 1, 2), (p, v) => snd.plates(p, .3 * v)], ['k', V(-3, .5, 1), (p, v) => snd.mice(p, .3 * v)], ['e', V(-3.7, .6, 6.6), (p, v) => snd.cough(p, .45 * v)], ['c', V(5.6, 1.4, 5.8), (p, v) => snd.window(p, .6 * v)], ['y', V(-4.5, 1, -3), (p, v) => snd.rope(p, .5 * v)], ['y', V(0, .5, -6), (p, v) => snd.cloth(p, .4 * v)], ['', V(-2, 2.5, 3), p => snd.groan(p, .16)]];
function ambience() {
  if (over || !F.go) { snd.festAt(0, 0, 400); return; } for (const k of ['n', 'k', 'w']) if (amb[k] > t + 90) amb[k] = t + 4;
  { const d = Math.max(0, cam.pos.z + 20), q = room(cam.pos), inside = q !== 'y' && q !== 'b', [, a] = loc(BARN); snd.festAt(W.fest * (F.festV ?? 1) * (inside ? .2 : .25 + .75 * Math.exp(-d * .12)) * (W.doorA > .5 && inside ? 1.8 : 1), a, inside ? 320 : 420 + 3400 * Math.exp(-d * .16)); }
  if (F.dead) return; if (t > amb.k && snd.hush <= 0) { amb.k = t + .9 + Math.random() * 2.2; if (!hid.lock) snd.cricket(Math.random() * 1.6 - .8, room(cam.pos) === 'y' ? .5 : .12); }
  if (t > amb.w) { amb.w = t + 14 + Math.random() * 14; if (!hid.lock && !F.quiet) snd.owl(Math.random() * 1.4 - .7, room(cam.pos) === 'y' ? .5 : .2); }
  if (hid.lock || F.quiet || F.busy || t < amb.n) return; amb.n = t + (12 - 6 * snd.tension) * (.65 + Math.random() * .7); const me = room(cam.pos), L = HAUNT.filter(h => h[0] !== me && h !== amb.last), h = amb.last = L[Math.random() * L.length | 0], [v, p] = loc(h[1]); h[2](p, Math.max(.5, v * 1.7)); if (Math.random() < .2 && W.power && me !== 'y') flicker(3);
}
let last = 0, slow = 0, frames = 0;
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || 0); const raw = ms - last; last = ms; if (game.pause || halt) return;
  tick(dt); spots(); renderer.render(W.scene, camera);
  if (raw < 130 && ++frames > 40) { slow = slow * .95 + raw * .05; if (slow > 42 && ratio > 1) { ratio = Math.max(1, ratio * .85); slow = 18; frames = 0; resize(); } } // yavaş telefonda çözünürlüğü düşür
}
// Test için: game.ff(sn) zamanı ileri sarar, arayüzü de günceller
export const game = window.game = { dil: dilTest, get S() { return S; }, F, W, get man() { return man; }, anne, baba, cin, yenge, crowd, cam, hid, N, ACT, HIDE, snd, stick, G, emit, put, route, nearest, hint, room, look, can, pl, hand, get goalNode() { return goalNode; }, get t() { return t; }, get over() { return over; }, AY, hold: pause, get halt() { return halt; }, pause: false, info: renderer.info, ui: spots, render() { spots(); renderer.render(W.scene, camera); }, kamera: () => camera, kapat() { halt = true; renderer.dispose(); renderer.forceContextLoss(); }, async ff(s) { for (let i = 0; i < s * 20; i++) { tick(.05); for (let k = 0; k < 6; k++) await null; } spots(); } };
// Açılışta her malzeme ve doku bir kez hazırlanır, oyun sırasında takılma olmaz
export async function warm() {
  const off = [], cull = []; W.scene.traverse(o => { if (!o.visible) { off.push(o); o.visible = true; } if (o.isMesh && o.frustumCulled) { cull.push(o); o.frustumCulled = false; } });
  const back = () => { off.forEach(o => { o.visible = false; }); }; back(); try { await renderer.compileAsync(W.scene, camera); } catch {}
  off.forEach(o => { o.visible = true; }); W.refresh(); renderer.render(W.scene, camera); back(); cull.forEach(o => { o.frustumCulled = true; }); W.refresh(); if (!menu) requestAnimationFrame(frame);
}
export const dondur = () => requestAnimationFrame(frame);
