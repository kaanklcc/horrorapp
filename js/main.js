// Oyun çekirdeği ve Bölüm 1: Kurye. Serbest yürüme, akış, seçimler, saklanma ve kamera.
import * as THREE from 'three';
import { t as tr, T as TR, liste, cevir, saat, dilTest, tus } from './dil.js';
import { menu, cikis, bitti, ayarAdi, sesDugmesi, basla, dilKur } from './kopru.js';
import { buildWorld } from './world.js';
import { buildMan } from './man.js';
import { buildSound } from './sound.js';
import { buildTwo, CP2 } from './bolum2.js';
import { buildFight } from './kapi.js';
import { korku } from './korku.js';
import { kapilar } from './kanat.js';
import { buildAnlar } from './anlar.js';
import { buildArms } from './el.js';
import { buildTraces } from './izler.js';
import { mesajlar } from './mesaj.js';
import { buildEv } from './ev.js';

const $ = id => document.getElementById(id), stage = $('stage'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp;

// ---------- Görüntü
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.5; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const W = buildWorld(), man = buildMan(W.scene), snd = buildSound();
const camera = new THREE.PerspectiveCamera(76, .5, .05, 60); camera.rotation.order = 'YXZ'; W.scene.add(camera);
const pl = new THREE.SpotLight(0xcfe0ff, 0, 8, .5, .8, 1.4); pl.position.set(.12, -.15, 0); pl.target.position.set(0, -.12, -2); camera.add(pl, pl.target); pl.on = true; // telefon ışığı
const el = buildArms(W.scene, camera), IZ = buildTraces(W, man, camera); // oyuncunun kolları, evdeki tuhaflıklar
const grip = man.buildHand(W.door); grip.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(1, 0, 0), V(0, 0, -1))); grip.position.set(1.105, 1.5, .066); grip.scale.setScalar(1.2); grip.userData.hidden.forEach(x => x.visible = false); grip.visible = false; // kapıyı tutan el
{ const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); $('grain').style.backgroundImage = `url(${c.toDataURL()})`; }
let ratio = Math.min(devicePixelRatio || 1, 1.75);
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(stage); resize();

// ---------- Oyun zamanı: her bekleme burada çözülür, yeniden başlayınca hepsi silinir
let t = 0, waiters = [];
let frz = false; // donma: yalnızca kurtulma anı işler
const until = fn => new Promise(res => waiters.push({ fn, res })), untilR = fn => new Promise(res => waiters.push({ fn, res, r: 1 }));
const wait = s => { const e = t + s; return until(() => t >= e); };
const events = {}; const emit = n => { events[n] = (events[n] || 0) + 1; }; const evt = n => { const c = events[n] || 0; return until(() => (events[n] || 0) > c); };

// ---------- Kayıt
const fresh = () => ({ cp: 'evening', portions: 1, plates: 1, curtain: false, tv: false, latch: false, opened: false, name: false, police: false, know: [], fooled: 0, item: null, clock: null, wedge: null, seen: 0, iz: [], sg: 0, isik: { hall: 1, salon: 1, kitchen: 1 }, bardak: -1, cam: [], su: false, uyari: false, sessiz: false, msj: {}, dedi: null, yer: null, yl: 0 });
let S = fresh(), saved = null;
const KEY = 'kapida-biri-var-2', PHASES = ['evening', 'signs', 'door', 'itis', 'dark', 'sak', ...CP2], DONE = 'kbv-bolum1';
const fresh2 = (from = {}) => ({ ...fresh(), ...from, cp: 'delik', item: null, clock: null, wedge: null, called: false, fled: false, isik: { hall: 1, salon: 1, kitchen: 1 }, bardak: 0, cam: [], su: false, uyari: false, sessiz: false, yer: null, yer2: null, oyala: false, msj: Object.fromEntries(Object.entries(from.msj || {}).filter(([k]) => k !== 'evinde' && k !== 'asagi')) });
const store = s => { saved = structuredClone(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const checkpoint = cp => { S.cp = cp; store(S); };
function toast(text, c = '') { const e = $('toast'); e.textContent = tr(text); e.className = c; e.style.opacity = 1; const n = toast.n = (toast.n || 0) + 1; wait(4).then(() => { if (toast.n === n) e.style.opacity = 0; }); }
function learn(text) { if (S.know.includes(text)) return; S.know.push(text); toast('Öğrendi: ' + text); }

// ---------- Yön bulma noktaları (yalnızca ipucu oku kullanır, oyuncu serbest yürür)
const N = {
  door: { p: V(.1, 1.55, 1.5), look: V(0, 1.42, 0), to: ['mid'] }, mid: { p: V(0, 1.55, 3.1), to: ['door', 'end', 'sal', 'kit'] },
  end: { p: V(0, 1.55, 5.7), to: ['mid', 'bed', 'bath', 'fuse'] }, fuse: { p: V(.2, 1.55, 7), look: V(.9, 1.5, 7.2), to: ['end'] },
  sal: { p: V(1.9, 1.55, 2.6), look: V(4.4, 1, 2.3), to: ['mid', 'sofa', 'table', 'swin'] }, sofa: { p: V(3.2, 1.55, 3.45), look: V(4.3, .5, 4), to: ['sal', 'table'] },
  table: { p: V(2.75, 1.55, 2.3), look: V(4.2, .8, 2), to: ['sal', 'sofa', 'swin'] }, swin: { p: V(2.3, 1.55, 1.1), look: V(3.6, 1.45, 0), to: ['sal', 'table'] },
  kit: { p: V(-1.9, 1.55, 2.1), look: V(-3.4, 1.1, .6), to: ['mid', 'kwin'] }, kwin: { p: V(-2.8, 1.55, 1.35), look: V(-2.95, 1.35, 0), to: ['kit'] },
  st0: { p: V(40, 1.55, .8), look: V(40, 1.2, 0), to: ['st1'] }, st1: { p: V(40.1, 1.55, 5.95), look: V(40.65, 1.2, 6.8), to: ['st0', 'st2'] }, st2: { p: V(41.3, 1.55, 5.95), to: ['st1', 'st3'] }, st3: { p: V(41.3, 1.55, .85), look: V(41.3, 1.2, 0), to: ['st2'] },
  bed: { p: V(-2.5, 1.55, 5.5), look: V(-4.3, 1, 5.7), to: ['end'] }, bath: { p: V(1.8, 1.55, 6.1), look: V(3.4, .9, 6.2), to: ['end', 'sink'] }, sink: { p: V(1.95, 1.55, 6.95), look: V(1.9, 1.2, 8), to: ['bath'] },
};
const HIDE = {
  ward: { p: V(-4.72, 1.5, 4.85), look: V(-1, 1.3, 5.5), name: 'Dolap' }, under: { p: V(-3.5, .2, 6.85), look: V(-1.6, .33, 5.4), name: 'Yatağın altı' },
  tub: { p: V(3.5, .9, 5.72), look: V(1, 1.25, 6), name: 'Küvet' }, drape: { p: V(3.6, 1.55, .17), look: V(3.6, 1.45, 3), name: 'Perde arkası' },
  seat: { p: V(4.2, 1.22, 2.6), look: V(4.2, 1.12, 1.1), name: 'Sandalye' },
};
const F = {}; // o an açık olan etkileşimler
snd.onbeat = v => { if (!calm && !snd.muted && AY.vib && v > .5 && navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.([24, 170, 16]); } catch {} };
snd.onhit = v => { if (!calm && !snd.muted && AY.vib && navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.([70, 40, 180 * Math.min(1, v) | 0]); } catch {} };
const free = () => F.free, near2 = (p, d) => Math.hypot(p.x - cam.pos.x, p.z - cam.pos.z) < d;
const facing = (p, c) => { const x = p.x - cam.pos.x, z = p.z - cam.pos.z, l = Math.hypot(x, z) || 1; return (-Math.sin(cam.yaw) * x - Math.cos(cam.yaw) * z) / l > c; };
const TV = V(1.46, .85, 4.2), TAP = V(1.9, .95, 7.7), KWIN = V(-3, 1.55, 0);
const swing = k => { const o = W.idoor[k].t < .5; if (o && KP.ac(k)) return; W.setInner(k, o, false, 2.2); o ? snd.creak(.1, .05) : (snd.creak(0, .03, 6), until(() => W.idoor[k].a < .08).then(() => snd.knock(1, 0, .3))); };
const ACT = [
  { r: 'h', p: V(0, 1.56, .06), d: 1.9, l: 'Delikten bak', on: () => F.peep, go: 'peep' },
  { r: 'h', p: V(.4, 1.2, .06), d: 1.9, l: 'Kilitle', on: () => F.lock, go: 'lock' },
  { r: 'h', p: V(.12, .1, .4), d: 1.7, l: 'Fişi al', on: () => F.slip, go: 'slip' },
  { r: 'h', p: V(.2, 1.2, .3), d: 1.9, l: 'Kapıyı kapat ve kilitle', on: () => F.shut, go: 'shut' },
  { r: 'h', p: V(.9, 1.5, 7.2), d: 1.35, l: 'Sigortayı kaldır', on: () => F.fuse, go: 'fuse' },
  { r: 's', p: V(4.3, .46, 4), d: 1.6, l: 'Telefona bak', on: () => F.phone, go: 'phone' },
  { r: 's', p: TV, d: 1.7, l: () => S.tv ? 'Televizyonu kapat' : 'Televizyonu aç', on: () => F.free && !F.news, do() { S.tv = !S.tv; W.tvOn = S.tv; snd.click(); } },
  { r: 's', p: TV, d: 2.5, l: 'Televizyonu kapat', on: () => F.tvoff, go: 'tvoff' },
  { r: 's', p: V(3.45, 1.7, .3), d: 1.9, l: () => S.curtain ? 'Perdeyi aç' : 'Perdeyi çek', get go() { return F.glass && S.curtain ? 'wcur' : undefined; }, on: () => F.free && !(F.glass && !S.curtain), do() { S.curtain = !S.curtain; W.setCurtain(S.curtain); snd.breath(true); if (S.curtain && F.watch) F.tep = { id: 'perde', t: t + 2.4 }; } },
  { r: 'k', p: V(-2.55, 1.6, .05), d: 1.6, l: () => S.latch ? 'Mandalı aç' : 'Mandalı kapat', on: free, do() { S.latch = !S.latch; W.setLatch(S.latch); snd.lock(); } },
  { r: 'k', p: V(-2, .98, .42), d: 1.5, l: 'Tabak al', on: () => F.plates, go: 'plates' },
  { r: 's', p: V(4.2, .8, 2.1), d: 1.75, l: 'Masayı kur', on: () => F.table, go: 'table' },
  { r: 's', p: V(4.2, .82, 1.76), d: 1.75, l: 'Notu oku', on: () => F.note, go: 'note' },
  { r: 'w', p: V(1.9, 1, 7.7), d: 1.35, l: 'Musluğu kapat', on: () => F.tap, go: 'tap' },
  { r: 'w', p: V(3.1, 1.2, 6.7), d: 1.5, l: 'Duş perdesini aç', on: () => F.shower, go: 'shower' },
  { p: V(-1, 1.1, 5.45), d: 1.3, l: () => W.idoor.bed.t < .5 ? 'Kapıyı aç' : 'Kapıyı kapat', on: () => !F.jam && !S.wedge && F.locked !== 'bed' && !F.sneak && (W.idoor.bed.t < .5 || F.free || F.hide), do: () => swing('bed') },
  { p: V(1, 1.1, 5.95), d: 1.3, l: () => W.idoor.bath.t < .5 ? 'Kapıyı aç' : 'Kapıyı kapat', on: () => !F.jam && !S.wedge && F.locked !== 'bath' && !F.sneak && (W.idoor.bath.t < .5 || F.free || F.hide), do: () => swing('bath') },
  { r: 'b', p: V(-3.1, .3, 6.25), d: 1.8, l: 'Yatağın altına bak', on: () => F.under, go: 'under' },
  { r: 'b', p: V(-4.3, 1.25, 4.95), d: 2.6, l: 'Dolaba gir', on: () => F.hide, do: () => hide('ward') },
  { r: 'b', p: V(-3.1, .35, 6.3), d: 1.9, l: 'Yatağın altına gir', on: () => F.hide, do: () => hide('under') },
  { r: 'w', p: V(3.2, .95, 5.85), d: 2, l: 'Küvete gir', on: () => F.hide, do: () => hide('tub') },
  { r: 's', p: V(3.45, 1.4, .3), d: 1.9, l: 'Perdenin arkasına geç', on: () => F.hide, do: () => hide('drape') },
];

// ---------- Eşyalar: tek elde tek eşya (öbür elde telefon var)
const ITEM = {
  torch: { l: 'Feneri al', say: 'Fener. Önümü görürüm, ama o da ışığı görür.' }, clock: { l: 'Çalar saati al', say: 'Kurup bırakırsam sese gider.' },
  knife: { l: 'Bıçağı al', say: 'Bıçak. Bir kez işe yarar.' }, chair: { l: 'Sandalyeyi al', say: 'Kapıya dayarsam onu oyalar.' },
};
const held = new THREE.Group(); camera.add(held); const HP = { torch: [.078, -.122, -.3, .22, .25, 0, .62], clock: [.07, -.14, -.3, .12, -.25, 0, .55], knife: [.082, -.13, -.28, .75, .35, .3, .62], chair: [.1, -.36, -.52, .3, 2.75, .12, .36] };
for (const k in HP) { const g = W.mk[k](), p = HP[k]; g.position.set(p[0], p[1], p[2]); g.rotation.set(p[3], p[4], p[5]); g.scale.setScalar(p[6]); g.traverse(m => { m.castShadow = false; if (m.isMesh) { m.material = m.material.clone(); if (m.material.emissive) m.material.emissive.copy(m.material.color).multiplyScalar(.09); } }); g.name = k; held.add(g); }
{ const T = V(.95, .3, 0), U = V(-.3, .95, 0), G = { torch: [V(0, .03, .025), T, U, 'tut', V(.26, -.5, .3)], knife: [V(0, .012, .055), T, U, 'tut', V(.24, -.45, .32)], clock: [V(0, .002, .012), V(0, -1, 0), V(-.3, 0, -1), 'sal', V(.2, -.34, .56)] }; for (const k in G) el.holder(held.getObjectByName(k), 1, ...G[k]); }
const call = new THREE.Group(); { call.position.set(-.066, -.118, -.3); call.rotation.set(.85, .22, .1); call.scale.setScalar(.66); call.add(W.mkCell()); el.holder(call, -1, V(.004, -.006, .01), V(0, -1, 0), V(.22, 0, -1), 'sal', V(-.2, -.36, .5)); camera.add(call); call.visible = false; } // sol eldeki telefon
const showHeld = () => { for (const g of held.children) g.visible = g.name === S.item; }; held.visible = false;
const lay = (k, x, z) => { const o = W.items[k]; o.visible = true; o.position.set(x, .013, z); o.rotation.set(0, cam.yaw + (k === 'chair' ? Math.PI : 0), 0); if (k === 'chair') o.position.y = 0; };
function take(k) {
  const was = S.item, from = W.items[k].position, x = from.x, z = from.z; if (was) lay(was, cam.pos.x, cam.pos.z); if (S.clock && k === 'clock') S.clock = null;
  S.item = k; W.items[k].visible = false; showHeld(); W.refresh(); if (k === 'knife' && (F.watch || F.hazir) && EV.gorunur()) { S.bicakGordu = true; F.tep = { id: 'bicak', t: t + 2, zor: 1 }; } k === 'chair' ? snd.chair(0) : k === 'knife' ? snd.blade(0) : snd.click(); emit('arm'); if (!sub.textContent) say(was ? 'Tek elim boş. Öbürünü bıraktım.' : ITEM[k].say, 'think');
}
for (const k in ITEM) { const o = W.items[k], c = V(), q = V(); ACT.push({ get p() { return c.copy(o.position).setY(o.position.y + (k === 'chair' ? .7 : .06)); }, get r() { return room(o.position); }, d: 1.65, l: ITEM[k].l, get go() { return F.arm ? 'arm' : undefined; }, on: () => (F.items || F.hide) && S.item !== k && o.visible && !(k === 'chair' && S.wedge), do: () => take(k) }); }
const ahead = V();
ACT.push({ get p() { return ahead.set(cam.pos.x - Math.sin(cam.yaw) * .5, .1, cam.pos.z - Math.cos(cam.yaw) * .5); }, d: 9, mute: 1, l: 'Saati kur, bırak', on: () => S.item === 'clock' && (F.items || F.hide), do() { S.item = null; showHeld(); lay('clock', cam.pos.x, cam.pos.z); S.clock = { x: cam.pos.x, z: cam.pos.z, r: room(cam.pos) }; snd.wind(); if (!sub.textContent) say('Kurdum. O içerideyken çalacak.', 'think'); } });
for (const [k, r, x, z] of [['bed', 'b', -1.36, 5.45], ['bath', 'w', 1.36, 5.95]]) ACT.push({ r, p: V(x, .9, z), d: 2.6, l: 'Sandalyeyi kapıya daya', on: () => S.item === 'chair' && F.hide, do() { S.item = null; showHeld(); S.wedge = k; W.setInner(k, false, false, 5); const o = W.items.chair; o.visible = true; o.position.set(x, 0, z); o.rotation.set(0, k === 'bed' ? -Math.PI / 2 : Math.PI / 2, 0); if (Math.hypot(cam.pos.x - x, cam.pos.z - z) < .5) cam.pos.x += k === 'bed' ? -.5 : .5; snd.chair(0); until(() => W.idoor[k].a < .05).then(() => { snd.knock(1, 0, .6); W.refresh(); }); } });

// ---------- Evdeki tuhaflıklar: isteğe bağlı kısa bakışlar. Üçünü bulan kapıda yüzleşebilir
async function inspect(z) {
  if (F.iz || !can()) return; F.iz = F.busy = true; endStick(); vel.set(0, 0, 0); const p0 = cam.pos.clone(), y0 = cam.yaw, q0 = cam.pitch; S.iz.push(z.k); if (saved) { saved.iz = S.iz.slice(); try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} }
  snd.duck(1, .3); const zoom = (f, s) => { const a = cam.fov, t0 = t; until(() => { const k = Math.min(1, (t - t0) / s); cam.fov = a + (f - a) * k; return k >= 1; }); }; zoom(z.v[2], 1.2); await fly(z.v[0], z.v[1], 1.25); if (z.h) el.on(el[z.h.a], a => el.to(a, z.h.p, z.h.n, z.h.up, z.h.pose), 4);
  snd.low(); await say(z.l[0], 'think', .1, 1); const x = z.fx, q = loc(z.p)[1];
  if (x === 'delik') { snd.hush = 1.6; await wait(.5); W.holeOn = 0; snd.sting(.5); snd.scared(.8); await wait(.9); }
  if (x === 'tabak') { snd.drip(q, .5); await wait(.4); snd.plates(-q || .5, .35); } if (x === 'firca') { snd.drip(q, .5); await flicker(3); } if (x === 'kazak') { W.swing = .12; snd.hanger(q, .6); } if (x === 'yatak') { snd.hush = 1.4; await wait(.4); snd.springs(q, .6); snd.scared(.6); }
  await say(z.l[1], 'think', .2, 1); if (x === 'delik') { await say('Işık söndü. Biri oradan bakıyordu.', 'think', 0, 1); until2(22, () => { W.holeOn = 1; }); } el.off(5); toast(`Evdeki tuhaflıklar: ${S.iz.length}/${IZ.length}`, 'iz'); zoom(76, .8); const b = fly(p0, null, .85); cam.turn = { y0: cam.yaw, p0: cam.pitch, y1: near(y0, cam.yaw), p1: q0, k: 0, s: .85 }; await b; F.busy = F.iz = false;
}
for (const z of IZ) ACT.push({ r: z.r, p: z.p, d: z.d, l: 'Buna bak', iz: 1, k: z.k, on: () => F.free && !F.quiet && !F.creep && !F.iz && !!S.iz && !S.iz.includes(z.k) && !CP2.includes(S.cp), do: () => inspect(z) });

// ---------- Kamera
const cam = { pos: V(0, 1.55, 3), yaw: 0, pitch: 0, by: 0, bp: 0, lim: null, move: null, turn: null, shake: 0, fov: 76, bob: 0, back: false, bk: 0 };
const aim = (from, to) => { const d = to.clone().sub(from); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; };
const near = (a, b) => b + Math.atan2(Math.sin(a - b), Math.cos(a - b)); // a'yı b'ye en yakın tura getir
function turnTo(look, s = .7) { const [y, p] = aim(cam.move ? cam.move.b : cam.pos, look); cam.turn = { y0: cam.yaw, p0: cam.pitch, y1: near(y, cam.yaw), p1: p, k: 0, s }; }
function fly(p, look, s = .9) { cam.move = { a: cam.pos.clone(), b: p.clone(), k: 0, s, soft: true }; if (look) turnTo(look, s); return until(() => !cam.move); }
function put(node) { cam.pos.copy(N[node].p); cam.move = cam.turn = null; [cam.yaw, cam.pitch] = aim(cam.pos, N[node].look || V(0, 1.4, 0)); cam.lim = null; vel.set(0, 0, 0); }
const at = (node, d = .95) => until(() => can() && near2(N[node].p, d) && room(N[node].p) === room(cam.pos));
// Serbest yürüme: çubuk ya da WASD, duvar ve eşyaya çarpar
const stick = { x: 0, y: 0 }, vel = V(), R0 = .2; let stride = 0, foot = 0;
const can = () => F.go && !F.busy && !hid.spot && !cam.move && !over;
function push(b) { const p = cam.pos, x = clamp(p.x, b[0], b[1]), z = clamp(p.z, b[2], b[3]), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d >= R0) return; if (d > 1e-5) { p.x = x + dx / d * R0; p.z = z + dz / d * R0; } else { const o = [p.x - b[0], b[1] - p.x, p.z - b[2], b[3] - p.z], m = o.indexOf(Math.min(...o)); if (m === 0) p.x = b[0] - R0; if (m === 1) p.x = b[1] + R0; if (m === 2) p.z = b[2] - R0; if (m === 3) p.z = b[3] + R0; } }
// Korkulan yere yaklaştıkça adımlar ağırlaşır
const creep = () => { if (!F.creep || F.run) return 1; const q = room(F.creep) === room(cam.pos); return q ? .5 + .5 * clamp((Math.hypot(F.creep.x - cam.pos.x, F.creep.z - cam.pos.z) - 1.2) / 2.6, 0, 1) : 1; };
const KP = kapilar({ W, cam, F, snd, el, vel, aim, near, kilit: k => F.jam || S.wedge || F.locked === k, tekEl: () => !!S.item, surukle: () => !!drag, kol: [.066, 1.03, .74], ACIK: 1.52 });
function walkStep(dt) {
  let x = stick.x + (keys.d || keys.D ? 1 : 0) - (keys.a || keys.A ? 1 : 0), y = stick.y + (keys.w || keys.W ? 1 : 0) - (keys.s || keys.S ? 1 : 0); if (!can()) x = y = 0; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  const kb = F.sneak && !stick.id && !stick.x && !stick.y && !keys.Shift ? .55 : 1, sp = (F.run ? 2.75 : 1.7) * (S.item === 'chair' ? .78 : 1) * creep() * kb, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), k = Math.min(1, dt * 9); vel.x += ((c * x - s * y) * sp - vel.x) * k; vel.z += ((-s * x - c * y) * sp - vel.z) * k;
  if (!can()) { KP.birak(dt); return 0; } const ox = cam.pos.x, oz = cam.pos.z; { const y = EV.bastim(); if (y < 1) { vel.x *= y; vel.z *= y; } } if (!F.cek) { cam.pos.x += vel.x * dt; cam.pos.z += vel.z * dt; } KP.yuru(dt, ox, oz, x, y);
  const extra = W.blocks(true); if (W.doorA > .3) extra.push([-.5, .5, 0, .95]); if (W.copy) extra.push([2.28, 2.62, 3.45, 3.79]); if (S.wedge) { const c = W.items.chair.position; extra.push([c.x - .22, c.x + .22, c.z - .22, c.z + .22]); } for (let i = 0; i < 2; i++) { for (const b of W.solids) push(b); for (const b of extra) push(b); }
  const d = Math.hypot(cam.pos.x - ox, cam.pos.z - oz); stride += d; const L = F.run ? .95 : .66; if (stride > L) { stride -= L; foot ^= 1; const q = room(cam.pos); snd.step(F.run ? .95 : F.sneak ? .2 + .3 * Math.hypot(vel.x, vel.z) : .62, foot ? .12 : -.12, false, q === 'k' || q === 'w' || q === 't'); }
  cam.pos.y += (1.55 + W.ground(cam.pos) - cam.pos.y) * Math.min(1, dt * 6); return calm ? 0 : Math.sin(stride / L * Math.PI) * .026 * Math.min(1, d / dt / 1.2 || 0);
}
function limit(y, p) { const T = cam.turn; cam.lim = [y, p]; cam.by = T ? T.y1 : cam.yaw; cam.bp = T ? T.p1 : cam.pitch; }

