// Öbür bekçinin kendi kararıyla dolaştığı anlar: uyandırılana bakmaya gelir, koridorda nöbet tutar, zile koşar. Feneri görürse seni görür.
import { $, V, F, W, S, ACT, man, riza, pl, snd, cam, t, can, until, wait, say, goal, goalEl, game, room, near, clamp, loc, later, mood, go, turnMan, turnTo, shove, caught, el, toast, evt, emit, calm } from './core.js';
import { BEDS, POINTS } from './world.js';
import { kutu } from './eller.js';
import { bell, stamp, far, hunt1, calmDown, endWalk } from './bolum1.js';

const B = W.beds, h = V(), f = V(), kirmizi = v => { $('red').style.opacity = clamp(v, 0, 1) * .8; };

// ---------- Fener yüzde kalırsa uyuyan uyanır. İlki söylenir, ikincisinde adam bakmaya gelir
const LAF = ['Işığı çek.', 'Kapat şunu. Görecek.', 'Gözümü aldın.'];
export function yuz(dt) {
  if (!can() || !pl.on || F.yok || F.chase || S.ch === 2) return; f.set(-Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), -Math.cos(cam.yaw) * Math.cos(cam.pitch)); const r = room(cam.pos);
  for (const b of B) { if (b.r !== r || !b.on || !b.head?.visible) continue; b.head.getWorldPosition(h).sub(cam.pos); const d = h.length(); b.gz = d < 2.8 && h.dot(f) / d > .972 ? (b.gz || 0) + dt : Math.max(0, (b.gz || 0) - dt * 2); if (b.gz > 2.2 && !(F.uy ||= new Set()).has(b.i)) uyan(b); }
}
export const yuzSil = () => { for (const b of B) { b.gz = 0; if (b.q0) { b.head.quaternion.copy(b.q0); b.q0 = null; } } };
function uyan(b) {
  F.uy.add(b.i); S.goz = (S.goz || 0) + 1; const [, a] = loc(b.c), q = b.head.quaternion, t0 = t, yon = b.i % 2 ? 1 : -1; b.q0 ||= q.clone(); snd.springs(a, 1); snd.scared(.5);
  let o = 0; until(() => { const k = Math.min(1, (t - t0) / .5), v = k * k * (3 - 2 * k) * .95 * yon; b.head.rotateY(v - o); o = v; return k >= 1; }); far(`${b.name}: ${LAF[(S.goz - 1) % 3]}`, b.r, 'old'); if (S.goz === 1) later(2.4, () => toast('Feneri yüzlerine tutarsan uyanırlar.'));
  if (S.goz > 1 && F.cr === b.r && F.tour && !F.tuh && !F.yok) later(1.6, () => F.cr === b.r && !F.busy && yokla(b.r));
}

// ---------- Kapıdan içeri bakar: fener kapalıysa ve kapının önünde değilsen görmez
const KP = { A: [-1, 8.85], B: [1, 7.45], C: [-1, 14.05], D: [1, 12.75] };
export async function yokla(k) {
  if (F.yok) return; const [s, z] = KP[k], z0 = z > 10 ? z - 7.5 : z + 7.5, g = goalEl.textContent, n = game.goalNode, d = W.idoor[k], [, a] = loc(V(0, 1, z0)); Object.assign(F, { yok: k, kz: z, kara: true, uyar: true, gor: 0, quiet: true }); mood(.85, .5); snd.hush = 1;
  for (let i = 0; i < 3; i++) { snd.boot(.5 + i * .12, a); await wait(.42); } say('Öbür bekçi geliyor.', 'think', -.3); goal('Feneri söndür, kapıdan çekil'); man.show(0, z0, z0 > z ? Math.PI : 0); Object.assign(man, { torchOn: true, light: .25, look: null, smile: .3, smileT: .3 });
  await go([[0, z]], 1.75); await turnMan(s * 6, z, .45); if (d.t < 1.2) { W.setInner(k, true, false, 1.7); snd.creak(loc(V(s, 1, z))[1], .17, 10); await wait(.8); }
  await go([[s * 1.02, z]], 1); F.bak = true; await turnMan(s * 6, z - 2.6, .8); await wait(.5); snd.mbreath(.6, loc(man.g.position)[1]); await turnMan(s * 6, z + 2.6, 1.3); await wait(.9); await turnMan(s * 6, z, .6); F.bak = false; await far('Öbür bekçi: Uyuyun.', k, 'man', { v: 1.2 });
  await turnMan(0, z, .4); await go([[0, z], [0, z0]], 1.7); man.hide(); kirmizi(0); Object.assign(F, { yok: null, kara: false, uyar: false, quiet: false }); mood(.5, .15); goal(g, n); say('Gitti.', 'think', -.4);
}
function yokTik(dt) {
  if (!man.g.visible || F.gone) return; const p = man.g.position, x = cam.pos.x - p.x, z = cam.pos.z - p.z, d = Math.hypot(x, z) || 1, c = (Math.sin(man.g.rotation.y) * x + Math.cos(man.g.rotation.y) * z) / d, q = room(cam.pos), ic = q === F.yok, yakin = Math.abs(p.z - F.kz) < 3.5; let v = 0, why = 'Fenerini gördü.';
  if (pl.on && (F.bak ? ic : ic ? yakin && W.idoor[F.yok].a > .4 : q === 'h')) v = F.bak ? 1.7 : .75; else if (!ic && d < 4.5 && c > 0) { v = 1.3; why = 'Koridorda seni gördü.'; } else if (F.bak && d < 1.7 && c > .5) { v = 1.1; why = 'Kapının önünde duruyordun.'; }
  F.gor = clamp(F.gor + (v || -.7) * dt, 0, 1); kirmizi(F.gor); if (F.gor > .3) man.look = cam.pos; else man.look = null; if (F.gor >= 1) { F.yok = null; F.busy = true; endWalk(); snd.hit(1); man.smileT = 1; caught(why); }
}