// ---------- Arayüz
// Öbür parmak çubuktayken tarayıcı "click" üretmez; bu yüzden parmak kalkınca çalışır. detail 0: klavye ve test
function press(b, fn) { b.onpointerup = e => { const r = b.getBoundingClientRect(); if (e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12) fn(); }; b.onclick = e => { if (!e.detail) fn(); }; }
const goalEl = $('goal'), sub = $('sub'), ch = $('choices'); let goalNode = null, skip = 0;
let hintT = 0; function goal(text, node = null) { goalEl.textContent = tr(text); if (node !== goalNode) hintT = t + 9; goalNode = node; }
async function say(text, who = 'man', hold = 0, own) {
  if (F.iz && !own) await until(() => !F.iz);
  text = tr(text); sub.className = who; sub.textContent = text; const d = Math.max(1.7, .7 + text.length * .058) + hold; if (who === 'man') { snd.presence(); } if (who === 'man') man.talk = Math.min(d - .5, text.length * .055);
  const s = skip, t0 = t; await until(() => t > t0 + d || (skip > s && t > t0 + .35)); sub.textContent = '';
}
function choose(list, time = 0) {
  return new Promise(res => {
    let done = false; const end = t + time; ch.replaceChildren(); $('timer').hidden = !time;
    const pick = i => { if (done) return; done = true; ch.replaceChildren(); $('timer').hidden = true; until(() => true).then(() => res(i)); };
    list.forEach((x, i) => { const b = document.createElement('button'); b.textContent = tr(x); press(b, () => { snd.click(); pick(i); }); ch.append(b); });
    if (time) until(() => { $('timer').firstElementChild.style.transform = `scaleX(${clamp((end - t) / time, 0, 1)})`; return done || t > end; }).then(() => pick(-1));
  });
}
function phone(html, buttons, paper) {
  const d = document.querySelector('.dev'); d.classList.toggle('paper', !!paper); const p = $('ph'); p.innerHTML = html; cevir(p); $('phone').hidden = false; d.scrollTop = 0; F.busy = true;
  return new Promise(res => buttons.forEach((x, i) => { const b = document.createElement('button'); b.textContent = tr(x); press(b, () => { if ($('phone').hidden) return; $('phone').hidden = true; F.busy = false; snd.click(); until(() => true).then(() => res(i)); }); p.append(b); if (paper) { const L = [...p.querySelectorAll('p')]; b.hidden = true; L.forEach(x => x.classList.add('ink')); (async () => { await wait(.5); for (const x of L) { x.classList.add('in'); snd.low(); await wait(.7 + x.textContent.length * .045); } b.hidden = false; })(); } }));
}
function holder(label, g = '') {
  const b = $('hold'), ax = /[ud]/.test(g), sg = /[lu]/.test(g) ? -1 : 1; let x0 = 0, k0 = 0; b.hidden = false; b._on = false; b.className = g && 'sur ' + g; b.dataset.g = g; b._k = g ? 0 : 2; b._v = 0; b._m = t; b.lastElementChild.textContent = tr(label); b.firstElementChild.style.transform = 'scaleX(0)';
  b.onpointerdown = e => { b._on = true; x0 = ax ? e.clientY : e.clientX; k0 = b._v; b._m = t; if (g) b._k = k0 + .03; b.setPointerCapture?.(e.pointerId); };
  b.onpointermove = e => { if (g && b._on) b._m = t, b._k = k0 + .03 + sg * ((ax ? e.clientY : e.clientX) - x0) / (ax ? 170 : b.clientWidth * .62); };
  b.onpointerup = b.onpointercancel = () => b._on = false; b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); b._on = true; b._k = 2; } }; b.onkeyup = b.onblur = () => b._on = false; b._set = x => { b._on = x; if (x) b._k = 2; }; return b;
}
// Hızlı basma: her dokunuş sayılır
function masher(label) { const b = holder(label); b.className = 'mash'; b._n = 0; b.onkeydown = null; b.onpointerdown = e => { b._n++; b._on = true; b.setPointerCapture?.(e.pointerId); }; b._set = x => { if (x && !b._on) b._n++; b._on = x; }; return b; }
// Korkutucu eylem: basılı tuttukça ağır ağır ilerler, bırakınca geri çekilir. at: [oran, olay] listesi, her biri bir kez
// hnd: { a: 'R'|'L', put(kol, k), s, e, keep } elin uzandığı aralık; g: kaydırma yönü
async function dread(label, need, { to, look, tick, slip, track, at = [], fov = 15, hnd, g } = {}) {
  const HS = [].concat(hnd || []);
  F.busy = true; F.dread = true; endStick(); await until(() => !cam.move); cam.turn = null; cam.lim = null; const p0 = cam.pos.clone(), y0 = cam.yaw, q0 = cam.pitch, end = to || p0, [ya, q1] = look ? aim(end, look) : [y0, q0], y1 = near(ya, y0), f0 = cam.fov, T0 = snd.tension, b = holder(label, g), left = at.slice(), arm = HS.map(h => el.on(el[h.a || 'R'], a => h.put(a, b._v), 7, 0, h.eb)); let v = 0, last = t, br = t + .8, was = false; snd.duck(.5, .3); snd.breath(true, .8);
  await until(() => {
    const dt = t - last; last = t; if (slip && was && !b._on && v > need * .12 && v < need) slip(); was = b._on; if (g && b._on && t - b._m > 2.4) b._k = Math.max(b._k, b._v + .05); { const w = b._on ? Math.min(v + dt * (1.12 - .42 * v / need), Math.max(b._k * need, v - dt * .45)) : v - dt * .45; v = clamp(w, 0, need); } const k = b._v = v / need,  e = k * k * (3 - 2 * k); snd.focus = .35 + .65 * k; snd.tension = Math.max(T0, .55 + .45 * k); snd.strings = .16 + .85 * k * k; $('dread').style.opacity = .25 + .55 * k; cam.fov = f0 - fov * e; cam.shake = Math.max(cam.shake, calm ? 0 : .0045 * k);
    cam.pos.lerpVectors(p0, end, e); if (track) { const [a, q] = aim(cam.pos, look), m = Math.min(1, k * 2.2), g = m * m * (3 - 2 * m); cam.yaw = y0 + (near(a, y0) - y0) * g; cam.pitch = q0 + (q - q0) * g; } else { cam.yaw = y0 + (y1 - y0) * e; cam.pitch = q0 + (q1 - q0) * e; } if (t > br) { br = t + 2.3 - 1.1 * k; snd.scared(.35 + .55 * k); } while (left.length && k >= left[0][0]) left.shift()[1](); tick?.(e, k); arm.forEach((a, i) => { const h = HS[i], s = h.s ?? .15; a.drive = clamp((k - s) / ((h.e ?? .6) - s), 0, 1); }); b.firstElementChild.style.transform = `scaleX(${k})`; return k >= 1;
  });
  if (arm.length) { for (const a of arm) { a.drive = null; a.k = 1; } HS[0].keep ? wait(HS[0].keep).then(() => el.off(5)) : el.off(5); } b.hidden = true; b.className = ''; F.dread = false; snd.focus = 0; snd.strings = 0; cam.fov = f0; $('dread').style.opacity = 0;
}
function holdDown(label, need, limitS) { // basılı tutma: true = başardı
  const b = holder(label); let v = 0; const end = t + limitS; let on = false;
  let last = t, hits = 0; return until(() => {
    const dt = t - last; last = t; on = b._on; v = clamp(v + (on ? dt : -dt * .6), 0, need); const k = v / need;
    if ((hits === 0 && k > .26) || (hits === 1 && k > .46)) { hits++; v -= need * .17; snd.pound(1, 0, 1); snd.creak(0, .07, 4); snd.scared(.7); cam.shake = calm ? 0 : .05; } // karşıdan yüklenir
    if (k > .6 && grip.visible) { grip.visible = false; man.arms[0].userData.h.visible = true; man.reach = null; snd.knock(1, 0, .7); snd.presence(); } // parmaklar çekilir
    W.doorT = .84 * (1 - v / need) + .02; cam.shake = Math.max(cam.shake, on ? .006 : 0); b.firstElementChild.style.transform = `scaleX(${v / need})`; return v >= need || t > end;
  }).then(() => { b.hidden = true; return v >= need; });
}
const fade = async (v, s = .5) => { const e = $('fade'), a = +e.style.opacity || 0, t0 = t; await until(() => { const k = clamp((t - t0) / s, 0, 1); e.style.opacity = a + (v - a) * k; return k >= 1; }); };
function card(html, solid, son) { const c = $('card'); c.hidden = false; c.className = solid ? 'solid' : ''; $('cardin').innerHTML = html; cevir($('cardin')); cikis($('cardin'), son); return c; }

// Eylem düğmeleri, eşya işaretleri ve ipucu oku
const pool = [], pv = V(); let actKey = '', edgeP = null;
const reach = a => (!a.r || a.r === room(cam.pos)) && near2(a.p, a.d) && (facing(a.p, .35) || near2(a.p, .6));
function route(a, b) { if (a === b) return b; const q = [[a]], seen = { [a]: 1 }; while (q.length) { const p = q.shift(), l = p.at(-1); if (l === b) return p[1]; for (const n of N[l].to) if (!seen[n]) { seen[n] = 1; q.push([...p, n]); } } }
function nearest() { const q = room(cam.pos); let b = 'mid', d = 99; for (const k in N) if (room(N[k].p) === q) { const e = Math.hypot(N[k].p.x - cam.pos.x, N[k].p.z - cam.pos.z); if (e < d) { d = e; b = k; } } return b; }
function hint() { if (!goalNode) return null; const q = room(cam.pos); if (room(N[goalNode].p) === q) return (ACT.find(a => a.go && a.r === q && a.on()) || N[goalNode]).p; const a = nearest(), n = route(a, goalNode); return near2(N[a].p, .8) || room(N[n].p) === q ? N[n].p : N[a].p; }
function spots() {
  const ok = can(), w = stage.clientWidth, h = stage.clientHeight, q = room(cam.pos), marks = []; $('row').hidden = !ok; if (!ok && stick.id != null) endStick(); if (ok && tut && stick.id == null) geriTut();
  const acts = ok ? ACT.filter(a => a.on() && reach(a)).sort((a, b) => !!a.go - !!b.go) : [], lab = a => typeof a.l === 'function' ? a.l() : a.l, key = acts.map(lab).join('|');
  if (key !== actKey) { actKey = key; $('acts').replaceChildren(...acts.map(a => { const b = document.createElement('button'); b.textContent = tr(lab(a)); if (a.go) b.className = 'goal'; press(b, () => { if (!can() || !a.on()) return; a.do ? a.do() : (snd.click(), emit(a.go)); }); return b; })); }
  if (ok) for (const a of ACT) if (!a.mute && a.on() && (a.r === q || (!a.r && near2(a.p, 2))) && (a.go || near2(a.p, a.iz ? 3.6 : 2.6))) marks.push([a.p, !!a.go, 0, a.iz]);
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
function look(dx, dy) { const k = 2.5 * [.62, 1, 1.5][AY.look] / stage.clientWidth; cam.yaw -= dx * k; cam.pitch = clamp(cam.pitch - dy * k, -1.1, .9); }
const keys = {}; addEventListener('keydown', e => { keys[tus(e)] = 1; if (e.key === ' ' && !$('hide').hidden) { e.preventDefault(); hid.on = true; } if (e.key === ' ' && !$('hold').hidden && !e.repeat && document.activeElement !== $('hold')) { e.preventDefault(); $('hold')._set?.(true); } if (/^q$/i.test(tus(e))) cam.back = true; if (/^[1-4]$/.test(e.key)) (ch.children[e.key - 1] || (!$('msg').hidden && $('msg').querySelector('.cev').children[e.key - 1]) || null)?.click(); if (e.key === 'e' || e.key === 'E') $('acts').lastElementChild?.click(); }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; }); addEventListener('keyup', e => { keys[tus(e)] = 0; if (e.key === ' ') { hid.on = false; $('hold')._set?.(false); } if (/^q$/i.test(tus(e))) cam.back = false; });
{ const b = $('back'); b.onpointerdown = e => { cam.back = true; b.className = 'on'; b.setPointerCapture?.(e.pointerId); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { cam.back = false; b.className = ''; }; }

// ---------- Duraklatma ve ayarlar. Sayfa arkaya alınınca oyun kendiliğinden durur
const AY = { look: 1, light: 1, vib: 1 }; try { Object.assign(AY, JSON.parse(localStorage.getItem(ayarAdi('kbv-ayar')))); } catch {} sesDugmesi($('snd'), snd, AY); cikis($('pause'));
let halt = false; const expo = () => { renderer.toneMappingExposure = 1.5 * [.78, 1, 1.45][AY.light]; }; expo();
function drawPause() {
  $('pgoal').textContent = goalEl.textContent ? tr('Sıradaki iş: ' + goalEl.textContent) : ''; const f = S.iz || []; $('pfind').innerHTML = CP2.includes(S.cp) || !f.length ? '' : `<li>Evdeki tuhaflıklar: ${f.length}/${IZ.length}</li>` + f.map(k => `<li class="no">${IZ.find(x => x.k === k).s}</li>`).join(''); cevir($('pfind'));
  $('pset').replaceChildren(...[['look', 'Bakış hızı', ['Yavaş', 'Normal', 'Hızlı']], ['light', 'Parlaklık', ['Koyu', 'Normal', 'Aydınlık']], ['vib', 'Titreşim', ['Kapalı', 'Açık']]].map(([k, l, o]) => { const d = document.createElement('div'), s = document.createElement('span'), g = document.createElement('div'); d.className = 'set'; s.textContent = tr(l); g.className = 'seg'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', tr(l)); o.forEach((x, i) => { const b = document.createElement('button'); b.textContent = tr(x); b.setAttribute('aria-pressed', AY[k] === i); b.onclick = () => { AY[k] = i; expo(); try { localStorage.setItem(ayarAdi('kbv-ayar'), JSON.stringify(AY)); } catch {} drawPause(); renderer.render(W.scene, camera); }; g.append(b); }); d.append(s, g); return d; }));
}
function pause(v) { if (v === halt || (v && (!F.go || over || !$('card').hidden))) return; halt = v; $('pause').hidden = !v; snd.hold(v); endStick(); tut = null; hid.on = false; cam.back = false; if ($('hold')._on) $('hold')._on = false; if (v) { drawPause(); $('pgo').focus?.({ preventScroll: true }); } }
$('pz').onclick = () => pause(true); $('pgo').onclick = () => pause(false); $('pnew').onclick = () => { pause(false); CP2.includes(S.cp) ? begin(fresh2(saved)) : begin(fresh(), true); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); }); addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') pause(!halt); });

// ---------- Saklanma
const hid = { spot: null, air: 1, noise: 0, on: false, gasp: 0, lock: false };
{ const b = $('breath'); b.onpointerdown = e => { hid.on = true; b.setPointerCapture?.(e.pointerId); }; b.onpointerup = b.onpointercancel = () => hid.on = false; b.onclick = e => e.preventDefault(); }
async function hide(k) {
  F.busy = true; hid.spot = k; hid.air = 1; hid.noise = 0; pl.on = S.item === 'torch'; if (S.item === 'torch') leak(); const h = HIDE[k]; if (k === 'drape') W.setCurtain(true);
  snd.creak(0, .03); await fly(h.p, h.look, 1); limit(.55, .28); $('hide').hidden = false; $('out').hidden = false; emit('hidden');
  if (k === 'drape') say('Perde yere kadar inmiyor. Ayaklarım görünüyor.', 'think');
}
press($('out'), () => { if (!hid.lock) leave(); });
// Büyük acil düğme: basılırsa true
async function panic(text, sec, u = until) { const b = $('mute'); let hit = false; b.textContent = tr(text); b.hidden = false; press(b, () => { hit = true; }); const e = t + sec; await u(() => hit || t > e); b.hidden = true; return hit; }
async function leak() { F.leak = true; await until(() => !cam.move); const ok = await panic('Feneri söndür!', 99); if (ok) { F.leak = false; pl.on = false; snd.click(); } }
// Bıçak: yakalanınca bir kez kurtarır. Bu sırada bölümün geri kalanı donar
async function rescue() {
  if (S.item !== 'knife' || frz) return false; frz = true; const g = man.g, keep = [g.visible, g.position.clone(), g.rotation.y, man.torchOn, man.light, man.dy, man.low, man.look, W.slats.visible], y = cam.yaw, p0 = cam.pos.clone(), pt = cam.pitch, lim = cam.lim, fov = cam.fov, f = V(-Math.sin(y), 0, -Math.cos(y));
  $('hide').hidden = true; W.slats.visible = false; if (cam.pos.y < 1.2) cam.pos.y = 1.5; cam.move = cam.turn = null; cam.lim = [0, 0]; cam.by = y; cam.bp = 0; cam.fov = 64; man.low = false; man.lean = 0; man.torchOn = false; man.show(cam.pos.x + f.x * .95, cam.pos.z + f.z * .95, y); man.look = cam.pos; man.dy = cam.pos.y - 1.83; man.light = 1.7; man.smile = man.smileT = 1; snd.sting(.9); snd.tension = 1;
  const t0 = t; untilR(() => { const k = Math.min(1, (t - t0) / 1.7), d = .95 - .5 * k; if (!frz) return true; g.position.x = cam.pos.x + f.x * d; g.position.z = cam.pos.z + f.z * d; cam.shake = calm ? 0 : .012; return k >= 1; });
  const ok = await panic('Bıçağı savur!', S.bicakGordu ? 1.35 : 1.7, untilR); if (!ok) { frz = false; return false; }
  S.item = null; showHeld(); snd.blade(0); snd.slam(.7); $('red').style.opacity = .9; cam.shake = calm ? 0 : .07; man.smileT = -.2; man.tiltT = .5; const t1 = t; await untilR(() => { const d = .45 + 1.9 * Math.min(1, (t - t1) / .5); g.position.x = cam.pos.x + f.x * d; g.position.z = cam.pos.z + f.z * d; return t > t1 + .7; });
  sub.className = 'man'; sub.textContent = tr('Keskinmiş.'); $('fade').style.opacity = 1; await untilR(() => t > t1 + 1.9); sub.textContent = ''; $('fade').style.opacity = 0; $('red').style.opacity = 0;
  g.position.copy(keep[1]); g.rotation.y = keep[2]; g.visible = false; man.torchOn = keep[3]; man.light = 0; man.dy = keep[5]; man.low = keep[6]; man.look = keep[7]; man.tiltT = 0; W.slats.visible = keep[8]; cam.pos.copy(p0); cam.yaw = y; cam.pitch = pt; cam.lim = lim; cam.fov = fov; if (hid.spot) { $('hide').hidden = false; hid.noise = .25; hid.air = .7; } hid.cut = true; frz = false; return true;
}
async function heard() { if (!await rescue()) caught('Nefesini duydu.'); }
async function leave() { const k = hid.spot; if (!k) return; hid.spot = null; $('hide').hidden = true; cam.lim = null; pl.on = true; const n = { ward: 'bed', under: 'bed', tub: 'bath', drape: 'swin', seat: 'table' }[k]; await fly(N[n].p, k === 'ward' || k === 'under' ? V(-1, 1.4, 5.5) : null, .8); F.busy = false; emit('left'); }
function stealth(dt) {
  if (!hid.spot || frz || F.an) return; const d = man.g.visible ? Math.hypot(man.g.position.x - cam.pos.x, man.g.position.z - cam.pos.z) : 99, danger = hid.lock && !F.turned && d < 2.5 && room(man.g.position) === room(cam.pos);
  hid.gasp -= dt; const holding = hid.on && hid.gasp <= 0;
  if (holding) { hid.air -= dt / 9.5; if (hid.air <= 0) { hid.air = .12; hid.gasp = 1.8; hid.noise += .45; snd.gasp(); } } else hid.air = Math.min(1, hid.air + dt * .3);
  if (danger && !holding) hid.noise += dt * EV.ortu() / (hid.spot === 'seat' ? 3.4 : 2.4); else hid.noise = Math.max(0, hid.noise - dt * .05);
  hid.t = (hid.t || 0) - dt; if (!holding && hid.t < 0 && hid.gasp <= 0) { hid.t = 1.5; hid.in = !hid.in; snd.breath(hid.in, danger ? 1.5 : 1); }
  hid.mb = (hid.mb || 0) - dt; if (danger && hid.mb < 0) { hid.mb = 2.7; const [, p] = loc(man.g.position); if (EV.kis() === 1) snd.mbreath(clamp(.75 / (.5 + d * .5), .25, .8), p); }
  $('air').style.transform = `scaleX(${clamp(hid.air, 0, 1)})`; $('noise').style.transform = `scaleX(${clamp(hid.noise, 0, 1)})`; $('breath').className = hid.gasp > 0 ? 'gasp' : holding ? 'on' : '';
  $('red').style.opacity = danger ? .35 * EV.kis() + hid.noise * .6 : hid.noise * .4; snd.tension = danger ? 1 : hid.lock ? .66 : .55; snd.strings = danger ? .8 + hid.noise * .4 : hid.lock ? .22 : .1;
  if (F.intro) hid.noise = Math.min(.9, hid.noise); if (hid.noise >= 1 && hid.lock) { hid.noise = .99; heard(); }
}
const room = p => p.x > 30 ? 't' : p.x < -1 ? (p.z < 4 ? 'k' : 'b') : p.x < 1 ? 'h' : p.z < 5 ? 's' : 'w';

// ---------- Adamın yürüyüşü
const seg = V();
async function go(points, sp = .95) {
  for (const [x, z] of points) {
    const a = man.g.position.clone(), b = V(x, 0, z), d = a.distanceTo(b), ry = near(Math.atan2(b.x - a.x, b.z - a.z), man.g.rotation.y), r0 = man.g.rotation.y; let t0 = t; if (d < .02) continue; man.walk = 1; let st = 0, dur = 0, son = t;
    await until(() => {
      { const dt = t - son; son = t; if (dur > 0) { dur -= dt; t0 += dt; if (dur <= 0) man.walk = 1; } else if ((dur = EV.basti(man.g.position)) > 0) man.walk = 0; }
      const s = (t - t0) * sp, k = Math.min(1, s / d); man.g.position.x = a.x + (b.x - a.x) * k; man.g.position.z = a.z + (b.z - a.z) * k; if (a.x > 30) man.dy = W.ground(man.g.position); man.g.rotation.y = r0 + (ry - r0) * Math.min(1, (t - t0) * 2.6);
      if (s > st * .62) { st++; seg.copy(man.g.position).setY(1.5).applyMatrix4(camera.matrixWorldInverse); const r = Math.hypot(seg.x, seg.z); const v = clamp(2.3 / (r + .9), .3, 1.25), q = room(man.g.position); snd.boot(v * EV.kis(), clamp(seg.x / 4, -.9, .9), q === 'k' || q === 'w'); if (!calm && r < 4) cam.shake = Math.max(cam.shake, .012 * v); } return k >= 1;
    }); man.walk = 0;
  }
}
async function face(x, z, s = .7) { const p = man.g.position, r0 = man.g.rotation.y, r1 = near(Math.atan2(x - p.x, z - p.z), r0), t0 = t; await until(() => { const k = Math.min(1, (t - t0) / s); man.g.rotation.y = r0 + (r1 - r0) * k; return k >= 1; }); }
async function flicker(n = 5) { for (let i = 0; i < n; i++) { W.flick = calm ? .5 : i % 2 ? 1 : .08; await wait(.05 + Math.random() * .12); } W.flick = 1; }

// ---------- Yakalanma
let over = false;
async function caught(why) {
  if (over || F.gone || F.an) return; F.gone = over = true; frz = false; if (F.pryk) ease[F.pryk] = (ease[F.pryk] || 0) + 1; cam.bk = 0; snd.strings = 0; waiters = []; clearUI(); F.go = false; F.busy = true; snd.tension = 1;
  if (cam.pos.y < 1.2 && room(cam.pos) !== 't') cam.pos.y = 1.5; cam.move = cam.turn = cam.lim = null; $('peep').hidden = true; W.slats.visible = false; grip.visible = false; man.arms[0].userData.h.visible = true; F.go = true; over = false; await AN.olum(); over = true; F.go = false;
  $('fade').style.opacity = 1; await wait(1.1); man.reach = null; man.arms[0].userData.h.visible = true; man.hide(); snd.tension = .1;
  const cp = saved.cp, two = CP2.includes(cp); card(`<h1>Seni buldu</h1><p>${why}</p><button id="again">${cp === 'dark' ? 'Elektrik kesildiği andan dene' : cp === 'door' ? 'Zil çaldığı andan dene' : two || cp === 'itis' || cp === 'sak' ? 'Bu andan yeniden dene' : 'Baştan dene'}</button><button class="alt" id="new">${two ? 'Bölümü baştan başlat' : 'Geceyi baştan başlat'}</button>`, true);
  $('again').onclick = () => begin(saved); $('new').onclick = () => two ? begin(fresh2(saved)) : begin(fresh(), true);
}
function clearUI() { el.clear(); $('hide').className = ''; ch.replaceChildren(); sub.textContent = ''; $('toast').style.opacity = 0; for (const i of ['timer', 'hold', 'hide', 'phone', 'peep', 'mute', 'skip', 'back']) $(i).hidden = true; lensOn = 0; cam.back = false; $('hold').className = ''; $('red').style.opacity = 0; $('dread').style.opacity = 0; snd.focus = 0; $('cap').style.opacity = 0; $('goz').hidden = true; M.sil(); goal(''); hid.on = false; }

const CH2 = { p: W.chair2.position.clone(), r: W.chair2.rotation.clone() };
// ================= BÖLÜM =================
function begin(from, prologue) {
  KO.iptal();  waiters = []; frz = false; over = false; S = { ...fresh(), ...structuredClone(from) }; clearUI(); saved = structuredClone(S); $('card').hidden = true; for (const k in F) delete F[k]; endStick(); vel.set(0, 0, 0);
  man.hide(); man.dy = 0; man.low = false; W.bedG.position.y = 0; for (const k in W.nook) if (W.nook[k].isObject3D) W.nook[k].visible = false; F.fill = 0; W.slats.visible = true; man.smile = man.smileT = .15; man.tilt = man.tiltT = 0; man.headDown = 0; man.stare = 1; man.lean = 0; man.arms[0].userData.h.visible = true; grip.visible = false; pl.on = true; hid.spot = null; hid.lock = false; hid.buzz = false; cam.shake = 0; cam.fov = 76; cam.bk = 0; W.scene.background.setHex(W.dayWas ? 0xb9c6cf : 0x070a10); man.key.color.setHex(0xffb878); man.reach = null; snd.strings = 0; snd.hush = 0;
  W.setStair(false); if (W.copy) W.setCopy(false); W.day = 0; W.doll.visible = true; W.mq.visible = true; W.hole.children[1].material.color.setHex(0xffc070); for (const m of [W.ayse, W.ayseUp, W.tape, W.pocket, W.helmet]) m.visible = false; W.chair2.position.copy(CH2.p); W.chair2.rotation.copy(CH2.r); snd.day = false; const two = CP2.includes(S.cp);
  const cp = two || S.cp === 'sak' ? 'dark' : S.cp === 'itis' ? 'door' : S.cp, late = cp === 'door' || cp === 'dark'; Object.assign(W, { siren: 0, flick: 1, handle: 0, power: cp === 'dark' ? 0 : 1, tvOn: S.tv, dim: cp === 'evening' ? 1 : late ? .72 : .88, showerT: 1, shower: 1 }); Object.assign(W.lamp, { hall: 1, salon: 1, kitchen: 1, bed: 1, bath: 1 }); W.clockOn = !late; W.shadeM.opacity = 0; W.water.visible = W.slip.visible = W.coat.visible = W.prints.visible = false; W.lever.rotation.z = 0;
  W.setCurtain(S.curtain, true); W.setLatch(S.latch); W.setBolt(true); W.setDoor(0, true); W.setInner('bed', true, true); W.setInner('bath', late, true); W.win.position.x = -3.6; W.note.visible = false; W.resetItems(); S.wedge = null; if (S.item) W.items[S.item].visible = false; if (S.clock) lay('clock', S.clock.x, S.clock.z); showHeld(); wt.st = 0; wt.look = wt.away = 0; wt.told = -1; wt.t0 = t; if (cp === 'evening') wt.t0 = t - 2; W.fog.material.opacity = late ? .35 : 0; W.refl.material.opacity = 0; W.rattle = 0; W.rock = 0; W.setDoll(late ? 2 : 0); W.lamp2 = 1; F.items = cp !== 'evening'; hid.cut = false; S.iz ||= []; S.sg ||= 0; W.holeOn = 1; EV.kur(); M.son = t - 9; W.cell.visible = W.fingers.visible = W.receipt.visible = false; man.raise = 0; W.lever.position.y = -.05; Object.assign(W.sill, { on: .3, x: 0, a: 0 }); camera.fov = 0;
  const set = cp !== 'evening'; W.plate1.visible = set; W.plate2.visible = set && S.plates > 1; W.phoneLit.visible = false; W.refresh(); clock({ evening: '23.31', signs: '23.44', door: '23.58', dark: '00.12' }[cp]); if (late) W.setTime(23, 52);
  put({ evening: 'sal', signs: 'table', door: 'sofa', dark: 'kit' }[cp]); if (cp === 'dark') [cam.yaw, cam.pitch] = aim(cam.pos, KWIN); if (cp === 'evening') { cam.pos.set(3.2, 1.55, 3); [cam.yaw, cam.pitch] = aim(cam.pos, V(3.72, 1.5, 0)); } $('fade').style.opacity = 1; F.go = true; if (two) return B2.start(S.cp); if (prologue && cp === 'evening') return intro(); fade(0, 1.2); ({ evening, signs, door, itis, dark, sak })[S.cp]();
}
// ---------- Penceredeki adam: bakıp gözünü kaçırınca bir adım yaklaşır
const wt = { st: 0, look: 0, away: 0 }, GZ = [-6.3, -4.1, -2.2], WT = ['Lambanın altında biri var.', 'Az önce daha uzaktaydı.', 'Bahçede. Bana bakıyor.'];
function place() {
    const g = man.g, inS = room(cam.pos) === 's';
    const z = GZ[wt.st], k = clamp((4.02 - cam.pos.x) / Math.max(.6, cam.pos.z), -.55, .62), x = inS ? 4.02 + k * -z : 4.2; if (!g.visible || Math.abs(g.position.z - z) > .01) { man.show(x, z, 0); man.smileT = .2 + wt.st * .3; man.headDown = 0; } g.position.x = x; g.rotation.y = Math.atan2(cam.pos.x - x, cam.pos.z - z); man.look = cam.pos; man.light = [.85, .8, .75][wt.st] * (S.isik.salon ? 1 : 1.5);
}
function watch(dt) {
  if (!F.watch || over || hid.spot) return; const inS = room(cam.pos) === 's', see = inS && !S.curtain && W.cur < .7 && facing(V(3.6, 1.4, 0), .84), g = man.g;
  if (see) {
    if (wt.away > 0) { wt.away = 0; wt.look = 0; } wt.look += dt; if (wt.look > .9 && g.visible && wt.told !== wt.st && !sub.textContent && t - wt.t0 > 6) { wt.told = wt.st; S.seen++; snd.low(); say(WT[wt.st], 'think'); } man.tiltT = wt.look > 2.5 || !S.isik.salon ? .32 : 0; if (!g.visible) place(); if (wt.st > 0) mood(Math.max(snd.tension, .4 + .15 * wt.st), .18 * wt.st);
  } else {
    wt.away += dt; if (wt.look > .9 && wt.away > 1.2 && wt.st < F.watch && S.isik.salon) { wt.st++; wt.look = 0; } if (S.curtain && inS && wt.away > 16 && wt.st < F.watch) { wt.st++; wt.away = 0; wt.look = 0; snd.cizik(loc(V(3.6, 1.5, 0))[1], .8); }
    place();
  }
}
const stopWatch = () => { F.watch = 0; man.hide(); man.tiltT = 0; };
const glance = (p, s = 1) => { if (can() && !drag && !facing(p, .97)) turnTo(p, s); }; // bakışı korkuya çevirir, sürükleyince bırakır
const clock = s => { $('clock').textContent = saat(s); const [h, m] = s.split('.'); W.setTime(+h, +m); };
const mood = (a, b = 0) => { snd.tension = a; snd.strings = b; };
async function jiggle(n = 2) { for (let i = 0; i < n; i++) { const t0 = t, [v, p] = loc(V(.4, 1, 0)); snd.rattle(p, 1.05 * Math.max(.5, v)); W.rattle = 1; await until(() => { const k = (t - t0) / .75; W.handle = Math.sin(Math.min(1, k) * Math.PI) * .62; return k >= 1; }); await wait(.25); } W.handle = 0; }
async function readPhone(...pages) { F.phone = true; snd.buzz(); W.phoneLit.visible = true; goal('Telefona bak', 'sofa'); const c = wait(15).then(() => F.phone && snd.buzz()); await evt('phone'); F.phone = false; W.phoneLit.visible = false; let r = 0; for (const [h, b] of pages) r = await phone(typeof h === 'function' ? h() : h, b); return r; }
// Dışarıdan çekilmiş fotoğraf: o an evin penceresi gerçekte nasıl görünüyorsa
function snapshot() {
  const pc = new THREE.PerspectiveCamera(50, camera.aspect, .05, 60); pc.position.set(3.75, 1.72, -2.5); pc.lookAt(4.0, 1.05, 1.6); pc.updateMatrixWorld(); const v = $('c'), c = document.createElement('canvas'), n = 420; c.width = n; c.height = n * .82; renderer.render(W.scene, pc);
  const g = c.getContext('2d'), w = v.width, h = w * .82; g.filter = 'contrast(1.1) brightness(1.5) saturate(.8)'; g.drawImage(v, 0, (v.height - h) / 2, w, h, 0, 0, c.width, c.height); g.filter = 'none'; for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.09)`; g.fillRect(Math.random() * n, Math.random() * n, 2, 2); } return c.toDataURL('image/jpeg', .8);
}

// Kapı açılmadıysa konuşma delikten görünür; kapıya vurunca oyuncu irkilip geri çekilir
let lensOn = 0; async function lens(v, quick) {
  if (lensOn === v) return; lensOn = v; const f = $('fade'); f.style.opacity = 1; await wait(quick ? .03 : .1); cam.move = cam.turn = cam.lim = null; el.off(30);
  if (v) { $('peep').hidden = false; cam.fov = 84; cam.pos.set(0, 1.55, -.09); [cam.yaw, cam.pitch] = aim(cam.pos, V(0, 1.7, -.82)); limit(.12, .08); man.light = 1.3; man.look = cam.pos; }
  else { $('peep').hidden = true; cam.fov = 72; cam.pos.set(0, 1.55, .98); [cam.yaw, cam.pitch] = aim(cam.pos, V(0, 1.28, 0)); limit(.3, .2); man.light = 0; for (const h of HND.door) el.on(el[h.a], h.put, 14); }
  fade(0, quick ? .1 : .2);
}
// Eşiğe gelen ayaklar: kapının altındaki ışıkta gölgesi yürür
async function feet(from, to, n = 5, v0 = .5, gap = .5) { const s = W.sill; s.x = from; s.y = from; s.a = 1; for (let i = 0; i < n; i++) { const q = Math.min(1, (i + 1) / n), [v, p] = loc(V(from + (to - from) * q, 0, 0)); s.x = from + (to - from) * q; snd.boot(Math.max(.3, v) * v0 * 1.6, clamp(p, -.6, .6)); await wait(gap); } if (Math.abs(to) > .4) s.a = 0; }

// Açılış: bölümün sonundan bir an
async function intro() {
  Object.assign(F, { busy: true, intro: true, quiet: true }); W.power = 0; W.adapt = 1; W.clockOn = false; W.setInner('bed', false, true); W.note.visible = false; hid.spot = 'ward'; hid.air = 1; hid.noise = 0; hid.lock = true; pl.on = false; cam.pos.copy(HIDE.ward.p); [cam.yaw, cam.pitch] = aim(cam.pos, HIDE.ward.look); limit(.5, .25);
  $('hide').hidden = false; $('out').hidden = true; let seen = 0; try { seen = localStorage.getItem('kbv-acilis'); localStorage.setItem('kbv-acilis', 1); } catch {} let gone = false; const go2 = () => { if (gone) return; gone = true; waiters = []; W.power = 1; begin(fresh()); }; $('skip').hidden = !seen; press($('skip'), go2);
  fade(0, 1); W.flash = 1.3; snd.thunder(); snd.thump(.3, .7); await wait(1.2); man.show(0, 3.4, 0); man.torchOn = true; man.light = 1.8; man.look = null; man.smileT = .6; say('Evin içinde.', 'think'); await go([[0, 5.45]], 1.15); await wait(.3);
  snd.creak(.1, .13, 14); W.setInner('bed', true, false, .8); await wait(1.5); snd.scared(.8); say('Nefesini tut.', 'think'); await go([[-1.5, 5.45], [-2.2, 5.4]], .9); await face(-3.4, 7, .7); await wait(.7); await say('Yatağınız hâlâ sıcak.', 'man', -.5); await go([[-3.5, 5.02]], .85); await face(-5, 4.85, .6); snd.hush = 1.6; man.look = cam.pos; man.light = 1.1; man.dy = -.075; await wait(1.25); man.smileT = 1; man.tiltT = .3; await wait(.75);
  $('hide').hidden = true; $('red').style.opacity = 0; $('skip').hidden = true; snd.hush = 1; await wait(.5); hid.spot = null; await AN.dolap(); W.slats.visible = true; man.hide(); await wait(1.3); $('cap').textContent = tr('40 dakika önce'); $('cap').style.opacity = 1; await wait(2.2); $('cap').style.opacity = 0; await wait(.6); go2();
}

async function evening() {
  store(S); F.free = true; F.watch = 1; mood(.12); await wait(1); await say('Saat gece on ikiye geliyor. Evde bir tek ben varım.', 'think'); await wait(.6);
  const i = await readPhone([`<p class="from">Annem, 23.12</p><p class="msg">Yarın akşam dönüyoruz. Kapıyı kilitle. Mutfak penceresinin mandalını da kapat, orası hep açık kalıyor.</p><p class="msg">Perdeyi çek kızım, dışarıdan evin içi görünüyor.</p>`, ['Yemek söyle']], [`<h2>Gece Lokma</h2><div class="ord"><p>Mantı, yoğurtlu</p><p>Teslimat: 35-40 dakika</p><p><b>Fişe porsiyon sayısı yazılır.</b></p></div>`, ['1 porsiyon sipariş et', '2 porsiyon sipariş et']]); S.portions = i + 1; wait(3.5).then(() => M.sor('kurye'));
  goal('Mutfaktan tabak al', 'kwin'); F.plates = true; await evt('plates'); F.plates = false; F.busy = true; S.plates = 1 + await choose(['Bir tabak al', 'İki tabak al']); F.busy = false; snd.click(); W.stack.children[4].visible = false;
  { F.table = true; const tb = evt('table'); goal('Masayı kur', 'table'); await until(() => can() && room(cam.pos) === 'h' && !F.iz); F.busy = F.quiet = true; endStick(); goal(''); snd.hush = 1.4; W.lamp.hall = .5; W.sill.on = .85; W.sill.x = W.sill.y = .7; turnTo(V(0, .34, 0), 1.2); await feet(.62, 0, 5, .75, .56);
    snd.hush = 4; mood(.55, .35); W.lamp.hall = .22; await wait(1.2); await say('Kapının önünde biri durdu.', 'think'); snd.mbreath(.7, 0); await wait(1.5); snd.nail(0, .45); W.handle = .22; await wait(1.1); W.handle = 0; await wait(.8); await feet(0, -.62, 4, .7, .5); W.sill.on = .3; snd.scared(.5); mood(.2); W.lamp.hall = 1; say('Zile basmadı. Gitti.', 'think'); F.busy = F.quiet = false; goal('Masayı kur', 'table'); await tb; } F.table = false; W.plate1.visible = true; W.plate2.visible = S.plates > 1; W.refresh(); snd.click(); await wait(.5); checkpoint('signs'); signs();
}

// Kapı çalmadan önceki işaretler: ayak sesi, musluk, kapı kolu, televizyon, fotoğraf
async function signs() {
  F.free = true; F.sway = .05; clock('23.44'); mood(.2); const sg = S.sg || 0, step = n => { S.sg = n; store(S); }; F.items = true;
  if (sg) { W.dim = .72; mood(.45, .1); W.lamp.bath = sg > 2 ? .6 : .3; W.lamp.hall = [0, 0, 0, .6, .6, .6][sg]; put(['table', 'sink', 'mid', 'sofa', 'table', 'end'][sg]); if (sg === 1) { W.setInner('bath', false, true); [cam.yaw, cam.pitch] = aim(cam.pos, V(1, 1.3, 5.9)); } if (sg > 2) { W.tvOn = S.tv; F.sway = .2; } if (sg > 3) W.fog.material.opacity = .5; if (sg > 4) W.setDoll(2); clock(['23.44', '23.47', '23.48', '23.51', '23.54', '23.57'][sg]); }
  if (sg < 1) {
  goal('Yemeği bekle'); await wait(1.4); if (!S.iz.length && !sub.textContent) say('Evde bir şeyler yerinde değil sanki.', 'think'); await wait(.8);
  F.watch = 2;
  await M.bitsin(20); await wait(2); M.sor('yalniz'); await wait(1); await M.bitsin(24); snd.pound(1, 0, 1); cam.shake = calm ? 0 : .02; F.sway = .13; await flicker(7); await wait(.6); snd.pound(2, .2, .9, .5); await say('Alt kattan geldi. Ama alt kat aylardır boş.', 'think');
  await wait(1.2); if (!S.item && !sub.textContent) { goal('Yemeği bekle'); }
  // Musluk
  W.water.visible = true; await wait(2.4); await say('Banyodan su sesi geliyor.', 'think'); goal('Banyoya bak', 'sink'); F.tap = true; mood(.4, .06); await until(() => room(cam.pos) === 'w' && can()); mood(.5, .16); await evt('tap'); F.tap = false; W.water.visible = false; snd.click(); goal('');
  snd.hush = 4.2; F.quiet = true; await wait(1.7); F.shade = .85; snd.whisper(.8, .16); glance(V(3.1, 1.15, 6.8), 1.6); await wait(1.3); snd.creak(.7, .04, 5); mood(.7, .45); await say('Perdenin arkasında biri var.', 'think'); goal('Duş perdesini aç', 'bath'); hintT = 0; F.creep = V(3.1, 1, 6.8); F.shower = true; await evt('shower'); F.shower = false; F.creep = null; F.busy = true; goal('');
  await dread('Sağa kaydır: perdeyi arala', 3.4, { g: 'r', hnd: HND.shower, to: V(2.2, 1.55, 6.34), look: V(3.3, 1.28, 6.33), fov: 9, at: [[.3, () => snd.hanger(.2, .5)], [.55, () => snd.mbreath(.5, .3)], [.8, () => { snd.hush = 1.4; }]], tick: k => { W.showerT = 1 - .16 * k; } }); await wait(.3); F.shade = 0; W.shadeM.opacity = 0; W.showerT = .16; snd.hush = 0; snd.hanger(.2, 1); snd.sting(.85); snd.scared(1); cam.shake = calm ? 0 : .025; mood(.45); await wait(1.7); await say('Kimse yok. Ama küvetin içi ıslak.', 'think'); F.busy = false; await wait(.7);
  F.jam = true; W.setInner('bath', false, false, 9); await until(() => W.idoor.bath.a < .25); snd.slam(1.1); snd.pound(1, -.4, 1.1); cam.shake = calm ? 0 : .05; W.lamp.bath = .3; W.lamp.hall = 0; W.setInner('bath', false, true); await wait(1.5); await say('Rüzgâr. Rüzgâr olmalı.', 'think'); F.jam = false; F.quiet = false; step(1);
  }
  if (sg < 2) {
  F.watch = 2;
  // Kapı kolu
  W.tvOn = true; F.news = F.fuzz = true; W.dim = .72; goal('Salona dön', 'sal'); mood(.45, .1); await until(() => room(cam.pos) === 'h' && can()); W.setInner('bath', true, false, 1);
  { const lim = t + 14; await until(() => (t > lim || (can() && cam.pos.z < 5.3) || room(cam.pos) !== 'h') && !F.iz); snd.hush = 2.5; const hall = room(cam.pos) === 'h'; W.lamp.hall = .42; if (hall) { F.busy = true; turnTo(V(.12, 1.12, 0), .8); } jiggle(1); await wait(1.6); await say('Kapının kolu oynadı.', 'think'); mood(.7, .4); if (hall) fly(V(0, 1.5, Math.min(cam.pos.z, 2.7)), V(.2, 1.08, 0), 2.6); W.sill.x = W.sill.y = 0; W.sill.a = 1; await jiggle(3); W.lamp.hall = 0; snd.pound(2, loc(V(0, 1, 0))[1], 1.1, .5); W.rattle = 1.5; cam.shake = calm ? 0 : .03; await wait(1.1); snd.scared(.9); F.busy = false; mood(.45, .1); W.showerT = 1; W.sill.a = 0; W.sill.x = .5; }
  step(2);
  }
  if (sg < 3) {
  F.watch = 2; W.tvOn = true; F.news = F.fuzz = true;
  // Televizyon
  await say('Televizyonu ben açmadım.', 'think'); goal('Televizyona bak', 'sofa'); F.creep = TV; await until(() => can() && room(cam.pos) === 's' && near2(TV, 2.6)); F.fuzz = false; await wait(.5);
  await say('...mahallede kapı kapı dolaşan bir adam aranıyor.', 'tv', .3); await say('Kendini kurye olarak tanıtıyor. Kapıyı açmayın.', 'tv', .3); await say('Evde yalnızsanız belli etm...', 'tv', -.3); F.fuzz = true; await wait(.7); snd.whisper(loc(TV)[1], .3);
  goal('Televizyonu kapat', 'sofa'); F.tvoff = true; await evt('tvoff'); F.tvoff = false; F.creep = null; goal(''); stopWatch(); F.quiet = true;
  await dread('Basılı tut: televizyonu kapat', 3.6, { hnd: HND.tv, to: V(2.2, 1.12, 4.02), look: V(1.46, .84, 4.2), fov: 20, at: [[.2, () => snd.whisper(0, .3)], [.5, () => snd.whisper(-.3, .4)], [.72, () => snd.whisper(.3, .55)]], tick: k => { F.loud = 1 + 2.4 * k; W.lamp.salon = 1 - .6 * k; } });
  F.loud = 1; W.tvOn = false; snd.click(); snd.powerdown(); snd.hush = 5; W.lamp.salon = .3; { const t0 = t; await until(() => { W.refl.material.opacity = .95 * clamp((t - t0 - .5) / 1.6, 0, 1); return t > t0 + 2.3; }); } snd.boot(.55, .1); await say('Ekranda bir yansıma var. Arkamda biri duruyor.', 'think'); snd.mbreath(.6, .35); await wait(.6);
  { const y = cam.yaw, B = V(cam.pos.x + Math.sin(y) * 2, 1.4, cam.pos.z + Math.cos(y) * 2); await dread('Sola kaydır: arkana dön', 4, { g: 'l', to: V(2.45, 1.5, 3.7), look: B, fov: 10, at: [[.12, () => snd.mbreath(.75, .5)], [.3, () => { W.refl.material.opacity = 0; }], [.45, () => snd.boot(.7, .7)], [.68, () => snd.mbreath(.95, .75)], [.88, () => { snd.hush = 1.6; }]] }); }
  await wait(.5); F.sway = .2; await say('Kimse yok.', 'think'); snd.hush = 2.4; await wait(1.5); snd.kulak(-.85, .9); snd.scared(.8); await wait(1.7); snd.boot(.8, loc(V(0, 1, 3))[1]); await wait(.7); snd.boot(.6, loc(V(0, 1, 5))[1]); W.lamp.salon = 1; await flicker(4); F.busy = false; F.news = F.fuzz = false; W.tvOn = S.tv; W.lamp.bath = .6; F.quiet = false; step(3); await wait(1.4);
  }
  if (sg < 4) {
  // Salon camı
  { const G = V(3.1, 1.6, 0); F.glass = true; let on = true; const nl = () => { const [v, p] = loc(G); snd.cizik(p, 1.05 * Math.max(.6, v)); }; nl(); (async () => { while (on) { await wait(4.2); if (on) nl(); } })(); await wait(1.5); await say('Bir şey camı çiziyor.', 'think'); goal('Pencereye bak', 'swin'); mood(.55, .2); F.creep = G; await until(() => can() && room(cam.pos) === 's' && !S.curtain && W.cur < .5 && near2(G, 2.1) && facing(V(3.5, 1.4, 0), .7)); on = false; F.creep = null; F.glass = false; F.quiet = true; F.busy = true; goal('');
    await dread('Basılı tut: cama yaklaş', 3.8, { to: V(3.02, 1.58, 1.02), look: G, at: [[.35, () => snd.glass(1, 0, .8)], [.62, () => snd.glass(2, 0, 1)], [.85, () => { snd.hush = 5; }]] }); await wait(1); W.lamp2 = .05; snd.click(); await wait(.35); W.lamp2 = 1; await wait(.3); W.lamp2 = 0; await wait(1); man.show(3.1, -.27, 0); man.look = cam.pos; man.light = 1.7; man.dy = -.1; man.smile = man.smileT = 1; W.lamp2 = 1; W.flash = .7; snd.palm(0, 1.2); snd.sting(1); snd.scared(1); cam.shake = calm ? 0 : .07; mood(.95, .8); await wait(1.3); man.tiltT = .3; await wait(1); W.lamp2 = 0; W.lamp.salon = .05; man.hide(); man.dy = 0; snd.hush = 2; await fly(V(3.09, 1.56, .56), V(3.09, 1.53, 0), 1.5); await AN.cam(); W.fog.material.opacity = 1; W.lamp2 = 0; await wait(1.2); W.lamp2 = 1; W.lamp.salon = 1; snd.low(); await wait(1.4); await say('Cama yazmış. İçeriden okunsun diye ters yazmış.', 'think'); F.busy = false; mood(.55, .15); step(4); await wait(.6); W.fog.material.opacity = .5; }
  }
  if (sg < 5) {
  // Yatağın altı
  F.quiet = true; { let on = true; const tk = () => snd.knock(3, loc(V(-3.4, .3, 6.8))[1], .85, .34); tk(); W.setDoll(1); (async () => { while (on) { await wait(4); if (on) tk(); } })(); await wait(1.4); await say('Yatak odasından tıkırtı geliyor.', 'think'); goal('Yatak odasına bak', 'bed'); mood(.55, .15); F.creep = V(-3.3, 0, 6.4); await until(() => { if (room(cam.pos) !== 'b') W.rock = .17; return can() && room(cam.pos) === 'b'; }); snd.chair(loc(V(-1.56, .5, 7.36))[1]); glance(V(-3.02, .85, 6.5), 1.2); say('O bebek şifonyerin üstündeydi.', 'think'); goal('Yatağın altına bak', 'bed'); F.under = true; mood(.62, .3); await evt('under'); on = false; F.under = false; F.creep = null; }
  F.busy = true; goal(''); const up = cam.pos.clone(); snd.creak(0, .04, 5); await dread('Aşağı kaydır: eğil ve bak', 3.8, { g: 'd', to: V(-3.35, .2, 7.12), look: V(-1.5, .36, 5.55), fov: 6, at: [[.3, () => snd.springs(0, .5)], [.6, () => { snd.pound(2, 0, .9, .3); cam.shake = calm ? 0 : .03; }], [.88, () => { snd.hush = 2; }]] }); limit(.3, .16); W.lamp.bed = .55; snd.hush = 3.5; await wait(1.5); await say('Bir şey yok.', 'think'); await wait(1);
  { const sondu = !S.isik.hall; if (sondu) { S.isik.hall = 1; EV.kur(); } W.lamp.hall = 1; if (sondu) wait(.9).then(() => say('O ışığı ben kapatmıştım.', 'think', -.5)); } W.lamp.bed = .9; F.shadow = true; man.show(.35, 5.9, -1.6); man.look = null; man.light = .5; man.headDown = 1; snd.click(); mood(.9, .5); await go([[0, 5.5], [-1.35, 5.5]], .75); snd.low(); await wait(1.2); snd.mbreath(.8, 0); await wait(.7); await face(-3.3, 6.6, 1.1); snd.scared(.4); mood(1, .95); await wait(1.7); await go([[-.4, 5.5], [0, 3.9]], .85); man.hide(); F.shadow = false; W.refresh(); W.lamp.hall = .6; await wait(.7); snd.creak(.5, .06, 8); snd.hush = 1.8; await wait(1.5); W.rock = .17; snd.springs(0, .5); snd.creak(-.3, .1, 5); await wait(1.1);
  cam.lim = null; W.setDoll(2); W.prints.visible = true; await fly(up.setY(1.55), V(-1, 1.3, 5.5), 1.2); F.busy = false; W.lamp.bed = .8; mood(.6, .2); goal('Koridora bak', 'end'); await until(() => can() && room(cam.pos) === 'h'); F.quiet = false; F.busy = true; snd.low(); fly(V(-.1, 1.5, Math.max(cam.pos.z, 5.2)), V(.02, .1, 3.2), 1.2); await wait(1); await say('Islak ayak izleri. Banyodan dış kapıya gidiyor.', 'think'); turnTo(V(0, 1.1, 0), 1.2); await say('Ama kapı içeriden kilitli.', 'think'); F.busy = false; step(5);
  }
  // Fotoğraf
  clock('23.57'); mood(.5, .14);
  await readPhone([() => `<p class="from">Bilinmeyen numara, 23.57</p><p class="msg pic"><img alt="Evinin dışarıdan çekilmiş fotoğrafı" src="${snapshot()}">${S.curtain ? (S.msj.perde === undefined ? 'Perdeyi neden çektin?' : 'Perde bir işe yaramaz.') : !S.isik.salon ? (S.msj.isik === undefined ? 'Işığı neden kapattın?' : 'Karanlıkta da görüyorum.') : S.plates < 2 ? 'Tek tabak.' : 'İkinci tabak kime?'}</p>`, ['Bu benim evim']], [`<h2>Gece Lokma</h2><div class="ord"><p>Siparişin <b>hazırlanıyor.</b></p><p>Kalan süre: 24 dakika</p></div><p class="from">Bilinmeyen numara, 23.58</p><p class="msg">Kapındayım.</p>`, ['Telefonu bırak']]);
  W.clockOn = false; W.prints.visible = false; await wait(1.2); S.sg = 0; checkpoint('door'); door();
}

async function door() {
  F.free = true; F.news = F.fuzz = false; F.sway = .06; W.dim = .72; W.lamp.hall = .85; snd.bell(); mood(.45, .08); goal('Kapıya git', 'door'); F.creep = V(0, 0, 0); man.show(0, -1, 0); man.look = null; man.headDown = 1; man.light = 0; man.smileT = .1;
  let ring = true; { const DR = V(0, 1.3, 0), pd = (n, v, g) => { const [q, p] = loc(DR); snd.pound(n, p, v * Math.max(.6, q), g); W.rattle = 1; if (!calm && q > .3) cam.shake = Math.max(cam.shake, .02); }; (async () => { await wait(2.6); while (ring) { if (ring) pd(3, 1, .42); await wait(4.2); if (ring) jiggle(2); await wait(4.4); if (ring) { snd.bell(); await wait(2.2); if (ring) pd(5, 1.25, .28); } await wait(4); } })(); }
  F.peep = true; await evt('peep'); ring = false; F.creep = null; F.peep = F.free = false; F.busy = true; goal(''); W.handle = 0;
  // Delik: önce kimse yok
  man.g.visible = false; await dread('Basılı tut: deliğe yaklaş', 3, { hnd: HND.door, to: V(0, 1.55, .2), look: V(0, 1.55, -1), at: [[.3, () => snd.mbreath(.5, 0)], [.66, () => { snd.pound(2, 0, 1.35, .24); W.rattle = 2; cam.shake = calm ? 0 : .07; snd.scared(1); }], [.9, () => { snd.hush = 2; }]] }); $('peep').hidden = false; cam.pos.set(0, 1.55, -.09); cam.fov = 84; [cam.yaw, cam.pitch] = aim(cam.pos, V(0, 1.7, -.82)); limit(.12, .08); lensOn = 1; snd.hush = 3.4; await wait(1.7); await say('Kimse yok.', 'think'); snd.hush = 1.6; await wait(1.3); await AN.delik(); W.sill.x = 0; W.sill.a = 1; W.sill.on = .6;
  man.show(0, -.88, 0); man.headDown = 1; man.light = 1.3; man.look = cam.pos; snd.mbreath(.6, 0); mood(.65, .3); await wait(1.5); man.headDown = 0; man.smileT = .55; await wait(.5); snd.low(); await wait(1.7); man.tiltT = .3; await say('Orada olduğunuzu görüyorum.', 'man', .4);
  man.tiltT = 0; man.smileT = .3; mood(.5, .08); 
  const lean = (z, dy = 0, s = 1, ry = 0) => { const g = man.g, z0 = g.position.z, d0 = man.dy, r0 = g.rotation.y, t0 = t; return until(() => { const k = Math.min(1, (t - t0) / s), e = k * k * (3 - 2 * k); g.position.z = z0 + (z - z0) * e; man.dy = d0 + (dy - d0) * e; g.rotation.y = r0 + (ry - r0) * e; return k >= 1; }); }; // deliğe eğilir, geri çekilir

  const opener = async () => { await lens(0); el.off(9); man.raise = 0; W.receipt.visible = false; S.opened = true; man.dy = 0; snd.lock(); W.setBolt(false); await wait(.4); snd.creak(0, .16, 14); W.setDoor(.84); man.show(.17, -.5, .06); man.light = 1.5; man.look = cam.pos; cam.lim = null; cam.fov = 60; await fly(V(.27, 1.6, 1.42), V(-.03, 1.55, -.62), 1.1); limit(.22, .16); grip.visible = true; man.arms[0].userData.h.visible = false; snd.pound(1, -.2, .9); snd.scared(.8); mood(.62, .14); };
  // 1
  W.receipt.visible = true; man.raise = 1; await say('İyi geceler. Siparişiniz geldi.');
  let c = await choose(['Kapıya bırakın, alırım.', 'Kapıyı arala'], 9);
  if (c === 0) { await say('Kapıya bırakın, alırım.', 'me'); await say('Yağmur yağıyor. Islanır.'); } else if (c === 1) { await opener(); await say('Hah. Merhaba.'); } else { await lens(0, 1); snd.pound(2, 0, 1.4, .3); W.rattle = 1.6; cam.shake = calm ? 0 : .05; snd.scared(.8); await wait(.9); await say(EV.isikVar() ? 'Işığınız yanıyor. Evde olduğunuzu biliyorum.' : 'Işıkları kapattınız. Demek evdesiniz.'); await lens(1); learn('Kapıyı açmaya korkuyorsun.'); }
  // 2
  if (!S.opened) {
    await say('Fiş imzalanacak. Biraz aralasanız yeter.'); c = await choose(['Fişi kapının altından atın.', 'Kapıyı arala'], 8);
    if (c === 0) { await say('Fişi kapının altından atın.', 'me'); await wait(.7); man.raise = 0; W.receipt.visible = false; man.look = null; await lean(-.44, -.2, 1.1, 1.35); snd.mbreath(.6, 0); await wait(.9); await say('Olur. Ama önce sesinizi biraz daha duymak isterim.'); await say('Kulağını kapıya dayadı.', 'think'); man.look = cam.pos; await lean(-.88, 0, .9); W.receipt.visible = true; } else if (c === 1) { await opener(); await say('Teşekkür ederim. Çok naziksiniz.'); } else { await lens(0, 1); snd.pound(3, 0, 1.35); W.rattle = 1.7; cam.shake = calm ? 0 : .05; snd.scared(.8); await wait(1.1); await say('Acelem yok.'); await lens(1); }
  } else { await say('Kurye arkadaş hastalandı, ben getirdim.'); }
  // 3
  if (!S.opened) { man.raise = 1; man.look = cam.pos; } await say('Fişte isim yok. Kimin adına yazayım?'); c = await choose(['Kemal Bey’in adına.', 'Deniz. Benim adıma.', 'İsim gerekmez.'], 8);
  if (c === 0) { await say('Kemal Bey’in adına.', 'me'); await say('Kemal Bey. Sesini hiç duymadım.'); } else if (c === 1) { await say('Deniz. Benim adıma.', 'me'); S.name = true; learn('Adın Deniz.'); man.smileT = .6; await say('Deniz. Güzel isim.'); } else if (c === 2) { await say('İsim gerekmez.', 'me'); await say('Peki. Sonra öğrenirim.'); } else await say('Kapı numarasını yazarım o zaman.');
  // Işık söner, geri gelir: daha yakındadır
  W.flick = .03; snd.hush = 1.6; man.raise = 0; W.receipt.visible = false; if (S.opened) { man.g.position.z = -.38; man.smileT = .8; } else { man.light = 0; await wait(.5); man.g.position.z = -.43; man.dy = -.22; man.smile = man.smileT = .9; man.look = cam.pos; } await wait(1.1); W.flick = 1; if (!S.opened) { man.light = 1.5; snd.sting(.5); snd.scared(.9); cam.shake = calm ? 0 : .03; } snd.low(); mood(.7, .25); await wait(.7); await say(S.opened ? 'Elektriğiniz de zayıfmış.' : 'Işığınız gitti geldi. Evin kablosu eski.');
  if (S.opened && S.item) await say({ torch: 'O feneri yüzüme tutmayın.', clock: 'Elinizdeki saat. Kaçı gösteriyor?', knife: 'Bıçağı bırakabilirsiniz.', chair: 'Sandalyeyi bana mı getirdiniz?' }[S.item]); else if (S.seen > 1) await say('Demin pencereden bana baktınız. Uzun uzun.');
  // 4
  if (!S.opened) { man.smileT = .25; await lean(-.8, 0, 1.2); } man.tiltT = .16; await say('Telefonumun şarjı bitti. İki dakika içeride beklesem?'); c = await choose(['Olmaz.', S.opened ? 'Girin.' : 'Kapıyı açayım.'], 8);
  if (c === 1) { if (!S.opened) { man.dy = 0; await opener(); } man.smileT = 1; await say('Kimse bunu ikinci kez sormama izin vermez.'); return caught('Onu içeri sen aldın.'); }
  if (c === 0) { await say('Olmaz.', 'me'); await say('Haklısınız. Gece vakti.'); } else { await lens(0, 1); await jiggle(1); snd.pound(4, 0, 1.5, .22); W.rattle = 2; cam.shake = calm ? 0 : .06; snd.scared(1); await wait(1); await say('Duymadınız galiba.'); await lens(1); }
  // 5
  mood(.82, .4); man.tiltT = 0; if (!S.opened) lean(-.375, -.262, 2.6); await wait(1.4); await say('Evde sizden başka kimse var mı?'); c = await choose(['Babam içeride, uyuyor.', 'Sizi ilgilendirmez.', 'Yalnızım.', ...(S.iz.length > 2 ? ['Bu eve daha önce girdiniz.'] : [])], 8);
  const seen = !S.curtain && S.isik.salon, alone = 'Evde yalnızsın.'; snd.hush = 1.6;
  if (c === 0) {
    S.father = true; await say('Babam içeride, uyuyor.', 'me'); man.smileT = .05; await wait(1.4);
    if (S.dedi === 'yalniz') { man.smileT = .9; snd.low(); await say('Bana yalnızım diye yazmıştınız.', 'man', .5); learn(alone); }
    else if (seen && S.plates < 2) { await say('Pencereden baktım.'); man.smileT = .9; snd.low(); await say('Masada tek tabak var.', 'man', .5); learn(alone); }
    else if (seen) { await say('Pencereden baktım. İki tabak vardı.'); await say('Birine hiç oturulmamış ama.'); S.fooled++; }
    else if (S.tv) { await say('Televizyonun sesi geliyor. Doğru.'); S.fooled++; }
    else if (!S.curtain && !S.isik.salon) { await say('Salonunuz karanlıktı. Kimseyi göremedim.'); S.fooled++; }
    else if (S.portions < 2) { man.smileT = .9; snd.low(); await say('Fişte bir porsiyon yazıyor.', 'man', .5); learn(alone); }
    else { await say('İki porsiyon. Peki. Öyle diyorsanız.'); S.fooled++; }
  } else if (c === 3) { await say('Bu eve daha önce girdiniz.', 'me'); man.smileT = -.1; snd.hush = 3; mood(1, .7); await wait(2.4); await say('Neyi fark ettiniz?', 'man', .5); await wait(.6); man.smileT = 1; snd.low(); await say({ yatak: 'Yatağınız çok rahat.', firca: 'Diş fırçamı atmamışsınız.', tabak: 'Dün akşamki yemeğiniz güzeldi.', kazak: 'Kazağınız bana dar geldi.', foto: 'Fotoğrafta bana bakıyordunuz.', anahtar: 'Yedek anahtarınız bende.', delik: 'Adımlarınızı ezberledim.' }[S.iz.at(-1)], 'man', .6); S.fooled++; S.knew = true; learn('Onu fark ettin.'); }
  else if (c === 1) { await say('Sizi ilgilendirmez.', 'me'); await say('Kızmayın. Sadece sordum.'); if (seen && S.plates < 2) { man.smileT = .8; snd.low(); await say('Zaten masada tek tabak gördüm.'); learn(alone); } else S.fooled++; }
  else if (c === 2) { await say('Yalnızım.', 'me'); man.smileT = 1; snd.low(); await say(S.dedi === 'baba' ? 'Hani babanız da evdeydi?' : 'Dürüst insanları severim.'); learn(alone); } else { man.smileT = .7; await say('Susmak da bir cevap.'); learn(alone); }
  checkpoint('itis'); itis(true);
}
// Ayrılış: gitmez, kapıyı zorlar
async function itis(cont) {
  W.sill.x = 0; W.sill.a = 1; W.sill.on = .6; if (!cont) { F.busy = true; F.news = F.fuzz = false; W.dim = .72; W.lamp.hall = .85; cam.pos.copy(N.door.p); [cam.yaw, cam.pitch] = aim(cam.pos, N.door.look); man.show(.17, -.5, .06); man.look = cam.pos; man.light = S.opened ? 1.5 : 0; if (S.opened) { W.setBolt(false); W.setDoor(.6, true); grip.visible = true; man.arms[0].userData.h.visible = false; cam.fov = 60; } else { man.show(0, -.62, 0); lensOn = 0; await lens(1); } await wait(.8); }
  if (S.opened) {
    await say('Afiyet olsun.'); await say('Elini kapıdan çekmiyor.', 'think'); mood(1, .9); man.smileT = 1; await wait(.7); await shove('dis', { from: .3, why: 'Kapıyı kapatamadın.' }); cam.fov = 76; await rams('dis', DIS); mood(.6, .1); await fly(N.door.p, N.door.look, .6);
  } else { man.smileT = .3; { const z0 = man.g.position.z, d0 = man.dy, t0 = t; until(() => { const k = Math.min(1, (t - t0) / 1.4); man.g.position.z = z0 + (-.9 - z0) * k; man.dy = d0 * (1 - k); return k >= 1; }); } await say('Paketi kapıya bırakıyorum. Afiyet olsun.'); man.look = null; W.sill.x = .62; W.sill.a = 0; await go([[.8, -1.02], [1.8, -1.15]], .95); man.hide(); await lens(0); await wait(.5); el.off(5); cam.lim = null; }
  F.busy = false; mood(.45, .06); F.lock = true; goal('Kapıyı kilitle', 'door'); await evt('lock'); F.lock = false; snd.lock(); W.setBolt(true); goal('');
  if (!S.opened) { // gitmemiş: kilidi zorlayıp kapıyı aralar
    F.busy = true; endStick(); turnTo(V(0, 1.42, 0), .5); snd.hush = 3; await wait(1.4); await say('Gitti mi?', 'think'); turnTo(V(0, .5, 0), .8); await feet(.62, 0, 4, .5, .42); snd.hush = 1.6; await wait(1.2); snd.mbreath(.8, 0); await wait(.7); turnTo(V(0, 1.42, 0), .25); for (let i = 0; i < 6; i++) { snd.boot(.6 + i * .14, 0); await wait(.17 - i * .008); }
    W.setBolt(false); snd.crash(1.2, 0); snd.jump(.75); cam.shake = calm ? 0 : .1; await shove('dis', { from: .3, fly: .12, why: 'Kapıyı kapatamadın.' }); await rams('dis', DIS); snd.lock(2); W.setBolt(true); mood(.6, .1); await fly(N.door.p, N.door.look, .6); F.busy = false;
  }
  F.free = true; await wait(1); await say(S.opened ? 'Elleri buz gibiydi.' : 'Motorun sesi hiç gelmedi.', 'think'); await say('155’i arıyorum. Hat dolu.', 'think');
  // Kapı altından fiş
  await wait(1.2); snd.boot(.8, 0); await wait(.5); snd.mbreath(.6, 0); W.slip.visible = true; { const t0 = t; await until(() => { const k = Math.min(1, (t - t0) / 1.3); W.slip.position.z = -.12 + .5 * k; return k >= 1; }); } F.slip = true; goal('Yerdeki fişi al', 'door'); await evt('slip'); F.slip = false; W.slip.visible = false; snd.hush = 2;
  await phone(S.portions < 2 ? '<p>GECE LOKMA</p><p>1 porsiyon mantı</p><p>Not: Yalnız yeme.</p>' : '<p>GECE LOKMA</p><p>2 porsiyon mantı</p><p>Not: Öbürü benim.</p>', ['Bırak'], true); mood(.55, .15);
  clock('00.09'); await wait(1); await readPhone([`<h2>Gece Lokma</h2><div class="ord"><p>Siparişin <b>yola çıktı!</b></p><p>Kuryen: <b>Ayşe</b></p><p>Tahmini varış: 14 dakika</p></div>`, ['Yola yeni mi çıktı?']]);
  goal(''); await say('O zaman kapıdaki kimdi?', 'think'); mood(.62, .22); await wait(.6);
  await hazirlik();
  // Mutfak camı
  { const tapOn = () => { const [v, p] = loc(KWIN); snd.glass(3, p, 1.15 * Math.max(.6, v), .4); }; tapOn(); await wait(1.6); await say('Mutfak camına vuruyorlar.', 'think'); goal('Mutfağa bak', 'kwin'); const stop = { on: true }; (async () => { while (stop.on) { await wait(4.5); if (stop.on) tapOn(); } })();
    W.lamp.kitchen = .3; F.creep = KWIN; await until(() => can() && room(cam.pos) === 'k'); mood(.75, .5); await until(() => can() && near2(KWIN, 2.1)); stop.on = false; F.creep = null; F.quiet = true; F.busy = true; goal(''); snd.hush = 3; W.lamp.kitchen = .08; await fly(V(-2.72, 1.6, 1.08), V(-2.74, 1.6, 0), 2.2); snd.scared(.7); await wait(1.5);
    man.show(-2.72, -.24, 0); man.look = cam.pos; man.light = 1.9; man.smile = man.smileT = 1; man.dy = -.12; W.flash = 1.4; snd.palm(0, 1.3); snd.sting(1); snd.thunder(); snd.scared(1); cam.shake = calm ? 0 : .08; mood(1, .9); await wait(1.15); man.tiltT = .3; await wait(.5); }
  checkpoint('dark'); snd.powerdown(); await flicker(5); W.power = 0; W.tvOn = false; man.hide(); man.dy = 0; await wait(.9); snd.nail(0, .7); await wait(1.4); F.busy = false; dark();
}

// Adam içeri girmeden önceki kısa süre: ev oyuncunun elinde. Eşya, kırık bardak, su sesi, ışık, mandal
async function hazirlik() {
  F.items = true; F.hazir = t; F.hz = t + 46; F.arm = !S.item && !S.clock; goal('Hazırlan'); mood(.5, .12); const ac = () => F.hazir && !over;
  (async () => { await say('Yine gelecek. Hazırlanmalıyım.', 'think'); if (F.arm) await say('Sandalye burada. Fener girişte, bıçak mutfakta, saat yatak odasında.', 'think', .6); if (ac() && S.bardak < 0) await say('Bardak kırarsam bastığında duyarım.', 'think'); if (ac() && !S.su) await say('Banyodaki musluk da sesimi örter.', 'think'); })();
  (async () => { await wait(9); if (!ac()) return; M.sor('kilit'); await wait(4); if (!ac()) return; await feet(.62, 0, 4, .55, .5); if (ac()) await jiggle(1); await wait(1.6); await feet(0, -.62, 4, .55, .45); await wait(5); if (ac()) snd.cizik(loc(V(3.6, 1.5, 0))[1], .8); await wait(6); if (ac()) snd.glass(2, loc(KWIN)[1], .5); })();
  await until(() => { if (F.arm && (S.item || S.clock)) F.arm = false; const k = F.hz - t; goalEl.textContent = tr(`Hazırlan: ${Math.max(0, Math.ceil(k))}`); return k <= 0 && !F.iz && can(); }); F.hazir = 0; F.arm = false; goal(''); await M.bitsin(9); await wait(1.2);
}

async function dark() {
  W.power = 0; W.tvOn = false; W.lamp.kitchen = 1; F.free = false; F.busy = true; F.quiet = true; F.sway = 0; mood(.7, .3); clock('00.12'); await wait(1.2); fly(V(-1.75, 1.55, 2.05), KWIN, 1.4); await say('Elektrik gitti.', 'think'); snd.window(loc(KWIN)[1]); await wait(.8);
  if (!S.latch) W.win.position.x = -3.9; await say(S.latch ? 'Pencereyi zorluyor.' : 'Pencere açılıyor.', 'think');
  const c = await choose(['155’i ara', 'Kaç'], 7); if (c === 0) { S.police = true; await say('155: Ekip gönderiyoruz. Saklanın, ses çıkarmayın.', 'me', .3); }
  // İçeri dalar: yatak odasına kaç, kapıyı yüzüne kapat
  if (S.latch) { snd.window(0); snd.palm(0, 1); await wait(1); } W.win.position.x = -4.5; snd.crash(1.2, 0); snd.glass(3, 0, 1.2, .1); W.flash = 1.4; cam.shake = calm ? 0 : .08; man.show(-2.95, .3, 0); man.dy = 0; man.look = cam.pos; man.light = 1.2; man.smile = man.smileT = 1; man.scream = 1; snd.scream(0, 1, true); mood(1, 1); await wait(.65);
  F.jam = true; W.setInner('bed', false, false, 12); turnTo(V(0, 1.4, 3), .35); F.run = true; goal('Kaç! Yatak odasına', 'end'); hintT = 0; await wait(.3); hunt1(1, (S.latch ? 2 : 1.4) + Math.min(2, ease.kos || 0)); F.busy = false; until(() => W.idoor.bed.a < .1).then(() => snd.slam(.8));
  await until(() => can() && near2(V(-.35, 0, 5.45), .8)); F.hunt = 0; F.chase = .62; man.g.position.set(-1.7, 0, 1.6); snd.crash(1, loc(man.g.position)[1]); await pry('bed'); calmDown(); await fly(V(-1.98, 1.55, 5.96), V(-1, 1.45, 5.7), .35); await shove('bed');
  await rams('bed', { n: 3, lines: [() => yell(S.name ? 'Deniz! Aç kapıyı!' : 'Açın kapıyı!'), () => yell('İçeride olduğunuzu biliyorum!')] }); snd.hush = 2; await wait(1); for (let i = 0; i < 5; i++) { snd.boot(.8 - i * .13, .3); await wait(.5); }
  F.jam = false; checkpoint('sak'); await say('Vurmayı bıraktı. Mutfağa döndü.', 'think'); sak(true);
}
// Saklanma: kapı uzun dayanmaz
async function sak(cont) {
  const time = S.latch ? 32 : 26; F.free = false; F.quiet = true; F.jam = false; W.power = 0; W.win.position.x = -4.5; clock('00.13'); mood(.85, .55); if (!cont) { W.setInner('bed', false, true); cam.pos.set(-2, 1.55, 5.7); [cam.yaw, cam.pitch] = aim(cam.pos, V(-4.5, 1.2, 5.6)); }
  F.busy = false; F.items = F.hide = F.run = true; goal('Saklan', 'bed'); let end = t + time, tucked = 0, n = 0; say('Bu kapı bir daha dayanmaz. Dolap. Yatağın altı. Küvet.', 'think');
  const sorar = async () => { S.saklanan = hid.spot; await wait(1.3); if (!hid.spot || hid.lock) return; const v = M.sor('nerede'); if (!S.sessiz) say('Telefon titriyor. Mutfaktan duyulur.', 'think', -.4); await v; if (S.yer && S.yer !== 'yok' && hid.spot && hid.spot !== 'drape') say(S.yer === (hid.spot === 'tub' ? 'bath' : 'bed') ? 'Doğruyu yazdım. Buraya gelecek.' : 'Yalan yazdım. Önce oraya bakacak.', 'think', -.4); };
  const count = () => until(() => { if (hid.spot && !tucked) { tucked = 1; end = Math.min(end, t + 7); sorar(); } if (M.mesgul && hid.spot) end = Math.max(end, t + 3); const left = end - t; if (left < time - 5 * (n + 1) && !tucked || tucked === 1 && left < 4.5 && ++tucked) { n++; const p = loc(KWIN)[1]; n % 2 ? snd.drawer(p) : snd.boot(.85, p); } goalEl.textContent = tr(`Saklan: ${Math.max(0, Math.ceil(left))}`); return left <= 0 && !(cam.move && F.busy); }); await count();
  if (!hid.spot && await rescue()) { F.hide = true; end = t + 11; await count(); } if (!hid.spot) return caught('Saklanmaya vaktin yetmedi.');
  hunt();
}

const pan = () => loc(man.g.position);
// Saklandığın yerde onun bıraktığı iz: şimşek çakınca görünür
const NOOK = {
  ward: [V(-4.476, 1.38, 5.47), 56, 'Dolabın içine yazılar kazınmış.', '“Salı yalnız. Cuma yalnız.” Geceleri burada durmuş.'],
  under: [V(-2.95, .05, 7.42), 58, 'Yatağın altında bir yastık var.', 'Ben üstte uyurken o burada yatmış.'],
  tub: [V(3.15, 1.13, 6.32), 62, 'Perdede bir el izi var.', 'İçeriden basılmış. Benden önce biri burada yatmış.'],
};
async function nook(s) {
  const n = NOOK[s]; if (!n) return; W.nook[s].visible = true; await wait(.8); if (hid.spot !== s || hid.cut) return; cam.lim = null; turnTo(n[0], 1.2); await wait(.7); snd.thunder(); const t0 = t, f0 = cam.fov, L = calm ? 5.6 : 6.2; let gone = false;
  until(() => { const u = t - t0; F.fill = gone || u > L + 1 ? 0 : (calm ? .9 : [1.5, .3, 1.7, .5][Math.min(3, u / .16 | 0)] ) * (u < .64 ? 1 : 1.5) * clamp(L + 1 - u, 0, 1); W.nook.glow(s === 'ward' ? F.fill * .16 : 0); cam.fov = f0 + (n[1] - f0) * Math.min(clamp(u / .8, 0, 1), clamp((L + 1 - u) / .8, 0, 1)); return gone || u > L + 1; }).then(() => { F.fill = 0; cam.fov = f0; });
  snd.sting(.4); await wait(.5); await say(n[2], 'think'); snd.scared(.6); await say(n[3], 'think', .1); if (hid.spot !== s) { gone = true; return; } turnTo(HIDE[s].look, 1); limit(.55, .28);
}
// Yatağın altı. İlk gelişinde yatağa uzanır, başını kenardan ters sarkıtır; ikinci gelişinde yere yatıp bakar
const ramp = async (s, f) => { const t0 = t; await until(() => { const k = clamp((t - t0) / s, 0, 1); f(k * k * (3 - 2 * k)); return k >= 1; }); };
async function sark() {
  const g = man.g, sag = (a, b, s) => ramp(s, k => { W.bedG.position.y = a + (b - a) * k; }); cam.lim = null; turnTo(V(-2.72, .24, 5.95), 1); await wait(1); snd.click(); man.torchOn = false; man.low = false; man.light = .3; await face(-2.9, 4, 1); await wait(.3);
  snd.springs(-.1, .5); await sag(0, -.03, .5); await wait(.3); if (hid.cut) return; await ramp(.7, k => { man.dy = .85 * k; }); g.visible = false; man.light = 0; snd.springs(0, .6); await sag(-.03, -.05, .5); if (hid.cut) return;
  await wait(.8); await say('Yatağınız yumuşakmış.', 'man', .1); snd.hush = 2.4; await wait(1.5); if (hid.cut || hid.spot !== 'under') return;
  cam.lim = null; turnTo(V(-3.06, .27, 6.1), 1.4); man.show(-3.06, 6.03, Math.atan2(cam.pos.x + 3.06, cam.pos.z - 6.03)); g.rotation.z = Math.PI; man.dy = 2.62; man.light = .5; man.smile = man.smileT = .3; man.look = V(-4.6, .3, 7.2); man.reach = V(-2.84, .41, 6.17); snd.nail(-.3, .4); snd.creak(-.2, .06, 9);
  const f0 = cam.fov; await wait(1); snd.mbreath(.9, -.1); await ramp(1.7, k => { man.dy = 2.62 - .53 * k; man.light = .5 + .3 * k; cam.fov = f0 - 12 * k; }); man.look = V(-2.7, .2, 7.6); await wait(.75); man.look = cam.pos; man.smileT = 1; snd.sting(.8); snd.scared(.9); await wait(1); F.fv = f0;
}
async function yat() {
  const g = man.g; await wait(.6); snd.click(); man.torchOn = false; man.low = false; man.light = 0; await wait(.45); g.visible = false; snd.thump(.1, .8); await wait(.4); snd.thump(.05, 1); await wait(.45); if (hid.cut || hid.spot !== 'under') return;
  cam.lim = null; turnTo(V(-2.78, .28, 5.95), .5); man.show(-4.42, 5.2, -.42); g.rotation.z = -Math.PI / 2; man.dy = .27; man.look = cam.pos; man.light = 1.1; man.smile = man.smileT = 1; snd.sting(1); snd.scared(1); const f0 = cam.fov; await ramp(1.4, k => { cam.fov = f0 - 14 * k; }); F.fv = f0; await wait(.5);
}
async function egil() {
  await wait(1); man.look = cam.pos; cam.lim = null; turnTo(V(2.62, 1.72, 5.9), 1.2); snd.creak(-.1, .05, 6); const l0 = man.light; await ramp(1.3, k => { man.lean = .24 * k; man.light = l0 + .35 * k; }); snd.mbreath(1, 0); man.smileT = 1; await wait(.9);
}
async function dogrul() {
  const g = man.g, f1 = cam.fov, f0 = F.fv || f1, ust = Math.abs(g.rotation.z) > 2; F.fv = 0; if (hid.cut) { cam.fov = f0; W.bedG.position.y = 0; return; }
  if (ust) { snd.creak(-.1, .06, 7); await ramp(.55, k => { man.dy = 2.09 + .63 * k; cam.fov = f1 + (f0 - f1) * k; }); snd.springs(0, .5); } else await ramp(.3, k => { man.light = 1.1 * (1 - k); cam.fov = f1 + (f0 - f1) * k; });
  g.visible = false; man.light = 0; await wait(.5); if (hid.spot === 'under') { turnTo(HIDE.under.look, .8); limit(.55, .28); } man.show(-2.9, 5.95, Math.PI); man.look = null; man.smileT = .4; man.dy = ust ? .85 : 0; if (ust) { await ramp(.35, k => { man.dy = .85 * (1 - k); W.bedG.position.y = -.05 * (1 - k); }); } snd.boot(1, pan()[1]); snd.click(); man.torchOn = true; man.light = .3; await wait(.25);
}
async function hunt() {
  hid.lock = true; $('out').hidden = true; F.hide = false; goal('Sessiz kal'); const s = S.hid = S.saklanan = hid.spot, alone = S.know.includes('Evde yalnızsın.'), rm = s === 'tub' ? 'bath' : 'bed', other = rm === 'bed' ? 'bath' : 'bed', hall = [0, 5.6], yalan = S.yer === other, dogru = S.yer === rm, kapi = yalan ? other : rm;
  man.show(-3, .95, 0); man.torchOn = true; man.light = .25; man.look = null; man.smileT = .5; man.headDown = 0;
  await go([[-2.6, 1.3]]); await wait(.8); snd.drawer(pan()[1]); await wait(1.6); snd.blade(pan()[1]); await say('Çekmeceden bir şey aldı.', 'think'); const nk = nook(s); await go([[-2.1, 2.1], [0, 2.7]]); await wait(.5);
  if (s === 'drape') { await go([[1.7, 2.6], [2.7, 1.6], [3.6, 1.15]]); await face(3.6, 0); man.look = cam.pos; await say('Ayakkabılarınızı içeride mi giyersiniz?'); if (!await rescue()) return caught('Perde ayaklarını örtmüyordu.'); return leaveHouse(); }
  await go([[1.8, 2.6], [3, 1.6]]); await nk; snd.chair(pan()[1]); await wait(1.1); snd.cutlery(pan()[1]); await say(S.name ? 'Deniz... Yemeğiniz soğuyor.' : 'Yemeğiniz soğuyor.', 'man', .3); await wait(.8); snd.chair(pan()[1]); await wait(.6); if (S.yer === 'yok') await say('Evde değilmişsiniz. Tabağınız sıcak ama.', 'man');
  // Kapının önünde durur: ayaklarının gölgesi alttan içeri vurur
  await go([[1.8, 2.6], [0, 3.3], [kapi === 'bed' ? -.5 : .5, kapi === 'bed' ? 5.45 : 5.95]]); await face(kapi === 'bed' ? -3 : 3, 5.7, .5); if (W.idoor[kapi].a < .06) { snd.hush = 2; await wait(1.5); snd.mbreath(.6, pan()[1]); await wait(1.1); snd.nail(pan()[1], .3); await wait(1); } await go([hall]);
  const enter = async k => { if (W.idoor[k].t > .5) return; if (S.wedge === k) { for (let i = 0; i < 2; i++) { snd.pound(1, pan()[1], 1.2); snd.creak(pan()[1], .06, 4); W.idoor[k].g.rotation.y = W.idoor[k].dir * .06; cam.shake = calm ? 0 : .015; await wait(.18); W.idoor[k].g.rotation.y = 0; await wait(.7); } S.wedge = null; const c = W.items.chair; snd.slam(1.1); snd.chair(pan()[1]); c.position.set(c.position.x + (k === 'bed' ? -.55 : .55), .2, c.position.z + .5); c.rotation.set(1.5, c.rotation.y, 0); W.setInner(k, true, false, 7); await wait(.8); W.refresh(); return; } snd.duck(1.6, .15); snd.creak(pan()[1], .2, 16); W.setInner(k, true, false, .8); await wait(1.9); };
  const suKapat = async k => { if (k !== 'bath' || !S.su) return; await go([[1.7, 6.1], [1.9, 7.05]]); await face(1.9, 7.8, .5); await wait(.4); EV.su(false); await wait(.7); await say(rm === 'bath' ? 'Şimdi sizi duyabilirim.' : 'Suyu açık unutmuşsunuz.', 'man'); if (rm !== 'bath') await go([[1.7, 6.1], hall]); };
  // Mesajda ne yazdıysan önce oraya bakar. Yazmadıysan yanlış odadan başlar
  if (dogru) { hid.noise = .2; await say(rm === 'bed' ? 'Yatak odası demiştiniz.' : 'Banyo demiştiniz.', 'man'); await wait(.4); }
  else {
    if (yalan) await say(other === 'bed' ? 'Yatak odası demiştiniz.' : 'Banyo demiştiniz.', 'man'); await enter(other); await face(other === 'bath' ? 3 : -3, 5.8); await wait(1.2); await suKapat(other);
    if (yalan) { await go(other === 'bed' ? [[-1.9, 5.5], [-3.3, 5.3]] : [[1.9, 6]]); other === 'bed' ? snd.hanger(pan()[1], .9) : snd.hanger(pan()[1], .7); await wait(1.4); snd.slam(.9); cam.shake = calm ? 0 : .02; await wait(.7); S.inandi = true; await say('Bana yalan söylediniz.', 'man', .4); await go([[other === 'bed' ? -1.7 : 1.7, other === 'bed' ? 5.5 : 6], hall], 1.2); }
    else await say(rm === 'bed' ? 'Önce burası. Sizi sona saklıyorum.' : 'Burada değil.', 'man'); await wait(.4);
  }
  const back = s === 'tub' ? [[1.7, 6], [0, 5.8]] : [[-1.7, 5.5], hall];
  const visit = async first => {
    if (hid.cut) { man.g.visible = true; hid.cut = false; } await enter(rm); if (F.leak) { say('Işığınız yanıyor.', 'man'); hid.noise = Math.min(.7, hid.noise + .45); F.leak = false; pl.on = false; $('mute').hidden = true; } if (s === 'ward') { await go([[-2.2, 5.45], [-3.55, 5.05]]); await face(-5, 4.85); } if (s === 'under') { await go([[-1.9, 5.5], [-2.9, 5.95]]); await face(-3.1, 7); } if (s === 'tub') { await go([[1.9, 6], [2.35, 5.95]]); await face(3.5, 5.8); }
    man.low = s === 'under'; man.look = first ? null : cam.pos; man.dy = s === 'ward' && !first ? -.075 : 0; man.light = first ? .7 : 1.1; man.smileT = first ? .4 : 1;
    if (!first && S.item === 'torch') { await wait(.7); if (await panic('Feneri yüzüne tut!', 2.4)) { pl.on = true; F.blind = true; snd.sting(.5); snd.click(); man.tiltT = .6; man.headDown = 1; await wait(.9); F.blind = false; pl.on = false; S.item = null; showHeld(); await say('Gözlerim.', 'man', -.4); say('Fenerin pili bitti.', 'think'); man.headDown = 0; return; } }
    if (s === 'under') await (first ? sark() : yat()); else if (s === 'tub') await egil(); else if (first && s === 'ward') { await wait(1.5); man.look = cam.pos; man.dy = -.075; man.light = 1; snd.mbreath(.8, 0); await wait(1.5); } else await wait(first ? 2.6 : 3.2);
  };
  const off = () => { if (man.lean) { const l0 = man.lean; ramp(.5, k => { man.lean = l0 * (1 - k); }); if (hid.spot === 'tub') { turnTo(HIDE.tub.look, 1.2); limit(.55, .28); } } man.light = .25; man.dy = 0; man.low = false; man.tiltT = 0; };
  // Kurulmuş saat: sesi nereden gelirse oraya gider
  let lured = false; const saat = S.clock; if (S.clock) { const c = S.clock, P = V(c.x, .1, c.z); let ring = true; (async () => { while (ring) { const [v, p] = loc(P); snd.alarm(p, .75 * Math.max(.3, v)); await wait(1.35); } })(); await wait(1.4); await say('Saat mi kurdunuz?', 'man');
    if (c.r === (rm === 'bed' ? 'b' : 'w')) { hid.noise = Math.min(.6, hid.noise + .35); await enter(rm); ring = false; snd.slam(.7); say('Saat benimle aynı odada çaldı.', 'think'); }
    else { lured = true; const pts = { h: [[0, 4.4]], s: [[0, 3.2], [1.8, 2.6]], k: [[0, 3], [-1.9, 2.1]], b: [[-1.6, 5.45]], w: [[1.7, 6]] }[c.r]; if (c.r === 'b') await enter('bed'); if (c.r === 'w') await enter('bath'); await go(pts, 1.2); await wait(.6); ring = false; snd.slam(.9); snd.glass(1, pan()[1], .5); W.items.clock.visible = false; await say('Akıllısınız.', 'man'); await say('Beni oraya çekti. Biraz nefes aldım.', 'think', -.3); await go([...pts.slice(0, -1).reverse(), hall]); }
    S.clock = null; }
  if (S.wedge === rm) { snd.creak(pan()[1], .05, 4); for (let i = 0; i < 3; i++) { snd.rattle(pan()[1], 1); W.idoor[rm].g.rotation.y = W.idoor[rm].dir * .03; await wait(.35); W.idoor[rm].g.rotation.y = 0; await wait(.45); } await say('Bu kapı açılmıyor.', 'man'); await say('Demek buradasınız.', 'man', .3); await wait(1); lured = true; F.sure = true; }
  if (yalan) lured = true; if (!lured) await visit(true); if (!lured) await say(!alone ? (S.father ? 'Babanız da mı saklanıyor?' : 'Kaç kişi saklanıyor burada?') : S.plates < 2 ? 'Tek tabak. Tek kişi. Tek nefes.' : 'Yalnız olduğunu biliyorum.', 'man', -.6); if (!lured) { if (s === 'under') await dogrul(); off(); man.look = null; await go(back); } await wait(1.6);
  // Telefonunu arar: önceden sessize aldıysan bulamaz
  await say('Telefonunuzu arıyorum.', 'man'); let quiet = false;
  if (S.sessiz) { await wait(2.4); quiet = true; await say('Susturmuşsunuz. Peki.', 'man'); await wait(.8); } else {
  hid.buzz = true; $('mute').textContent = tr('Telefonu sustur!'); $('mute').hidden = false; press($('mute'), () => { quiet = true; }); snd.buzz(1.3); mood(1, .9); { const e2 = t + 3.4; let nb = t + 1.1; await until(() => { if (t > nb && !quiet) { nb = t + 1.1; snd.buzz(1.3); hid.noise = Math.min(.8, hid.noise + .1); } return quiet || t > e2; }); if (quiet) { S.sessiz = true; M.ciz(); } } $('mute').hidden = true; hid.buzz = false;
  if (quiet) { await say('Telefonu susturdum.', 'think', -.5); if (!alone) { await wait(1); await say('Bir şey duydum sanki.', 'man'); await wait(1.6); } } else { await say('Telefonunuz çalıyor.', 'man'); hid.noise = Math.min(.55, hid.noise + .2); }
  }
  if (alone || !quiet || F.sure || (yalan && !saat)) { if (S.su && rm === 'bath') { await enter('bath'); await suKapat('bath'); } snd.low(); await visit(false); man.tiltT = .35; await wait(.7); if (s === 'under') await dogrul(); off(); await go(back); }
  leaveHouse();
}
async function leaveHouse() {
  if (hid.cut) { man.g.visible = true; hid.cut = false; }
  if (S.police) { W.siren = 1; await say('Dışarıdan mavi ışık vuruyor.', 'think'); } else { snd.bell(); await wait(1); await say('Dışarıdan bir kadın sesi: "Gece Lokma! Siparişiniz!"', 'think'); }
  await go([[0, 3.2], [0, 1.2]], 1.5); snd.lock(); snd.creak(pan()[1], .07); W.setBolt(false); W.setDoor(1.35); await wait(.8); await go([[.15, -1.2]], 1.4); man.hide(); F.bang = true; await wait(1.4);
  hid.lock = false; hid.noise = 0; mood(.45, .06); await wait(1); await say('Gitti.', 'think'); goal('Saklandığın yerden çık'); $('out').hidden = false; await evt('left'); after();
}

// Karanlıkta dış kapı, sigorta, geride kalan yağmurluk, not
async function after() {
  F.run = false; F.items = true; F.leak = false; F.shut = true; F.quiet = false; goal('Dış kapıyı kapat', 'door'); mood(.5, .12); await wait(1.4); say('Kapı açık kalmış. Rüzgâr çarpıyor.', 'think'); await evt('shut'); F.shut = false; F.bang = false; W.setDoor(0); await until(() => W.doorA < .08); snd.slam(.8); snd.lock(); W.setBolt(true); goal(''); await wait(.8);
  if (S.police) { await say('Polis: Etrafa baktık, kimse yok. Kapınızı kilitli tutun.', 'tv'); await wait(.5); W.siren = 0; } else await say('Kapının önünde yemek poşeti var. Kurye kaçmış.', 'think');
  M.sor('unuttum'); F.fuse = true; goal('Sigortayı kaldır: koridorun sonu', 'fuse'); mood(.62, .25); (async () => { await until(() => can() && cam.pos.z > 3.4 && room(cam.pos) === 'h'); for (let i = 0; i < 3 && F.fuse; i++) { snd.boot(.75, 0); await wait(.7); } if (F.fuse) say('Arkamda bir ses var.', 'think'); })(); await evt('fuse'); F.fuse = false; goal('');
  F.quiet = true; await dread('Yukarı kaydır: şalteri kaldır', 3.6, { g: 'u', hnd: HND.lever, to: V(.3, 1.55, 7.05), look: V(.9, 1.52, 7.2), at: [[.18, () => snd.boot(.5, -.5)], [.4, () => snd.boot(.75, -.55)], [.6, () => snd.boot(1, -.6)], [.78, () => snd.mbreath(1, -.6)], [.93, () => { snd.hush = 1.4; }]], tick: k => { W.lever.rotation.z = .5 * k; W.lever.position.y = -.05 + .1 * k; } });
  W.lever.rotation.z = .5; snd.lock(); await wait(.5); W.coat.visible = true; W.power = 1; W.dim = .6; W.tvOn = false; W.lamp.hall = 1; W.refresh(); snd.click(); W.setDoll(3); await flicker(9); mood(.6, .2); await wait(.5); await dread('Sola kaydır: arkana dön', 4, { g: 'l', to: V(.1, 1.55, 6.7), look: V(.62, 1.25, 1.62), fov: 22, at: [[.2, () => snd.mbreath(.8, -.4)], [.5, () => snd.springs(-.5, .4)], [.85, () => { snd.hush = 1.2; }]] }); snd.sting(.6); snd.scared(1); await say('Kapının yanında biri duruyor.', 'think'); F.busy = false; F.creep = V(.8, 0, 1.62); goal('Yavaşça yaklaş', 'mid');
  let chairGone = W.items.chair.position.x !== 4.2 || S.item === 'chair'; const seat = async () => { if (S.item === 'chair') { S.item = null; showHeld(); } W.items.chair.visible = true; F.items = false; W.plate2.visible = true; W.note.visible = true; W.chair2.position.set(4.55, 0, .98); W.chair2.rotation.set(0, .5, 0); W.refresh(); }; seat(); F.sway = .1;
  await until(() => can() && (room(cam.pos) === 's' || (room(cam.pos) === 'h' && cam.pos.z < 4.6 && facing(V(.8, 1, 1.62), .9)))); F.creep = null; goal('Salona bak', 'table'); if (room(cam.pos) === 'h') { F.busy = true; snd.low(); mood(.7, .5); fly(V(-.35, 1.55, Math.min(cam.pos.z, 3.1)), V(.8, 1.12, 1.62), 1.5); await wait(1.3); await say('Yağmurluk. Benim değil.', 'think'); snd.drip(.2, .3); await say('Hâlâ damlıyor.', 'think'); F.busy = false; await wait(.4); }
  snd.box(loc(V(4.2, .6, 2.7))[1], .16); F.creep = V(4.2, 0, 2); await at('table', 1.1); F.creep = null; snd.low(); mood(.55, .25); if (chairGone) await say('Sandalyeyi sofraya geri koymuş.', 'think'); await say(S.plates < 2 ? 'Ben masaya tek tabak koymuştum.' : 'Öbür sandalye çekilmiş. Oturağı ıslak.', 'think'); F.busy = true; endStick(); turnTo(V(4.2, .68, 2.66), 1.3); snd.low(); await say('Bebeği de benim yerime oturtmuş.', 'think', .4); F.busy = false; glance(V(4.2, .82, 1.76), .9); F.note = true; goal('Notu oku', 'table'); await evt('note'); F.note = false;
  await phone(S.name ? '<p>Yemek için teşekkürler, Deniz.</p><p>Yağmurluğumu almaya geleceğim. Alt kattayım.</p>' : '<p>Yemek için teşekkürler.</p><p>Yağmurluğumu almaya geleceğim. Adını da o zaman söylersin. Alt kattayım.</p>', ['Bırak'], true);
  F.busy = true; F.quiet = true; goal(''); snd.hush = 2.4; await wait(2.2); for (let i = 0; i < 3; i++) { snd.pound(1, 0, 1.2); F.sway = .2; cam.shake = calm ? 0 : .012; await wait(.85); } mood(.95, .9); snd.riser(1.6, .3); await wait(1.5); W.flick = .02; snd.powerdown(); snd.hush = 3; mood(.6, .4); await wait(1.3); await say('Yerdeki delikten ışık geliyor.', 'think', 0, 1); await AN.deliktekiGoz(); mood(.1); await wait(2); end();
}
function end() {
  const nx = fresh2(S); store(nx); try { localStorage.setItem(DONE, JSON.stringify(nx)); } catch {} bitti('kurye', 'b1', S.iz); const k = S.know, alone = k.includes('Evde yalnızsın.');
  card(`<h1>Bölüm 1 bitti</h1><p>${alone ? 'Sağ çıktın. Ama yalnız olduğunu biliyor.' : 'Sağ çıktın. Yalnız olduğundan emin olamadı.'}</p><h2>Senin hakkında öğrendikleri</h2><ul>${(k.length ? k : ['Hiçbir şey. Bu onu kızdırdı.']).map(x => `<li>${x}</li>`).join('')}${S.yl ? `<li>Ona ${S.yl} kez yalan söyledin.${S.inandi ? ' <span>Sonuncusuna inandı.</span>' : ''}</li>` : ''}</ul><h2>Evde fark ettiklerin: ${S.iz.length}/${IZ.length}</h2><ul>${IZ.filter(z => S.iz.includes(z.k)).map(z => `<li>${z.s}</li>`).join('')}${S.iz.length < IZ.length ? `<li class="no">${TR`${IZ.length - S.iz.length} tuhaflığı kaçırdın: ${liste([...new Set(IZ.filter(z => !S.iz.includes(z.k)).map(z => ({ s: 'salon', h: 'koridor', k: 'mutfak', w: 'banyo', b: 'yatak odası' })[z.r]))])}.`}</li>` : ''}</ul><button id="next">Bölüm 2: Alt Kat</button><button class="alt" id="again">Farklı seçimlerle oyna</button>`, true); $('next').onclick = () => begin(nx);
  $('again').onclick = () => begin(fresh(), true);
}

// ---------- Oyuncunun ellerinin uzandığı yerler
const h1 = V(), h2 = V(), h3 = V(), HND = {
  door: [['L', -1], ['R', 1]].map(([a, s]) => ({ a, s: .02, e: .3, put: (a, k) => el.to(a, h1.set(s * .25, 1.36 + s * .03, .047), h2.set(0, 0, 1), h3.set(-s * .12, 1, 0), 'duz') })),
  shower: { s: .04, e: .3, put: a => el.to(a, h1.set(3.045, 1.36, 7.9 - 1.82 * W.shower + .035), h2.set(-1, 0, .1), h3.set(0, .72, -.7), 'kanca') },
  tv: { s: .3, e: .9, put: a => el.to(a, h1.set(1.468, .553, 4.08), h2.set(.42, .85, 0), h3.set(-.9, .42, 0), 'goster') },
  lever: { s: .04, e: .32, put: a => el.to(a, h1.set(.845, 1.55 + W.lever.position.y, 7.2), h2.set(-1, 0, 0), h3.set(.1, 1, -.12), 'cimdik') },
  pocket: { s: .02, e: .3, eb: V(.34, -.2, .1), put: (a, k) => el.to(a, h1.set(.6 + .05 * clamp((k - .25) / .5, 0, 1), .985 - .1 * clamp((k - .25) / .5, 0, 1), 1.635), h2.set(.35, .86, -.41), h3.set(.7, -.5, -.45), 'sal') },
  bolt: { s: .04, e: .3, put: (a, k) => el.to(a, h1.set(.425 - .13 * k, 1.302, .072), h2.set(0, 0, 1), h3.set(-.4, .9, 0), 'cimdik') },
  push: [['L', -1], ['R', 1]].map(([a, s]) => ({ a, s: .1, e: .5, put: a => el.to(a, h1.set(41.3 + s * .15, -2.27 + s * .03, .082), h2.set(0, 0, 1), h3.set(-s * .1, 1, 0), 'duz') })),
  face: { s: .06, e: .32, put: a => { h1.set(0, 1.25, 0); h1.x = W.mq.position.x; h1.z = W.mq.position.z; h2.copy(cam.pos).sub(h1).setY(0).normalize(); h3.set(h2.z, 0, -h2.x); h1.addScaledVector(h3, .086).addScaledVector(h2, .028); h1.y = W.mq.position.y + .775; h3.multiplyScalar(.86).addScaledVector(h2, .5); el.to(a, h1, h2.copy(h3), h3.set(0, 1, 0), 'sal'); } },
  key: { s: .3, e: .85, put: a => el.to(a, h1.set(.62, 1.345, .112), h2.set(0, 0, 1), h3.set(-.25, 1, 0), 'cimdik') },
  drop: { s: 0, e: .05, eb: V(.36, -.34, .02), put: (a, k) => { W.cell.visible = true; W.cell.position.set(1.95 - .05 * k, 1.16 - .249 * k, 7.32 + .27 * k); W.cell.rotation.set(-.25 * (1 - k), .35, 0); el.to(a, h1.copy(W.cell.position).add(h3.set(.012, .012, -.01)), h2.set(0, 1, .1), h3.set(-.35, 0, 1), 'sal', .004); } },
  pad: { s: .12, e: .5, put: a => el.to(a, h1.set(-.928, 1.095, 5.832), h2.set(1, 0, 0), h3.set(0, 1, .25), 'cimdik') },
  rope: [['L', -1], ['R', 1]].map(([a, s]) => ({ a, s: .05, e: .35, put: (a, k) => { W.knot.getWorldPosition(h1); h1.y += .012 + .02 * Math.max(0, Math.sin(t * 6 + s)) + .03 * k; h2.copy(cam.pos).sub(h1).setY(0).normalize(); h1.x += h2.z * s * (.02 + .03 * k); h1.z -= h2.x * s * (.02 + .03 * k); h3.copy(h2).multiplyScalar(-.8).setY(-.35); el.to(a, h1, h2.multiplyScalar(.35).setY(.9), h3, 'cimdik'); } })),
};

// ---------- Boğuşma ve kovalama
const FX = buildFight({ $, V, F, W, man, cam, hid, snd, pl, grip, calm, clamp, until, wait, holder, masher, goal, mood, fly, endStick, vel, caught, el, get t() { return t; }, get over() { return over; } }), { shove, rams, pry, ease } = FX;
// Korku anlarının ortak düzeni ve bu oyuna özgü anlar
const KO = korku({ W, cam, F, snd, $, calm, until, wait, endStick, vel, el, pl, aim, t: () => t, over: () => over, man: () => man, ui: ['hide', 'peep', 'top'], parmak: 1.14 }), AN = buildAnlar({ KO, W, man, cam, snd, hid, F, $, el, wait });
const yell = x => { snd.talk(x, 0, 1.3, 'man', 1); say(x, 'man'); }, drums = () => (async () => { while (F.chase || F.flee) { snd.drum(1.7); await wait(.43); } })();
const DIS = { n: 2, lines: [() => yell('Açın kapıyı!'), () => yell('Yemeğiniz soğuyor!')] };
const hunt1 = (k, grace) => { F.chase = k; F.hunt = grace; F.ct = t; F.cs = F.yl = 0; man.run = 1; man.scream = .35; drums(); }, calmDown = () => { F.chase = 0; F.hunt = 0; man.hide(); $('red').style.opacity = 0; };
const DZ = { k: [-1, 2.1], s: [1, 2.6], b: [-1, 5.45], w: [1, 5.95] };
function chase(dt) {
  if (!F.chase || over || frz || hid.spot || F.an) return; const p = man.g.position, c = cam.pos, a = room(p), q = room(c), cs = EV.basti(p), d0 = DZ[a === 'h' ? q : a]; let to = [c.x, c.z];
  if (a !== q) { const thru = Math.abs(p.z - d0[1]) < .25; to = a === 'h' ? (thru ? [d0[0] * 1.6, d0[1]] : [0, d0[1]]) : thru ? [0, d0[1]] : [d0[0] * 1.45, d0[1]]; }
  const dx = to[0] - p.x, dz = to[1] - p.z, d = Math.hypot(dx, dz) || 1, D = Math.hypot(p.x - c.x, p.z - c.z), s = Math.min(d, (t < (F.sek = cs ? t + cs : F.sek || 0) ? .1 : 1) * F.chase * dt * (F.hunt ? (t < F.ct + F.hunt ? .3 : D > 4.6 ? 3.5 : D > 2.4 ? 2.62 : 2.2) : 1)), [v, e] = loc(p);
  $('red').style.opacity = clamp(1.05 - D / 5, 0, .8); F.yl -= dt; if (F.yl < 0) { F.yl = 1.5 + Math.random(); const L = ['Kaçma!', 'Dur!', 'Buraya gel!', 'Evdesin!']; Math.random() < .55 ? snd.talk(L[Math.random() * 4 | 0], e, .9 + v * .4, 'man', 1) : snd.scream(e, .45 + v * .3, true); } if (D < 2.8 && (F.nb = (F.nb || 0) - dt) < 0) { F.nb = .7; snd.mbreath(1.1, e); }
  p.x += dx / d * s; p.z += dz / d * s; man.g.rotation.y = near(Math.atan2(dx, dz), man.g.rotation.y); man.walk = 1; F.cs -= dt; if (F.cs < 0) { F.cs = .21; snd.boot(Math.min(1.35, .75 + v), e); if (!calm) cam.shake = Math.max(cam.shake, .014 * v); }
  if (Math.hypot(p.x - c.x, p.z - c.z) < .95) seize();
}
// Arkandan yetişti: elinde bıçak varsa bir kez kurtulursun
async function seize() {
  const k = F.chase; F.chase = 0; if (F.pryk) return caught('Kapıyı açmaya yetişemedin.'); F.busy = true; endStick(); F.flee = 1;
  if (!await rescue()) { F.flee = 0; ease.kos = (ease.kos || 0) + 1; return caught('Arkandan yetişti.'); } hid.cut = false; man.show(-2.2, 1.9, 0); man.look = cam.pos; man.light = 1; man.run = 1; F.flee = 0; F.chase = k; F.ct = t + .8; F.busy = false;
}

// ---------- Mesajlar, ışıklar, tuzaklar
const M = mesajlar({ $, F, hid, snd, press, until, wait, calm, AY, toast, learn, oda: () => room(cam.pos), isikVar: () => EV.isikVar(), acele: () => { if (F.hazir) F.hz = Math.max(t + 9, F.hz - 9); }, get S() { return S; }, get t() { return t; }, get over() { return over; } });
const EV = buildEv({ $, W, V, F, cam, man, snd, hid, calm, clamp, until, wait, say, room, near2, loc, stage, camera, can, sub, mesgul: () => M.mesgul, get S() { return S; }, get t() { return t; }, get over() { return over; } }); ACT.push(...EV.ACTS);

// ---------- Bölüm 2
const B2 = buildTwo({ FX, M, EV, AN, el, HND, feet, jiggle, yell, drums, vel, $, V, F, W, man, cam, hid, snd, pl, grip, calm, until, wait, evt, say, choose, phone, dread, holdDown, holder, goal, mood, fade, flicker, turnTo, fly, limit, endStick, can, near2, facing, room, loc, go, face, glance, checkpoint, caught, card, clock, panic, press, aim, leave, hide, put, begin, fresh,
  get S() { return S; }, get t() { return t; }, get over() { return over; }, restart(cp) { waiters = []; S.cp = cp; store(S); begin(S); }, finish() { try { localStorage.removeItem(KEY); } catch {} } });
ACT.push(...B2.ACTS);

// ---------- Döngü
function tick(dt) {
  t += dt; for (const w of waiters.slice()) { if (!waiters.includes(w) || (frz && !w.r)) continue; if (w.fn()) { const i = waiters.indexOf(w); if (i >= 0) { waiters.splice(i, 1); w.res(); } } }
  const T = cam.turn, m = cam.move, ease = k => k * k * (3 - 2 * k);
  if (keys.ArrowLeft) look(380 * dt, 0); if (keys.ArrowRight) look(-380 * dt, 0); if (keys.ArrowUp) look(0, 200 * dt); if (keys.ArrowDown) look(0, -200 * dt);
  if (T) { T.k = Math.min(1, T.k + dt / T.s); const e = ease(T.k); cam.yaw = T.y0 + (T.y1 - T.y0) * e; cam.pitch = T.p0 + (T.p1 - T.p0) * e; if (T.k >= 1) cam.turn = null; }
  let bob = 0;
  if (m) { m.k = Math.min(1, m.k + dt / m.s); cam.pos.lerpVectors(m.a, m.b, ease(m.k)); if (m.k >= 1) cam.move = null; } else { bob = walkStep(dt); if (!F.dread && can()) { const c = creep(), f = 76 - 14 * (1 - c) * 2; cam.fov += (f - cam.fov) * Math.min(1, dt * 1.6); $('dread').style.opacity = (1 - c) * 1.3; } }
  if (cam.lim && !cam.turn) { cam.yaw = clamp(cam.yaw, cam.by - cam.lim[0], cam.by + cam.lim[0]); cam.pitch = clamp(cam.pitch, cam.bp - cam.lim[1], cam.bp + cam.lim[1]); }
  cam.shake *= Math.exp(-dt * 5); const j = cam.shake; camera.position.copy(cam.pos); camera.position.y += bob + (calm ? 0 : Math.sin(t * 1.3) * .004); { const run = !!(F.chase || F.flee) && F.go && !over; $('back').hidden = !run || !can(); cam.bk += ((run && cam.back && can() ? 1 : 0) - cam.bk) * Math.min(1, dt * 14); if (cam.bk < .002) cam.bk = 0; } camera.rotation.set(cam.pitch + (Math.random() - .5) * j, cam.yaw + cam.bk * Math.PI + (Math.random() - .5) * j, 0);
  if (camera.fov !== cam.fov) { camera.fov = cam.fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); el.update(dt, (F.an && !F.el) || over || !$('peep').hidden || !$('phone').hidden, calm);
  if (!F.an) W.adapt += ((hid.spot ? (hid.lock ? 1.9 : 1.2) * (room(cam.pos) === 'b' ? 4.4 : 1) : 0) - W.adapt) * Math.min(1, dt * .5); // göz karanlığa alışır
  { const T = S.item === 'torch', on = (!W.power || F.torch) && F.go, hk = Math.max(el.R.k, el.L.k), f = F.pl ?? 1; nearD += (probe() - nearD) * Math.min(1, dt * 7); pl.intensity = (f < 1 && !(T && hk < .5) ? 1 : clamp(.14 + nearD * nearD * .24, .2, 1)) * (!pl.on && !F.torch ? 0 : F.blind ? 46 : T ? (F.go ? (on ? 29 + (17 * f - 29) * hk : 9) : 0) : on ? 15 * f : 0); W.fill = F.fill || 0; pl.angle = T ? .66 : .5; pl.position.set(.12 - .08 * hk, -.15 + .07 * hk, T ? -.5 * (1 - hk) : 0); pl.color.setHex(T ? 0xffe6bd : 0xcfe0ff); held.visible = !!F.go && !over && !F.an && !hid.spot && $('peep').hidden && $('phone').hidden && !grip.visible && el.R.k < .05 && !el.R.want; if (held.visible) { held.position.y += ((cam.move ? -.06 : bob * .5) - held.position.y) * Math.min(1, dt * 8); held.position.x = calm ? 0 : Math.sin(stride * 4.8) * .004; } call.visible = !!F.call && !over && !F.an && $('phone').hidden; } if (F.intro && !F.an) { W.adapt = 4.6; W.flash = Math.max(W.flash, .25); } stealth(dt); watch(dt); EV.tick(dt); tepki(); chase(dt); B2.sneak(dt, can() ? Math.hypot(vel.x, vel.z) : 0);
  if (F.shadow) W.refresh(); if (grip.visible) man.reach = W.door.localToWorld(gp.set(.68, 1.46, -.15)); if (F.bang) W.doorT = .85 + .28 * Math.sin(t * 1.15);
  W.shadeM.opacity += ((F.shade || 0) - W.shadeM.opacity) * Math.min(1, dt * 1.6); W.sway += ((F.sway || 0) - W.sway) * Math.min(1, dt * .8);
  man.update(dt, t); W.update(dt, t); W.extra(dt, t, !W.power && pl.on && F.go && !hid.spot && !W.stairOn); const tvl = W.tvOn && W.power ? loc(TV) : [0, 0]; snd.update(dt, t, { open: W.doorA > .1, tv: tvl, fuzz: F.fuzz, loud: F.loud, tap: W.water.visible ? loc(TAP) : [0, 0] });
  ambience();
}
const gp = V();
// Gördüğüne göre yazar: ışık, perde, bıçak, kırılan bardak
function tepki() {
  const e = F.tep; if (!e || t < e.t || over || F.intro || M.mesgul || !can() || F.creep || F.quiet || (!F.watch && !F.hazir)) return; if (!e.zor && (S.msj.kurye === undefined || t < M.son + 9)) return;
  F.tep = null; if (e.id === 'isik' && (S.isik.salon || S.isik.kitchen) && S.isik.salon) return; if (e.id === 'perde' && !S.curtain) return; M.sor(e.id);
}
// Baktığın yöndeki ilk engelin uzaklığı: ışık yakın yüzeyde patlamasın
let nearD = 2; const probe = () => { const x = -Math.sin(cam.yaw), z = -Math.cos(cam.yaw), p = cam.pos, L = W.solids, B = W.blocks(); for (let s = .3; s < 2.3; s += .2) { const a = p.x + x * s, b = p.z + z * s, hit = q => a > q[0] && a < q[1] && b > q[2] && b < q[3]; if (L.some(hit) || B.some(hit)) return s; } return 2.3; };
// Yer yüzünden ses şiddeti ve yönü; duvar arkası kısılır
function loc(p) { seg.copy(p).applyMatrix4(camera.matrixWorldInverse); const d = Math.hypot(seg.x, seg.z), q = room(p) === room(cam.pos) ? 1 : .38; return [q / (1 + d * d * .16), clamp(seg.x / (d + .8), -.9, .9)]; }
const amb = { th: 40, n: 20, tk: 0 };
// Evin öbür odalarından gelen tıkırtılar: [oda, yer, ses]
const HAUNT = [['k', V(-2.7, 1, 3.7), (p, v) => snd.plates(p, .5 * v)], ['k', V(-4.8, 1.6, 1.6), (p, v) => snd.hanger(p, .7 * v)], ['k', V(-2, .5, .4), (p, v) => { snd.creak(p, .12 * v, 9); snd.knock(1, p, .5 * v); }], ['b', V(-4.6, 1, 4.8), (p, v) => { snd.creak(p, .13 * v, 12); snd.hanger(p, .4 * v); }], ['b', V(-3.7, .5, 7), (p, v) => snd.springs(p, .6 * v)], ['b', V(-1.56, .5, 7.36), (p, v) => { W.rock = .15; for (let i = 0; i < 3; i++) until2(i * 1.37, () => snd.creak(p, .1 * v, 4)); }], ['w', V(1.9, 1, 7.7), (p, v) => { for (let i = 0; i < 4; i++) until2(i * .7, () => snd.drip(p, .32 * v)); }], ['w', V(1.2, 1.3, 7.8), (p, v) => snd.pipe(p, .3 * v)], ['h', V(0, 0, 6), (p, v) => { for (let i = 0; i < 3; i++) until2(i * .75, () => snd.boot(.38 * v, p)); }], ['h', V(0, 1, 0), (p, v) => { snd.rattle(p, .3 * v); W.rattle = .5; }], ['s', V(5.7, 1, 1), (p, v) => snd.mice(p, .5 * v)], ['s', V(3.6, 1.5, 0), (p, v) => snd.glass(2, p, .4 * v)], ['', V(0, 3, 4), p => snd.above(.5)], ['', V(0, -1, 4), p => snd.groan(p, .2)], ['', V(-1, 1, 6), (p, v) => snd.mice(p, .35 * v)]];
const until2 = (s, f) => { const e = t + s; until(() => t >= e).then(f); };
function ambience() {
  if (over || !F.go) return; if (t < amb.n - 90) amb.n = t + 10; if (t < amb.th - 200) amb.th = t + 40;
  if (W.clockOn && W.power && Math.floor(W.clock) !== amb.tk) { amb.tk = Math.floor(W.clock); const [v, p] = loc(V(-.92, 1.85, 4.45)); snd.tick(.16 * v, p, amb.tk % 2); }
  if (hid.lock || F.quiet) return;
  if (t > amb.th) { amb.th = t + 40 + Math.random() * 45; snd.thunder(); if (!calm) W.flash = .8; }
  if (t > amb.n && !F.busy) {
    amb.n = t + (12 - 6 * snd.tension) * (.65 + Math.random() * .7); const me = room(cam.pos), L = HAUNT.filter(h => h[0] !== me && h !== amb.last), h = amb.last = L[Math.random() * L.length | 0], [v, p] = loc(h[1]); h[2](p, Math.max(.45, v * 1.6)); if (Math.random() < .22) flicker(3);
  }
}
let last = 0, slow = 0, frames = 0;
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || 0); const raw = ms - last; last = ms; if (game.pause || halt) return;
  tick(dt); spots(); renderer.render(W.scene, camera);
  if (raw < 130 && ++frames > 40) { slow = slow * .95 + raw * .05; if (slow > 42 && ratio > 1) { ratio = Math.max(1, ratio * .85); slow = 18; frames = 0; resize(); } } // yavaş telefonda çözünürlüğü düşür
}
// Test için: game.ff(sn) zamanı ileri sarar, arayüzü de günceller
const game = window.game = { dil: dilTest, M, EV, get S() { return S; }, HND, FX, AN, dur() { KO.iptal(); waiters = []; }, held, F, W, man, cam, hid, N, ACT, snd, stick, begin, emit, put, fresh, fresh2, route, nearest, hint, room, look, can, wt, get frz() { return frz; }, get goalNode() { return goalNode; }, el, hold: pause, get halt() { return halt; }, get t() { return t; }, get over() { return over; }, pause: false, info: renderer.info, ui: spots, render() { spots(); renderer.render(W.scene, camera); }, kapat() { halt = true; renderer.dispose(); renderer.forceContextLoss(); }, async ff(s) { for (let i = 0; i < s * 20; i++) { tick(.05); for (let k = 0; k < 6; k++) await null; } spots(); } };

// ---------- Açılış: sokak lambasının altında bekleyen adam
function title(old) {
  cam.lim = null; cam.pos.set(.3, 1.35, -.7); [cam.yaw, cam.pitch] = aim(cam.pos, V(-.35, 1.85, -6)); cam.fov = 62; man.show(-.25, -3.1, .15); man.look = cam.pos; man.light = .9; man.smileT = .7; W.setCurtain(false, true);
  if (old && CP2.includes(old.cp)) $('cardin').querySelector('p').textContent = tr('Bölüm 2: Alt Kat');
  const p = $('play'); p.disabled = false; p.textContent = tr(old ? 'Devam et' : 'Oyna'); p.onclick = () => { snd.start(); begin(old || fresh(), !old); };
  const row = document.createElement('div'); row.className = 'eps'; const add = (l, f) => { const b = document.createElement('button'); b.className = 'alt'; b.textContent = tr(l); b.onclick = () => { snd.start(); f(); }; row.append(b); }; let done = null; try { done = JSON.parse(localStorage.getItem(DONE)); } catch {}
  if (old) add('Bölüm 1', () => begin(fresh(), true)); add('Bölüm 2: Alt Kat', () => begin(fresh2(Array.isArray(done?.know) ? done : {}))); p.after(row); dilKur();
}
// Açılışta her malzeme ve doku bir kez hazırlanır, oyun sırasında takılma olmaz
async function warm() {
  const off = [], cull = []; W.scene.traverse(o => { if (!o.visible) { off.push(o); o.visible = true; } if (o.isMesh && o.frustumCulled) { cull.push(o); o.frustumCulled = false; } }); held.traverse(o => { if (!o.visible) { off.push(o); o.visible = true; } });
  const back = () => { off.forEach(o => { o.visible = false; }); };
  back(); try { await renderer.compileAsync(W.scene, camera); } catch {}
  off.forEach(o => { o.visible = true; }); W.refresh(); man.torch.shadow.needsUpdate = true; renderer.render(W.scene, camera); back(); cull.forEach(o => { o.frustumCulled = true; }); W.refresh();
}
async function boot(d) { await warm(); showHeld(); let old = d?.saved || null; if (!old) try { old = JSON.parse(localStorage.getItem(KEY)); } catch {} if (!old || !old.cp || !PHASES.includes(old.cp) || old.cp === 'evening' || !Array.isArray(old.know)) old = null; else old = { ...fresh(), ...old }; if (menu) return basla(snd, g => { let d = null; try { d = JSON.parse(localStorage.getItem(DONE)); } catch {} const sur = !g.yeni && old && CP2.includes(old.cp) === (g.b === 2) ? old : null; g.b === 2 ? begin(sur || fresh2(Array.isArray(d?.know) ? d : {})) : begin(sur || fresh(), !sur); requestAnimationFrame(frame); }); title(old); requestAnimationFrame(frame); }
// Yazı tipi oyun başlamadan insin: ilk altyazıda harfler değişmesin
for (const w of ['500', '600', '800', 'italic 500']) document.fonts?.load(w + ' 20px "Barlow Condensed"', 'aığşİäöüßéèêçœ’')?.catch(() => {});
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ saved })); !menu && hot?.ready ? hot.ready(boot) : boot(menu ? null : hot?.data);