// ---------- Koridorda nöbet. Zil çalarsan oraya gider; aynı zile ikinci kez kanmaz
const YOL = { 0: [[0, 1.8]], 2: [[-.3, 11.2]], 4: [[0, 17.95], [-1.9, 17.95], [-5.2, 17.5]], 5: [[0, 18.2], [-.3, 20.2]] }, BAK = { 0: [[3, 1.3], [0, -2]], 2: [[-3, 11.2], [-3, 13]], 4: [[-9, 17.2], [-5.7, 22]], 5: [[3, 20.35], [0, 24]] };
const don = (x, z, dt, k = 5) => { const p = man.g.position, r = near(Math.atan2(x - p.x, z - p.z), man.g.rotation.y); man.g.rotation.y += (r - man.g.rotation.y) * Math.min(1, dt * k); };
function yuru(A, dt) { const q = A.yol[0], p = man.g.position; if (!q) { man.walk = 0; return true; } const x = q[0] - p.x, z = q[1] - p.z, d = Math.hypot(x, z), s = Math.min(d, A.sp * dt); man.walk = 1; if (d > .01) { p.x += x / d * s; p.z += z / d * s; don(q[0], q[1], dt, 7); } A.ad += s; if (A.ad > .62) { A.ad = 0; const [v, a] = loc(p); snd.boot(Math.min(1.15, .22 + v), a, room(p) === 'w'); } if (d < .06) A.yol.shift(); return false; }
function nobTik(dt) {
  const A = F.av, p = man.g.position; if (!A || !man.g.visible || F.gone) return; const dur = A.g > .35;
  if (A.st === 'gez') { if (!dur && yuru(A, dt) && (A.w -= dt) < 0) { A.w = 1.3; A.yol = [[0, p.z > 9 ? 6.6 : 11.4]]; A.sp = .85; } if (dur) man.walk = 0; }
  else if (A.st === 'duy') { man.walk = 0; don(0, 30, dt, 4); if ((A.w -= dt) < 0) { A.st = 'git'; A.yol = YOL[A.i].map(q => q.slice()); A.sp = 1.8; } }
  else if (A.st === 'git') { if (yuru(A, dt)) { A.st = 'ara'; A.w = 7; emit('vardi'); } }
  else if (A.st === 'ara') { A.w -= dt; const [x, z] = BAK[A.i][A.w > 3.4 ? 0 : 1]; don(x, z, dt, 2.5); if (A.w < 0) { A.st = 'git2'; A.yol = [...YOL[A.i].slice(0, -1).reverse(), [0, 9]]; A.sp = 1.1; } }
  else if (A.st === 'git2' && yuru(A, dt)) { A.st = 'gez'; A.w = .8; }
  const x = cam.pos.x - p.x, z = cam.pos.z - p.z, d = Math.hypot(x, z) || 1, c = (Math.sin(man.g.rotation.y) * x + Math.cos(man.g.rotation.y) * z) / d, a = room(p), q = room(cam.pos), ayni = a === q, yan = a === 'h' && Math.abs(z) < 4 && W.idoor[q]?.a > .5;
  const v = ayni ? c > .3 ? pl.on ? .7 : d < 2.6 ? 1.7 : d < 3.7 ? .5 : 0 : d < .95 ? 2.5 : pl.on && d < 5 ? .35 : 0 : yan && pl.on ? .7 : 0; A.ilk -= dt; A.g = clamp(A.g + (v ? v * (A.ilk > 0 ? .4 : 1) : -.6) * dt, 0, 1); kirmizi(A.g); man.look = A.g > .3 ? cam.pos : null; man.smileT = A.g > .5 ? 1 : .2; if (A.g > .35 && !A.ses) { A.ses = 1; snd.scared(.9); } if (A.g < .1) A.ses = 0; if (A.g >= 1) { F.av = null; emit('gordu'); }
}
const duydu = i => { const A = F.av; if (!A) return; S.zil ||= {}; if (S.zil[i]) { snd.hit(.8); far('Öbür bekçi: Aynı zil. Kanmam!', 'bura', 'man', { v: 1.3, shout: 1 }); A.g = 1; return; } S.zil[i] = 1; Object.assign(A, { st: 'duy', i, w: .8 }); man.walk = 0; later(.3, () => far('Öbür bekçi: Kim çaldı?', 'bura', 'man', { v: 1.1 })); };
// Döner: true → arkasından geçtin; false → gördü, kovalıyor
export async function nobet() {
  for (;;) {
    man.show(0, 9, 0); Object.assign(man, { torchOn: true, light: .3, look: null, smile: .2, smileT: .2, scream: 0, run: 0, walk: 0 }); F.av = { st: 'gez', yol: [], w: 1.2, sp: .85, g: 0, ad: 0, ilk: 3.5 }; Object.assign(F, { zil: true, kara: true, uyar: true, run: false }); goal('Zil çal, onu oraya çek', 'c7');
    let r = 0; evt('gordu').then(() => { r = 1; }); evt('vardi').then(() => { if (!r) goal('Arkasından geç: bekçi odası', 'desk'); });
    await until(() => r || (can() && room(cam.pos) === 'h' && cam.pos.z < 12.8 && man.g.position.z > cam.pos.z + 2.5)); F.zil = F.uyar = F.kara = false; F.av = null; kirmizi(0); if (!r) return true;
    F.busy = true; endWalk(); man.look = cam.pos; man.smile = man.smileT = 1; man.light = 1; snd.hit(1); snd.scream(loc(man.g.position)[1], .9, true); mood(1, 1); cam.shake = calm ? 0 : .05; if (cam.pos.z < man.g.position.z) return false;
    F.run = true; goal('Çamaşırhaneye kaç', 'l'); if (room(cam.pos) === 'h') turnTo(V(1.2, 1.4, 19.45), .3); await wait(.3); hunt1(1); F.busy = false; await until(() => can() && room(cam.pos) === 'l' && cam.pos.x > 1.5); calmDown(); F.busy = true; endWalk(); await shove('l'); goal(''); F.run = false; snd.hush = 2; await wait(1.6); for (let i = 0; i < 5; i++) { snd.boot(.9 - i * .16, 0); await wait(.4); } await say('Gitti. Yine koridorda dolaşıyor.', 'think', -.2); delete S.zil[4]; delete S.zil[5]; W.setInner('l', true, false, 1.2); snd.creak(0, .14, 9); await wait(.7); mood(.75, .4); F.busy = false;
  }
}
for (const [i, P] of POINTS.entries()) { if (i === 6) continue; const p = V(...P.p); ACT.push({ r: room(p.clone().add(V(P.n[0] * .2, 0, P.n[1] * .2))), p, d: 1.7, l: 'Zili çal', go: i === 5 && 'zilcal', on: () => !!F.zil && F.pt !== i, async do() { await stamp(i); bell(i, 1.5); duydu(i); } }); }

// ---------- Kaçarken zil: geçerken bir dokunuş. Adam zilin yanında durup bakar
for (const i of [2]) { const p = V(...POINTS[i].p); ACT.push({ r: 'h', p, d: 2.9, yan: 1, uz: 7, l: 'Zili çal', on: () => !!F.kosu && !!F.chase && !!F.hunt && !F.koz, do() { F.koz = true; const a = el.on(el.L, kutu(i), 18), m = a.n; wait(.3).then(() => el.drop(a, 9, m)); snd.ratchet(0, .6); bell(i, 1.9); S.zil ||= {}; if (S.zil[i]) return void far('Öbür bekçi: Aynı zile kanmam!', 'bura', 'man', { v: 1.3, shout: 1 }); S.zil[i] = 1; F.oy = { i, z: p.z, e: 0 }; } }); }
export function oyalandi(p) { const o = F.oy; if (!o) return false; if (!o.e) { if (Math.abs(p.z - o.z) > .8) return false; o.e = t + 2.6; F.oyTut = true; man.run = 0; man.walk = 0; man.look = null; far('Öbür bekçi: Kim çaldı?', 'bura', 'man', { v: 1.2 }); } if (t > o.e) { F.oy = null; man.run = 1; man.look = cam.pos; snd.scream(loc(p)[1], .7, true); return false; } const q = POINTS[o.i].p; man.g.rotation.y = near(Math.atan2(q[0] - p.x, q[2] - p.z + .01), man.g.rotation.y); return true; }

export function avTik(dt) { yuz(dt); if (F.yok) yokTik(dt); if (F.av) nobTik(dt); }
