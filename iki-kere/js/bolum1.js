// Bölüm 1: Cevap Verme. Sofra, davul, ahır, kaçış, kapıdaki ses, camdaki anne, yatağın altı.
import { t as tr, T as TR } from './dil.js';
import { bitti } from './kopru.js';
import { $, V, EY, F, N, ACT, HIDE, G, W, S, over, t, man, cast, anne, baba, cin, yenge, crowd, snd, cam, hid, hand, pl, calm, game, until, wait, emit, evt, later, near2, facing, turnTo, fly, put, at, can, limit, press, goal, say, choose, VOICE, dread, fade, card, hide, go, flicker, mood, near, loc, setS, store, checkpoint, reset, caught, clearUI, room, aim, clamp, shove, rams, ease, endStick, vel, THREE, el, tutun } from './core.js';
import { yatakBasi, aralik, camYuz, surukle, boyun } from './anlar.js';

export const PH = ['sofra', 'yatak', 'avlu', 'kac', 'baba', 'oda', 'pencere', 'sakla', 'son'], shake = v => { cam.shake = calm ? 0 : v; };
// Çocuğun adı herkeste aynı: seslendirme tek kayıtla çalışsın
export const AD = 'Umut', fresh = () => ({ cp: 'sofra', q: 0, told: 0, fails: 0 });
const me = () => AD, NAC = 'Davulu duyuyor musunuz?|Karabaş niye havlamıyor?'.split('|');
Object.assign(VOICE, { sanne: { c: 'anne', k: 'ses', m: () => cin, p: () => F.from || (cin.g.visible ? cin.g.position : null), v: 1.1 }, cam: { c: 'anne', k: 'anne', m: () => cin, p: () => cin.g.position, v: 1.1 }, sbaba: { c: 'baba', k: 'baba', m: () => baba, p: () => F.from, v: 1.1 }, dugun: { c: 'ses', k: 'man', m: () => yenge, p: () => V(0, 1.4, -.5), v: 1.2 } });
// Adını çağırmak: uzun, iki heceli, şarkı gibi. ses: onun sesi, altından kalın bir ses daha duyulur
export async function call(p, { bad = 0, v = 1, end = '!', hold = 0, c = 'anne', clear = true } = {}) { const [q, a] = p ? loc(p) : [1, 0], x = $('sub'); x.className = c; const yazi = tr(me() + end); x.textContent = yazi; snd.talk(me(), a, Math.min(1.2, .5 + q) * v, 'cagir', bad, clear); await wait(1.5 + hold); if (x.textContent === yazi) x.textContent = ''; }

// ---------- Etkileşimler
export const link = { next: null }; // bolum2.js bağlar
export const A = (r, p, d, l, k) => ACT.push({ r, p, d, l, on: () => F[k], go: k });
A('h', V(.16, 1.15, .06), 1.6, () => F.pull ? 'Sürgüyü çek' : 'Sürgüyü it', 'surgu'); A('c', V(3.4, .75, 4.45), 1.6, 'Feneri al', 'fener'); A('y', V(-4.7, .35, -12.2), 1.9, 'Karabaş’ı sev', 'dog'); A('y', V(0, 1.05, -20), 1.7, 'Aralıktan bak', 'bak');
A('c', V(1.1, 1.1, 5.5), 1.6, 'Kapıyı sürgüle', 'kapat'); A('c', V(1.1, 1.1, 5.65), 1.7, 'Kapıyı dinle', 'dinle'); A('c', V(5.5, 1.3, 5.85), 1.6, 'Perdeyi arala', 'perde');
ACT.push({ r: 'c', p: V(3.55, .4, 6.24), d: 1.9, l: 'Yatağın altına gir', on: () => F.hide, do: () => hide('yatak') });
HIDE.yatak = { p: V(3.55, .19, 6.62), look: V(2.2, .2, 5.35), node: 'c4', breath: true };

// ---------- Kalabalık: halay, bakış, kovalama
const C0 = V(0, 0, -23.25), P = crowd.P;
export const kal1 = dt => {
  const m = F.cm || 'halay', b = Math.abs(Math.sin(t * Math.PI / .592)); for (const [i, p] of P.entries()) {
    if (m === 'halay') { let a = .72 + i / (P.length - 1) * 4.84 + .14 * Math.sin(t * .42); if (F.gap) { const u = a - Math.PI; a += (u < 0 ? -1 : 1) * F.gap * .52 * Math.exp(-((u / .85) ** 2)); } p.x = C0.x + Math.sin(a) * 2.2; p.z = C0.z + Math.cos(a) * 2.2; p.ry = a + Math.PI; p.bob = .05 * b; p.roll = .07 * Math.sin(t * Math.PI / .592); p.hy = 0; p.hx = .12; p.hz = .1 * Math.sin(t * 2.65 + i); p.lean = 0; }
    else if (m === 'bak') { const y = near(Math.atan2(cam.pos.x - p.x, cam.pos.z - p.z) - p.ry, 0), k = Math.min(1, dt * (F.snap || 9)); p.bob *= 1 - k; p.roll *= 1 - k; p.hy += (y - p.hy) * k; p.hx += (.1 - p.hx) * k; p.hz += (.16 * (i % 3 - 1) - p.hz) * k; }
    else { const tx = m === 'kapi' ? (i % 5 - 2) * .75 : cam.pos.x + (i % 6 - 2.5) * .78, tz = m === 'kapi' ? -1.7 - (i / 5 | 0) * .8 : Math.min(-1.4, cam.pos.z - 2.6 - (i / 6 | 0) * 1.1 - (F.lag || 0)), dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1, s = Math.min(d, dt * (2.5 + (i * 7 % 5) * .28)); if (t > (F.ct || 0) + .3 + i * .04) { p.x += dx / d * s; p.z += dz / d * s; } const mv = d > .15 ? 1 : 0; p.bob = mv * Math.abs(Math.sin(t * 8.6 + p.ph)) * .1; p.roll = .1 * Math.sin(t * 8.6 + p.ph) * mv; p.lean = .24 * mv; p.ry = near(Math.atan2(cam.pos.x - p.x, cam.pos.z - p.z), p.ry); p.hy *= .9; p.hx = -.2 * mv; p.hz = .2 * Math.sin(t * 7 + p.ph) * mv; }
  }
};
export const ease01 = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, zoom = (f, s) => { const a = cam.fov, t0 = t; F.fov = f; until(() => { const k = ease01((t - t0) / s); cam.fov = a + (f - a) * k; return k >= 1 || over; }); };
export const zoom2 = k => { cam.fov = 76 - 28 * ease01(k); };
// Sürgü ve dış kapı elle: sürgüyü tutan yumruk, kolu çeken el
const SAG = V(0, 0, 1), surguEl = () => tutun(hand.has ? el.L : el.R, W.door, () => V(W.bolt.position.x - .1, 1.18, .1), SAG);
export async function kapiCek(need = 3) {
  tutun(hand.has ? el.L : el.R, W.door, V(.78, .98, .09), SAG, V(-1, 0, 0)); snd.latch(0, .8); let s = 0;
  await dread('Basılı tut: kapıyı çek', need, { to: V(.12, EY, 1.42), look: V(.05, 1.1, -3), fov: 4, tick: (e, k) => { const a = 1.35 * Math.min(1, k * (1.2 - .2 * k)) * (k < .12 ? k / .12 * .5 + .5 * k : 1); if (a > s + .12) { s = a; snd.creak(0, .16, 4); } W.doorA = W.doorT = a; W.door.rotation.y = -a; W.refresh(); }, at: [[.5, () => { snd.hush = Math.max(snd.hush, .6); }]] });
  el.off(6); W.setDoor(1.35);
}
const place = () => { for (const [i, p] of P.entries()) { p.x = (i % 4 - 1.5) * .5; p.z = -20.8 - (i / 4 | 0) * .8; p.hy = 0; p.ry = 0; } };

// Oda perdesi ve çamaşırlar: iki bölümde ortak
export function bez() {
  // Oda perdesi: yaklaşınca kenara çekilir
  if (can()) { const c = Math.abs(cam.pos.x - 1.1) < .75 && cam.pos.z > 1.2 && cam.pos.z < 2.7 ? 1 : 0; if (c !== W.curtT) { W.curtT = c; W.curt.sw = 1; snd.cloth(loc(W.curt.position)[1], .35); } }
  if (cam.pos.z < 0) for (const s of W.sheets) if (Math.abs(cam.pos.z - s.position.z) < .3 && Math.abs(cam.pos.x - s.position.x) < .85 && Math.hypot(vel.x, vel.z) > .5 && t > (s.cd || 0)) { s.cd = t + 1.2; s.hit = 1; snd.cloth(0, .9); }
}
export function tick1(dt) {
  bez();
  // Yatağın altı: göz onu kendiliğinden takip eder
  if (F.follow && hid.spot && cam.lim && !cam.turn && cin.g.visible) { const q = W.coin.visible ? W.coin.position : cin.g.position, y = clamp(near(Math.atan2(-(q.x - cam.pos.x), -(q.z - cam.pos.z)), F.follow) - F.follow, -1.5, .5) + F.follow, d = (y - cam.by) * Math.min(1, dt * 1.5); cam.by += d; cam.yaw += d; }
  if (F.chase && !over) {
    const p = man.g.position, dx = cam.pos.x - p.x, dz = Math.min(cam.pos.z, 5) - p.z, d = Math.hypot(dx, dz) || 1, go2 = t > F.ct + F.hunt; F.D = d; const s = Math.min(d, dt * (!go2 ? .5 : d > 4.6 ? 3.6 : d > 2.5 ? 2.72 : 2.3)); p.x += dx / d * s; p.z += dz / d * s; man.g.rotation.y = near(Math.atan2(dx, dz), man.g.rotation.y); man.walk = man.run = 1; man.look = cam.pos; man.scream = Math.sin(t * 2.1) > .2 ? .7 : .15;
    $('red').style.opacity = clamp(1.05 - d / 5, 0, .8); mood(1, clamp(1.4 - d / 5, .3, 1)); if ((F.dr = (F.dr || 0) - dt) < 0) { F.dr = .3; snd.drum(.75); } if ((F.cs = (F.cs || 0) - dt) < 0) { F.cs = .21; const [q, a] = loc(p); snd.bare(Math.min(1.3, .7 + q), a, true); } if ((F.yl = (F.yl ?? 1.4) - dt) < 0) { F.yl = 1.5 + Math.random(); const [q, a] = loc(p); snd.scream(a, .4 + q * .35, true); }
    if (d < .82 && go2) { ease.kos = (ease.kos || 0) + 1; F.chase = 0; return caught('Avluda yetiştiler.'); }
  }
}

// ---------- Sahne ayarı
export function clean(from) {
  snd.day = false; W.scene.add(W.coin); link.temiz?.(); reset(); clearUI(); setS(structuredClone(from)); G.saved = structuredClone(from); $('card').hidden = true; for (const k in F) delete F[k];
  for (const m of [anne, baba, cin, yenge]) { m.hide(); Object.assign(m, { dy: 0, lean: 0, smile: .1, smileT: .1, tilt: 0, tiltT: 0, headDown: 0, look: null, walk: 0, eat: 0, evil: m === yenge ? 1 : 0, stare: m === yenge ? 1 : .2, reach: null }); if (m.shawl) m.shawl.visible = false; for (const f of m.feet) f.scale.z = 1; } baba.back = false; cin.key.color.setHex(0xffc48a); yenge.back = true; cast(yenge);
  Object.assign(hid, { spot: null, lock: false, on: false, air: 1, noise: 0, lid: 0 }); Object.assign(cam, { shake: 0, fov: 76, lim: null, turn: null, move: null }); snd.strings = 0; snd.hush = 0; pl.on = false; pl.intensity = 0; hand.has = false; crowd.set(false); crowd.tick = kal1; hug = false; cin.g.scale.setScalar(.92); for (const m of [anne, baba, cin, yenge]) { m.lowLight = false; m.sit = false; } W.chest.visible = true; W.chest.position.set(-2.05, 0, 6.78); W.chest.rotation.set(0, 0, 0); W.chLid.rotation.x = 0; W.duvak.visible = true; W.barnIn = false; W.idoor.e.bolt.visible = false; if (gun) { gun = false; W.sabah(false); }
  W.peek = false; oda3(false); Object.assign(W, { power: 1, flick: 1, fill: 0, adapt: 0, moon: 1, fest: 0, wind: 1 }); Object.assign(W.lamp, { h: 0, o: 0 }); for (const k in W.idoor) { W.setInner(k, false, true); W.idoor[k].g.position.y = 0; } W.setDoor(0, true); W.setBolt(1); W.setBarn(.05, true); W.setPenc(0); W.palm.visible = W.sil.visible = W.coin.visible = false; W.curtT = W.curtK = 0; W.lump.visible = true; W.flat.visible = false; W.lampO.visible = true; W.lampO.position.set(3.4, .65, 4.45); W.dog.head.rotation.set(0, 0, 0);
}
export function begin(from, prologue) {
  Object.assign(G, { key: 'iki-kere-1', fresh, begin, tick: tick1 }); clean(from); const cp = S.cp, n = PH.indexOf(cp), late = n >= 5;
  if (n >= 2) { hand.has = true; pl.on = true; W.lampO.visible = false; } if (cp === 'avlu') { W.setBolt(0); W.setDoor(1.35, true); W.fest = 1; } if (cp === 'kac') { W.setBolt(0); W.setDoor(1.35, true); } if (cp === 'yatak') W.lampO.visible = true; if (late) { W.power = 0; W.adapt = 1; F.locked = 'c'; } if (cp === 'sakla' || cp === 'son') { pl.on = false; hand.has = false; W.palm.visible = true; } if (n >= 3) W.lump.visible = false, W.flat.visible = true;
  put({ sofra: 'o1', yatak: 'c2', avlu: 'h0', kac: 'y5', baba: 'h0', oda: 'c2', pencere: 'c2', sakla: 'c2', son: 'c4' }[cp]); mood(.15); W.refresh(); $('fade').style.opacity = 1; F.go = true; if (prologue && cp === 'sofra') return intro(); fade(0, 1); ({ sofra, yatak, avlu, kac, baba: babam, oda, pencere, sakla, son })[cp]();
}
const under = () => { hid.spot = 'yatak'; hid.lock = true; cam.pos.copy(HIDE.yatak.p); [cam.yaw, cam.pitch] = aim(cam.pos, HIDE.yatak.look); limit(.6, .3); $('hide').hidden = false; $('out').hidden = true; $('breath').textContent = tr('Basılı tut: nefesini tut'); hid.air = 1; hid.noise = 0; };
const longFeet = k => { for (const f of cin.feet) f.scale.z = k; };

// ---------- Açılış: gecenin sonundan bir an
async function intro() {
  Object.assign(F, { busy: true, intro: true, quiet: true, dead: true }); W.power = 0; W.adapt = 1; W.fill = .1; W.lampO.visible = false; W.setInner('c', true, true); under(); F.follow = cam.by; cast(cin); cin.evil = 1;
  let seen = 0; try { seen = localStorage.getItem('iki-kere-acilis'); localStorage.setItem('iki-kere-acilis', 1); } catch {} let gone = false; const next = () => { if (gone) return; gone = true; begin(fresh()); }; $('skip').hidden = !seen; press($('skip'), next);
  fade(0, .5); mood(.8, .4); F.from = V(.3, 1.5, 5.6); await wait(.5); await call(F.from, { hold: -.3 }); await say('Annemin sesi.', 'think', -.4); cin.show(.4, 5.65, Math.PI / 2); cin.under = 0; cin.light = .5; F.from = null;
  const w = go([[1.75, 5.6], [2.55, 5.45]], .85); await wait(2.2); say('Neredesin kuzum?', 'sanne', -.2); await w; F.eye = true; snd.scared(.8); await say('Ama ayakları ters.', 'think', -.1); await go([[3.15, 5.72]], .7); snd.mbreath(1, .1); await wait(.9); F.eye = false; mood(.5, 0); snd.hush = 3; $('sub').textContent = ''; await call(null, { bad: 1, v: .7, end: '.', c: 'ses', hold: -.1 }); await wait(.5); call(null, { bad: 1, v: .8, end: '.', c: 'ses' }); await wait(.75);
  $('hide').hidden = true; hid.spot = null; $('skip').hidden = true; snd.hush = 1; await wait(.4); await yatakBasi(); $('fade').style.opacity = 1; $('red').style.opacity = 0; cin.hide(); await wait(1); $('cap').textContent = tr('Dört saat önce'); $('cap').style.opacity = 1; await wait(1.6); $('cap').style.opacity = 0; await wait(.4); next();
}

// ---------- 21.10: sofra
async function sofra() {
  store(S); W.lamp.h = W.lamp.o = 1; W.lump.visible = false; W.flat.visible = true; Object.assign(F, { busy: true }); anne.show(2.62, 2.72, Math.PI / 2 + .55); anne.sit = true; anne.eat = 1; baba.show(2.62, 1.36, Math.PI / 2 - .5); baba.sit = true; baba.eat = 3; anne.look = V(3.4, .4, 2.1); baba.headDown = .5; cam.pos.set(4.45, .9, 2.05); [cam.yaw, cam.pitch] = aim(cam.pos, V(2.4, .92, 2.08)); limit(.7, .4);
  await wait(1.5); anne.look = cam.pos; anne.eat = 0; await say(`Ekmeğini bitir, ${me()}.`, 'anne', -.2); anne.look = null; await wait(.7); F.festV = .55; W.fest = .5; await wait(1.8); baba.headDown = 0; baba.eat = 0; baba.look = V(1.1, 1.2, .4); await wait(.8);
  const c = await choose(NAC, 9); S.q = c === 1 ? 1 : 0; if (c >= 0) await say(NAC[c], 'me', -.5); baba.look = cam.pos; await say(c === 1 ? 'Yorulmuştur. Yemeğini ye.' : 'Davul falan yok. Rüzgâr o.', 'baba', -.1); baba.headDown = .45; baba.eat = 3; anne.look = baba.head.getWorldPosition(V()); await wait(1);
  anne.look = cam.pos; turnTo(V(2.62, 1.05, 2.72), 1); mood(.3, .1); await say('Bu gece adını duyarsan cevap verme.', 'anne', .1); await say('Niye?', 'me', -.6); await say('Ben seni bir kere çağırırım. Hep bir kere.', 'anne', .2); snd.hush = 1; await say('İki kere çağıran ben değilim.', 'anne', .3); baba.look = anne.head.getWorldPosition(V()); await say('Çocuğu korkutma.', 'baba', -.3);
  // Perdenin altındaki ayaklar
  await flicker(6); snd.tube(.5); W.flick = 0; await wait(.35); cast(yenge); yenge.show(.74, 1.95, Math.PI / 2); W.fill = .1; W.flick = .8; mood(.55, .3); snd.creak(0, .16, 6); await wait(.8); turnTo(V(1.1, .12, 1.95), 1.4); await say('Perdenin altında ayaklar var.', 'think', -.1);
  await dread('Basılı tut: dikkatlice bak', 3.4, { look: V(1.05, .3, 1.95), fov: 44 }); say('Ters duruyorlar.', 'think', -.4); snd.whisper(-.1, .3); turnTo(V(1.0, 1.52, 1.85), 1.1); Object.assign(yenge, { look: cam.pos, smileT: 1, tiltT: -.3, light: 0 }); yenge.g.position.x = .8; await wait(1.1); snd.creak(-.1, .12, 9); { const t0 = t; await until(() => { const k = clamp((t - t0) / 2.6, 0, 1); W.curtT = .92 * k; yenge.light = .85 * k; zoom2(k); return k >= 1; }); } await wait(.7); snd.powerdown(); snd.fest(); F.festV = 0; W.flick = 0; W.fill = 0; yenge.hide(); W.curtT = 0; cam.fov = 76; anne.hide(); baba.hide(); snd.hush = 2; await wait(1.5); snd.kulak(.7, .8); await wait(1.7);
  W.flick = 1; snd.tube(.6); snd.scared(1); anne.show(2.62, 2.72, Math.PI / 2 + .55); anne.sit = true; anne.eat = 1; baba.show(2.62, 1.36, Math.PI / 2 - .5); baba.sit = true; baba.eat = 3; anne.look = null; baba.headDown = .5; mood(.4, .1); await wait(1.4); anne.look = cam.pos; await say('Ne oldu kuzum?', 'anne', -.4); await say('Onlar görmedi.', 'think', -.4); baba.look = cam.pos; baba.headDown = 0; await say('Dış kapıyı sürgüle. Sonra yatağa.', 'baba', -.1);
  // Sürgü
  await fly(V(4.1, EY, 1.1), V(1.1, 1.1, 1.95), 1); cam.lim = null; F.busy = false; W.setBolt(0); F.surgu = true; goal('Dış kapıyı sürgüle', 'h0'); F.festV = .5; await evt('surgu'); F.surgu = false; goal(''); F.creep = null; let cut = false;
  surguEl(); await dread('Basılı tut: sürgüyü it', 4, { to: V(.12, EY, .62), look: V(.16, 1.16, 0), fov: 16, tick: (e, k) => { W.setBolt(k); if (Math.random() < .06) snd.lock(.6); }, at: [[.5, () => { cut = true; snd.fest(); F.festV = 0; snd.hush = 2; }]] }); W.setBolt(1); snd.lock(1.6); el.off(6); if (cut) await say('Davul sustu.', 'think', -.4); await wait(.7); snd.knock(1, 0, 1); shake(.03); await wait(1.1); await say('Kapıya benim boyumda biri vurdu.', 'think', -.1);
  snd.scared(.8); await wait(.4); F.busy = false; await call(V(2, 1.4, 4.4), {}); goal('Odana git, yat', 'c4'); anne.hide(); baba.hide(); anne.show(3, 5.45, 0); anne.look = cam.pos; anne.smileT = .4; W.lamp.o = 0; mood(.2); await at('c1', 1.6); goal(''); F.busy = true; await fade(1, .7); checkpoint('yatak'); begin(S);
}

// ---------- 22.30 ve 01.10: yatak, fener, baba
async function yatak() {
  Object.assign(F, { busy: true }); W.lampO.position.set(3.2, .63, 6.12); W.lampO.visible = true; W.fill = .16; cam.pos.set(4.3, .86, 6.62); anne.show(3.35, 5.85, .75); anne.look = cam.pos; anne.smileT = .45; [cam.yaw, cam.pitch] = aim(cam.pos, V(3.3, 1.35, 5.8)); limit(.6, .4); cast(anne); anne.light = 1.1;
  await wait(1.4); await say('Sabah olunca hepsi geçer.', 'anne', 0); await say('Karabaş üşümez mi?', 'me', -.4); anne.tiltT = .1; await say('Üşümez. Kapıyı açma sakın.', 'anne', 0); await say(`İyi geceler, ${me()}.`, 'anne', .1); W.setInner('c', true); snd.creak(.2, .08); cast(anne); await go([[2.2, 5.6], [.6, 5.6]], 1.2); W.setInner('c', false, false, 2); anne.hide(); until(() => W.idoor.c.a < .08).then(() => snd.knock(1, -.3, .3)); await wait(1); await fade(1, 1.2); $('cap').textContent = tr('01.10'); $('cap').style.opacity = 1; await wait(1.5); $('cap').style.opacity = 0;
  W.fest = 1; W.fill = 0; W.adapt = 1; W.lamp.h = 0; W.lampO.position.set(3.4, .65, 4.45); mood(.35, .1); await wait(.6); await fade(0, 1.4); await wait(1); await say('Yine davul. Bu sefer zurna da var.', 'think', 0); await say('Ahırdan geliyor.', 'think', -.3); cam.lim = null; await fly(N.c2.p, V(3.4, .8, 4.5), 1.4); F.busy = false; F.fener = true; goal('Feneri al', 'c5'); await evt('fener'); F.fener = false; W.lampO.visible = false; hand.has = true; pl.on = true; snd.lift();
  baba.show(-4.3, 5.25, -Math.PI / 2); baba.look = null; goal('Babana söyle', 'e1'); let once = false; until(() => room(cam.pos) === 'h').then(() => { if (!once) { once = true; snd.above(.3); } }); await until(() => can() && room(cam.pos) === 'e' && cam.pos.x < -1.5); goal(''); F.busy = true; endStick(); await fly(V(-2.45, EY, 5.15), V(-4.3, 1.45, 5.25), 1.1); limit(.7, .4); mood(.45, .2); await say('Baba. Ahırda düğün var.', 'me', -.3); await wait(1.2); await say('Duymadın.', 'baba', .2); await wait(.5);
  const c = await choose(['Kim evleniyor?', 'Karabaş dışarıda.'], 9); if (c >= 0) await say(['Kim evleniyor?', 'Karabaş dışarıda.'][c], 'me', -.5); await say(c === 0 ? 'Bizden biri değil.' : 'Karabaş’a bir şey olmaz. Sana olur.', 'baba', .1); await say('Git, uyu.', 'baba', -.2); cam.lim = null; F.busy = false;
  await wait(.6); snd.dog(loc(V(-4, .5, -12))[1], .55); await wait(1.4); await say('Karabaş ağlıyor.', 'think', -.3); F.surgu = F.pull = true; goal('Kapıya git', 'h0'); later(5, () => F.surgu && snd.dog(0, .5)); await evt('surgu'); F.surgu = false; goal(''); mood(.55, .25); surguEl(); await dread('Basılı tut: sürgüyü çek', 2.6, { to: V(.12, EY, .62), look: V(.16, 1.16, 0), fov: 16, tick: (e, k) => { W.setBolt(1 - k); if (Math.random() < .06) snd.lock(.6); }, at: [[.45, () => snd.creak(0, .12, 7)], [.8, () => { snd.hush = 1; }]] }); snd.lock(1.6); el.off(6); await wait(.35); await kapiCek(); await wait(.5); checkpoint('avlu'); F.busy = false; avlu();
}

// ---------- Avlu ve ahır
async function avlu() {
  W.fest = 1; F.festV = 1; mood(.4, .1); crowd.set(true); F.cm = 'halay'; goal('Karabaş’a bak', 'yd'); const sh = W.sheets[0]; sh.amp = .2; W.sil.position.set(sh.position.x + .22, 1.15, sh.position.z + .07); W.sil.visible = true; W.silM.opacity = .85;
  await until(() => cam.pos.z < -1.4); await say('Çamaşırların arkasında biri mi var?', 'think', -.4); mood(.55, .35); F.creep = V(sh.position.x, 0, sh.position.z); await until(() => cam.pos.z < sh.position.z + 1.55); F.creep = null; sh.amp = 1; sh.hit = 1.3; W.sil.visible = false; snd.cloth(0, 1); snd.scared(1); snd.whisper(.3, .5); shake(.03); mood(.4, .1); F.dog = true; await wait(.9); await say('Kimse yok.', 'think', -.5);
  await evt('dog'); F.dog = false; goal(''); F.busy = true; await fly(V(-4.1, .8, -11.6), V(-4.9, .32, -12.3), 1); snd.dog(-.1, .35); W.dog.head.rotation.y = .3; await wait(1); await say('Titriyor. Gözünü ahırdan ayırmıyor.', 'think', 0); turnTo(V(0, 1.2, -20), 1.4); W.dog.head.rotation.y = Math.PI * .72; await wait(1.3); F.busy = false; F.bak = true; F.creep = V(0, 0, -19.6); goal('Ahırın kapısına git', 'y5'); mood(.6, .3); until(() => cam.pos.z < -15.6).then(() => say('İçeride ışık var.', 'think', -.4)); await evt('bak'); F.bak = false; F.creep = null; goal('');
  // Aralıktan düğün
  await dread('Basılı tut: aralığa yaklaş', 4, { to: V(0, 1.05, -19.8), look: V(0, 1.02, -24), fov: 10 }); snd.focus = 0; W.peek = true; F.fov = 66; cam.fov = 66; F.festV = 1.6; limit(.2, .14); pl.on = false; hand.has = false; await wait(2.2); await say('Bu kadar insan köyde yok.', 'think', .3); await wait(.8); turnTo(V(0, .22, -25.4), 1.3); zoom(26, 1.6); await say('Ayaklarına bak.', 'think', .1); await say('Hepsininki ters.', 'think', .4); zoom(48, 1.6); turnTo(V(0, 1.02, -26.2), 1.5); { const g0 = t; until(() => (F.gap = ease01((t - g0) / 1.8)) >= 1); } await wait(1.2); await say('Gelinin yeri boş.', 'think', .5); zoom(66, 1.2);
  // Altın
  W.coin.visible = true; const c0 = V(.02, .03, -21.6), c1 = V(.05, .008, -19.2), t0 = t; snd.coin(0, .7); await until(() => { const k = Math.min(1, (t - t0) / 1.7), e = 1 - (1 - k) ** 2; W.coin.position.lerpVectors(c0, c1, e); W.coin.position.y = k < .85 ? .028 : .028 - .02 * (k - .85) / .15; W.coin.rotation.set(0, 0, k < .85 ? Math.PI / 2 : Math.PI / 2 * (1 - (k - .85) / .15)); W.coin.rotation.x = k < .85 ? -e * 30 : 0; return k >= 1; }); W.coin.rotation.set(0, .5, 0); cam.lim = null;
  await fly(V(.05, .95, -18.75), W.coin.position, 1); await say('Bir altın.', 'think', -.5); await dread('Basılı tut: altını al', 2.4, { to: V(.05, .42, -18.95), look: W.coin.position.clone(), fov: 8 }); W.coin.visible = false; snd.ching(.7); snd.fest(); F.festV = 0; F.dead = true; snd.hush = 6; mood(0, 0); F.cm = 'bak'; F.snap = .001; F.gap = 0; for (const [i, p] of P.entries()) Object.assign(p, { x: (i % 4 - 1.5) * .66 + (i >> 2 & 1) * .2, z: -22.5 - (i >> 2) * .8, ry: Math.PI, hy: 0, hx: .1, hz: 0, bob: 0, roll: 0, lean: 0 }); await wait(1.3); await say('Müzik sustu.', 'think', -.5);
  await fly(V(0, 1.05, -19.8), V(0, 1.3, -23), 1.5); await wait(1.1); F.snap = 11; snd.bone?.(); snd.creak(0, .22, 5); shake(.02); await wait(.4); snd.hush = 1.4; await wait(1.3); cast(yenge); await aralik(); checkpoint('kac'); kac();
}

// ---------- Kaçış
async function kac() {
  F.dead = true; F.festV = 0; W.fest = 1; hand.has = true; pl.on = true; F.busy = true; W.peek = false; F.gap = 0; cam.fov = 76; F.fov = 0; cam.lim = null; crowd.set(true); place(); F.cm = 'kos'; F.lag = 0; F.ct = t; cast(yenge); cam.pos.set(0, EY, -17.9); [cam.yaw, cam.pitch] = aim(cam.pos, V(0, 1.1, -20)); await wait(.25); snd.crash(1.3, 0); W.setBarn(1.75); W.barnA = .5; shake(.12); yenge.show(0, -21.3, 0); yenge.light = 1.1; yenge.look = cam.pos; yenge.smileT = 1; await wait(.35); turnTo(V(0, 1.1, 0), .38); await wait(.3);
  F.busy = false; F.run = true; F.chase = 1; F.ct = t; F.hunt = .9 + Math.min(2, ease.kos || 0) * .8; goal('Eve koş!', 'h0'); snd.scream(0, .8); say('Kaç!', 'think', -1); mood(1, 1); let half = false; await until(() => { if (!half && cam.pos.z > -9.5) { half = true; snd.sting(.6); } return cam.pos.z > .42; });
  F.chase = 0; F.run = false; $('red').style.opacity = 0; F.cm = 'kapi'; goal(''); await shove('dis', { bolt: () => W.setBolt(1) }); W.setBolt(1); await rams('dis', { n: 3, lines: [() => say('Altın bizim.', 'dugun', -.4), () => say('Gelin bizim.', 'dugun', -.4), null] }); crowd.set(false); yenge.hide(); W.fest = 0; W.setBarn(.05, true); snd.hush = 2; mood(.3, 0); await wait(1.8); await say('Sustular.', 'think', -.4); await wait(.8);
  // Annen adını bir kere söyler; dışarıdakiler öğrenir
  const v = V(-3, 1.5, 5.5); turnTo(V(-.6, 1.2, 4.5), .8); await call(v, { hold: -.3 }); await say('Ne oluyor orada?', 'anne', -.3); snd.hush = 1.5; await wait(1.3); turnTo(V(.1, 1.1, 0), .9); for (let i = 0; i < 5; i++) { const x = $('sub'); x.className = 'ses'; x.textContent = Array(Math.min(3, i + 1)).fill(tr(me())).join('... ') + '...'; snd.talk(me(), (i % 3 - 1) * .7, .55 + i * .1, i % 2 ? 'cagir' : 'man', i % 2); snd.whisper((i % 3 - 1) * .6, .25); await wait(.95 - i * .1); } $('sub').textContent = ''; mood(.6, .4); await say('Adımı öğrendiler.', 'think', .3); checkpoint('baba'); babam();
}

// ---------- Baba
// Oda kapısını elle kapat: önce kenarından tutar, kapandıkça avucunu dayar
async function odaKapat() {
  const d = W.idoor.c, g = d.g; let duz = false, s = d.a; tutun(el.L, g, V(.0, 1.08, -.885), V(0, 0, -1), V(-1, 0, .1), 'kanca');
  await dread('Basılı tut: kapıyı it', 2.2, { to: V(1.86, EY, 5.56), look: V(1.1, 1.12, 5.6), fov: 4, tick: (e, k) => { const a = 1.5 * (1 - k); if (s - a > .15) { s = a; snd.creak(0, .12, 4); } d.a = d.t = a; g.rotation.y = d.dir * a; W.refresh(); if (a < .75 && !duz) { duz = true; el.hop(el.L); tutun(el.L, g, V(.03, 1.02, -.34), V(1, 0, 0), V(0, 1, 0), 'duz'); tutun(el.R, g, V(.03, 1.1, -.6), V(1, 0, 0), V(0, 1, 0), 'duz'); } } });
  el.off(5); d.a = d.t = 0; g.rotation.y = 0; W.refresh();
}
async function babam() {
  F.dead = true; F.busy = true; F.festV = 0; W.fest = 0; W.lamp.h = 1; snd.tube(.5); baba.show(0, 4.3, Math.PI); baba.look = cam.pos; cast(baba); if (!near2(N.h0.p, 1.4)) put('h0'); turnTo(V(0, 1.5, 4.3), .8); limit(.6, .4); W.idoor.e.t = 1.5; go([[0, 2.75]], 1.1); await wait(1.3); await say('Kapıyı sen mi açtın?', 'baba', -.1);
  const a = await choose(['Evet.', 'Hayır.'], 8); if (a >= 0) await say(['Evet.', 'Hayır.'][a], 'me', -.8); await say(a === 0 ? 'Oradan bir şey aldın mı?' : 'Ayakların çamur. Oradan bir şey aldın mı?', 'baba', 0); const b = await choose(['Bir altın.', 'Almadım.'], 8); if (b >= 0) await say(['Bir altın.', 'Almadım.'][b], 'me', -.7); S.told = b === 0 ? 1 : 0; if (b !== 0) { snd.ching(.5); await wait(.8); await say('Cebin şıngırdıyor.', 'baba', 0); } else { baba.headDown = .4; await wait(.9); baba.headDown = 0; await say('Verecektin. Almayacaktın.', 'baba', 0); }
  mood(.4, .2); await say('Adını duydular. Artık seni çağırırlar.', 'baba', .1); await say('Annenin sesiyle. Benim sesimle.', 'baba', .2); await say('Odana gir, sürgüle. Kimseye açma.', 'baba', 0); await wait(.4); await say('Bana bile.', 'baba', .4); await flicker(6); snd.powerdown(); W.power = 0; W.adapt = .6; await wait(.5); baba.hide(); cam.lim = null; F.busy = false; W.setInner('c', true, true); F.jam = true; F.kapat = true; goal('Odana gir, sürgüle', 'c1'); mood(.55, .25); await say('Nereye gitti?', 'think', -.3); later(1.4, () => snd.bare(.5, loc(V(-3, 0, 2))[1])); later(2.3, () => snd.bare(.55, loc(V(-2, 0, 1.6))[1]));
  await evt('kapat'); F.kapat = false; goal(''); F.busy = true; await fly(V(2.18, EY, 5.55), V(1.7, 1.1, 5.75), .5); await odaKapat(); snd.slam(.6); snd.lock(2); F.locked = 'c'; F.jam = false; W.setInner('e', false, true); await wait(.6); checkpoint('oda'); F.busy = false; oda();
}

// ---------- Kapıdaki ses
const DP = V(.42, 1.4, 5.65); // kapının dışı
const steps = async (from, to, n, gap = .52) => { for (let i = 0; i < n; i++) { const [q, a] = loc(V(.3, 0, from + (to - from) * i / (n - 1))); snd.bare(.55 + q * .7, a); shake(.006 * (i / n)); await wait(gap); } };
// Kapının altından bak: ayağın yönü her şeyi söyler
async function peek(m, bad) {
  const d = W.idoor.c.g, p0 = cam.pos.clone(); cast(m); m.show(.52, 5.62, Math.PI / 2); m.back = bad; m.light = .9; m.lowLight = true; d.position.y = .085; W.refresh(); snd.cloth(0, .3); await fly(V(1.42, .055, 5.62), V(.3, .075, 5.62), 1.1); F.close = .35; mood(.8, .55); snd.hush = 1; await wait(1.8); await say(bad ? 'Ayakları ters.' : 'Ayakları düz.', 'think', .2); await wait(.3); m.lowLight = false; await fly(p0, V(1.1, 1.2, 5.65), .8); F.close = 0; d.position.y = 0; m.hide(); W.refresh();
}
async function door(m, bad, lines, why) {
  F.dinle = true; goal('Kapıyı dinle', 'c1'); await evt('dinle'); F.dinle = false; goal(''); F.busy = true; await fly(V(1.95, EY, 5.65), V(1.1, 1.2, 5.65), .7); limit(.5, .35); mood(.65, .4); await lines(); let looked = false;
  for (;;) { const L = looked ? ['Ses çıkarma', 'Kapıyı aç'] : ['Kapının altından bak', 'Ses çıkarma', 'Kapıyı aç'], c = L[await choose(L)]; if (c === 'Kapının altından bak') { looked = true; S.baktı = (S.baktı || 0) + 1; cam.lim = null; await peek(m, bad); limit(.5, .35); continue; } if (c === 'Ses çıkarma') break; cam.lim = null; snd.lock(1.6); await wait(.5); W.setInner('c', true); snd.creak(0, .18, 8); snd.hush = 1; await wait(1.1); cast(cin); return caught(why); }
}
async function oda() {
  F.dead = true; F.festV = 0; mood(.4, .1); F.from = DP; await wait(1.6); await steps(1.5, 5.6, 6); await wait(.6); snd.knock(2, loc(DP)[1], .95, .5); await wait(1.6);
  await door(cin, true, async () => { await call(DP, { hold: -.3 }); await wait(.5); await call(DP, { bad: .001, hold: -.2 }); await say('Aç kuzum. Üşüdüm.', 'sanne', 0); }, 'Annen seni iki kere çağırmaz.');
  await say('Cevap vermiyorum.', 'think', -.4); snd.hush = 1; await wait(1.6); await say(NAC[S.q], 'ses', .2); await wait(.4); await say('Bunu sofrada ben söylemiştim.', 'think', .1); await steps(5.6, 1.8, 5, .4); cam.lim = null; F.busy = false; mood(.4, .1); await wait(2.6);
  snd.scared(.6); await steps(1.6, 5.6, 5, .6); snd.knock(1, loc(DP)[1], 1.1); await wait(1);
  await door(baba, true, async () => { await say(`${me()}. Benim, baban.`, 'sbaba', 0); await say('Gittiler. Kapıyı aç.', 'sbaba', 0); }, 'Baban “bana bile açma” demişti.');
  await wait(1); snd.pound(4, 0, 1.3, .34); shake(.06); snd.scared(1); mood(.95, .8); await wait(1.5); await say('AÇ!', 'ses', -.6); snd.pound(3, 0, 1.4, .25); shake(.08); await wait(1.4); snd.hush = 2; mood(.3, 0); await wait(1.4); await say('Gitti galiba.', 'think', -.2); cam.lim = null; checkpoint('pencere'); F.busy = false; pencere();
}

// ---------- Camdaki anne
async function pencere() {
  F.dead = true; F.festV = 0; mood(.35, .05); const WP = V(5.6, 1.35, 5.85); await wait(2.4); snd.glass(2, loc(WP)[1], .5, .5); await wait(1.5); await say('Cama vuruyorlar.', 'think', -.3); F.perde = true; F.creep = V(5.5, 0, 5.85); goal('Pencereye bak', 'c3'); let k = 0; until(() => { if (F.perde && t > k) { k = t + 4.2; snd.glass(2, loc(WP)[1], .5, .5); } return !F.perde; }); await evt('perde'); F.perde = false; F.creep = null; goal(''); mood(.6, .4);
  cast(cin); cin.show(6.28, 5.56, -Math.PI / 2); Object.assign(cin, { evil: 0, stare: .2, smileT: .12, smile: .1, look: cam.pos, light: 0, back: true }); cin.shawl.visible = true; cin.key.color.setHex(0xbfd2f2); W.fill = .04;
  await dread('Basılı tut: perdeyi arala', 4, { to: V(4.72, 1.2, 5.57), look: V(6.1, 1.43, 5.57), fov: 20, tick: (e, q) => { W.setPenc(q * q); cin.light = 1.5 * q; }, at: [[.5, () => { snd.hush = 1; }], [.85, () => snd.scared(.6)]] }); F.fov = 56; cam.fov = 56; limit(.3, .25); pl.on = true; F.close = .45; mood(.35, .1); await wait(1.3); cin.smileT = .5;
  await say('Anne?', 'me', -.4); await wait(.5); await call(cin.g.position, { end: '.', hold: -.2 }); await say('Dışarıda kaldım kuzum.', 'cam', .1); const c = await choose(['Sen içerideydin.', 'Niye dışarıdasın?'], 9); if (c >= 0) await say(['Sen içerideydin.', 'Niye dışarıdasın?'][c], 'me', -.4); await say(c === 0 ? 'Seni aramaya çıktım. Kapı kapandı.' : 'Karabaş’a bakıyordum. Kapı kapandı.', 'cam', .1);
  cin.reach = V(5.68, 1.32, 5.7); await wait(1.1); snd.glass(1, .2, .5); W.palm.visible = true; await say('Çok üşüdüm. Pencereyi aç.', 'cam', .1); cin.tiltT = .08; const o = await choose(['Pencereyi aç', 'Bekle'], 10); if (o === 0) { cam.lim = null; snd.lock(1.4); snd.window(.1, 1); await wait(1); cin.smileT = 1; cin.stare = 1; await wait(.7); return caught('O camdaydı. Annen içerideydi.'); }
  await wait(.9); cin.smile = cin.smileT = .5; cin.stare = 1; snd.hush = 1; await call(V(-2.5, 1.5, 5.4), { hold: -.4 }); await say('Kiminle konuşuyorsun?', 'anne', .2); const s0 = t; snd.scared(1); mood(.75, .55); await say('Annemin sesi içeriden geldi.', 'think', .3);
  // Yüzü yavaşça değişir, gözünü kırpmaz
  cin.tiltT = .42; cin.smileT = 1; const t0 = t; until(() => { const q = clamp((t - t0) / 5, 0, 1); cin.evil = q * q; return q >= 1 || over; }); snd.nail(.2, .5); await wait(1.8); await say('Kiminle konuşuyorsun?', 'ses', .4); snd.mbreath(1, .1); mood(.9, .9); await wait(.9); snd.hush = 4; mood(0, 0); { const z0 = cin.g.position.z, t1 = t; until(() => { const q = clamp((t - t1) / .5, 0, 1); cin.g.position.z = z0 - 1.6 * q * q; cin.light = 1.5 * (1 - q); return q >= 1; }); } await wait(1); cam.lim = null; await fly(V(5.12, 1.33, 5.57), V(6.1, 1.38, 5.5), 1.5); snd.hush = .8; await wait(.55); await camYuz(); cin.hide(); await fly(V(4.72, 1.2, 5.57), V(5.62, 1.3, 5.7), .8); cam.lim = null; F.fov = 0; F.close = 0; cam.fov = 76; W.fill = 0; mood(.4, .1); snd.scared(1); await wait(1); await say('Gitti. Elinin izi camda kaldı.', 'think', 0);
  // Kapıya geçer
  await wait(.4); W.flash = calm ? 0 : .4; snd.crash(.9, -.4); shake(.07); turnTo(V(1.1, 1.2, 5.65), .4); await wait(.55); cin.key.color.setHex(0xffc48a); cin.evil = 1; cast(cin); W.setPenc(0); await shove('c', { from: .4 }); await rams('c', { n: 3, lines: [() => call(DP, { bad: 1, c: 'ses', hold: -.5 }), () => call(DP, { bad: 1, c: 'ses', hold: -.5 }), null] }); cin.hide(); snd.hush = 1.5; mood(.5, .2); await wait(1); snd.crack(0, .8); await say('Sürgü çatladı.', 'think', -.3); snd.blow(0); hand.has = false; pl.on = false; W.adapt = 1; await wait(.6); checkpoint('sakla'); F.busy = false; sakla();
}

// ---------- Yatağın altı
async function sakla() {
  F.dead = true; F.quiet = true; F.festV = 0; W.power = 0; W.adapt = 1; mood(.75, .5); F.jam = true; F.hide = true; const e = t + 17; goal('Saklan: 17', 'c4'); until(() => { if (F.hide && !over) goal(`Saklan: ${Math.max(0, Math.ceil(e - t))}`, 'c4'); if (F.hide && t > e && !hid.spot && !F.busy) { F.hide = false; cast(cin); caught('Saklanmaya vaktin yetmedi.'); } return !F.hide; }); later(5, () => F.hide && snd.rattle(loc(DP)[1], .9)); later(11, () => F.hide && snd.pound(1, loc(DP)[1], 1.2)); await evt('hidden'); F.hide = false; goal('Sessiz kal'); $('out').hidden = true; hid.lock = true; W.fill = .1;
  await wait(1.4); snd.crack(-.3, .9); snd.slam(1); W.setInner('c', true, false, 1.2); snd.creak(-.3, .22, 14); cast(cin); cin.evil = 1; await wait(1.6); cin.show(.45, 5.65, Math.PI / 2); cin.back = true; cin.light = .5; F.from = null; F.follow = cam.by; await go([[1.7, 5.6]], .8); await call(cin.g.position, { bad: .5, v: .9, end: '?', hold: -.2 }); await say('Oyun mu oynuyoruz?', 'sanne', 0);
  // Masaya, pencereye, sonra yatağa
  await go([[2.8, 5.2]], .8); snd.drawer(.1); await wait(1.3); F.eye = true; await go([[3.3, 5.62]], .8); await wait(1.6); F.eye = false; await go([[4.6, 5.6]], .85); await say('Çok büyüdün. Yatağa sığmıyorsun.', 'sanne', 0); await wait(.8); snd.ninni(.3, .55, .035); await wait(3); F.eye = true; await go([[3.7, 5.86]], .75); cin.g.rotation.y = near(Math.PI, cin.g.rotation.y); snd.springs(0, 1.1); shake(.05); cam.pos.y = .175; await wait(3.4); F.eye = false; snd.springs(0, .6); await go([[2.6, 5.4]], .8); await wait(1.6); await say('Yok burada.', 'sanne', -.2); await go([[1.5, 5.6]], .8); await wait(.9);
  // Cebindeki altın
  W.coin.visible = true; const a = V(3.45, .03, 6.36), b = V(2.75, .008, 5.75), t0 = t; snd.coin(-.1, .9); snd.scared(1); mood(.9, .8); await until(() => { const q = Math.min(1, (t - t0) / 1.4), z = 1 - (1 - q) ** 2; W.coin.position.lerpVectors(a, b, z); W.coin.rotation.set(0, z * 9, Math.PI / 2 * (1 - q ** 4)); return q >= 1; }); await say('Altın cebimden düştü.', 'think', -.3); F.eye = true; hid.air = Math.max(hid.air, .8); await go([[2.3, 5.5]], .75); await wait(.8); const h = hnd; h.visible = true; const t1 = t; await until(() => { const q = clamp((t - t1) / 1.6, 0, 1); h.position.set(2.72, .62 - .5 * q * (2 - q), 5.7); return q >= 1; }); await wait(.5); W.coin.visible = false; snd.ching(.6); const t2 = t; await until(() => { const q = clamp((t - t2) / .8, 0, 1); h.position.y = .12 + .6 * q; return q >= 1; }); h.visible = false; await say('Bu bizim.', 'ses', .2); F.eye = false; snd.hush = 4; mood(0, 0); goal('');
  await wait(1.4); await call(null, { bad: 1, v: .65, end: '.', c: 'ses', hold: -.1 }); await wait(.6); call(null, { bad: 1, v: .8, end: '.', c: 'ses' }); await wait(.7); $('hide').hidden = true; hid.spot = null; F.busy = true; cin.hide(); await surukle(); $('fade').style.opacity = 1; $('red').style.opacity = 0; snd.crash(1.1, -.3); await wait(.5); F.from = V(.5, 1.5, 4); await say('Bırak onu!', 'sbaba', -.3); snd.pound(2, -.4, 1.3); snd.scream(-.5, .7); await wait(1.4); snd.slam(1.3); await wait(1.4); checkpoint('son'); begin(S);
}
const hnd = (() => { const g = new THREE.Group(), h = cin.buildHand(g); g.scale.setScalar(1.15); h.position.y = .1; const s = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .5, 14), new THREE.MeshStandardMaterial({ color: 0x6d3a3a, roughness: .95 })); s.position.y = .33; g.add(s); g.rotation.set(.15, -.7, 0); g.visible = false; W.scene.add(g); return g; })();

// ---------- Son: annen gelir
async function son() {
  F.dead = true; F.festV = 0; F.jam = true; F.quiet = true; W.setInner('c', true, true); W.adapt = 1; W.fill = .05; F.busy = true; under(); hid.lock = false; $('hide').hidden = true; mood(.15, 0); await wait(2.6); cast(cin); cin.evil = 0; cin.back = true; cin.shawl.visible = true; cin.show(.3, 5.65, Math.PI / 2); cin.smileT = .35; W.lampO.visible = true; W.lampO.position.set(1.72, .02, 5.1); cin.light = .9; oda3(true); let g0 = 0; until(() => { g0 = Math.min(1, g0 + .012); W.fill = .05 + .16 * g0; W.lamp.o = .4 * g0; return g0 >= 1; });
  await go([[1.35, 5.62]], 1); await call(cin.g.position, { end: '.', hold: -.1 }); await say('Geçti kuzum. Çık oradan.', 'cam', .1); await say('Bir kere çağırdı.', 'think', 0); $('hide').hidden = false; $('breath').hidden = true; $('hide').className = 'only'; $('out').hidden = false; $('out').textContent = tr('Yatağın altından çık'); F.busy = true; goal('Annene git'); await evt('left'); hand.has = false; $('breath').hidden = false; $('hide').className = ''; goal(''); F.busy = true; endStick(); cam.lim = null;
  cin.look = cam.pos; await fly(V(2.9, EY, 5.7), V(1.4, 1.45, 5.62), 1.1); await go([[1.95, 5.66]], .8); cin.smileT = .5; await wait(.5); longFeet(1.95); hug = true; const q = cin.g.position; cin.g.rotation.y = Math.PI / 2; await fly(V(q.x + .1, 1.52, q.z - .26), V(q.x - 1.4, 1.1, q.z - .2), 1.5); W.lamp.o = .75; cin.look = null; limit(.35, .3); snd.cloth(0, .7); await wait(.6); snd.ninni(.1, .6, 0); await wait(4.6); await say('Elleri buz gibi.', 'think', .1); await wait(.6); F.from = V(0, 1.5, -6); const [, pa] = loc(F.from); snd.talk(me(), pa, .8, 'baba', 1); const x = $('sub'); x.className = 'baba'; x.textContent = tr(`${me()}! Annen ahırda!`); later(1.1, () => snd.talk('Annen ahırda', pa, .8, 'baba', 1)); await wait(3); x.textContent = ''; snd.hush = 5; mood(.1, 0);
  await wait(1.3); await call(null, { v: .55, end: '.', hold: 0 }); mood(.4, .3); cam.lim = null; await fly(V(q.x - .5, 1.45, q.z + .16), V(q.x - .33, 0, q.z + .1), 2.4); await wait(.4); snd.scared(1); await wait(1.1); $('sub').className = 'ses'; call(null, { bad: 1, v: .8, end: '.', c: 'ses' }); await wait(.5); snd.hush = 1; await wait(.7); hug = false; await boyun(); $('fade').style.opacity = 1; cin.hide(); await wait(1.6); try { localStorage.setItem('iki-kere-bolum1', '1'); localStorage.removeItem(G.key); } catch {} bitti('koy', 'b1'); G.saved = null; F.go = false; snd.tension = .1;
  card(`<h1>Bölüm 1 bitti</h1><p>Annen seni iki kere çağırdı.</p><ul><li>${S.told ? 'Babana altını söyledin.' : 'Babandan altını sakladın.'}</li><li>${S.baktı ? 'Kapının altından baktın.' : 'Kapının altına hiç bakmadın.'}</li><li>Gerçek annen ahırda. Gelinin yeri boş.</li></ul><button id="next">Bölüm 2’yi oyna</button><button class="alt" id="new">Bölüm 1’i baştan oyna</button>`, true); $('next').onclick = () => link.next(); $('new').onclick = () => begin(fresh(), true);
}
// Son sahnede yere konan lambanın ışığı (salon lambasını buraya taşır)
function oda3(on) { const l = W.L.o; if (on) { l.position.set(1.42, 1.05, 4.75); l.target.position.set(1.75, .35, 6.1); W.power = 1; W.flick = 1; W.lamp.h = 0; W.lamp.o = 0; } else { l.position.set(3.5, 2.28, 2.1); l.target.position.set(3.5, 0, 2.1); } l.target.updateMatrixWorld(); W.refresh(); }
let hug = false, gun = false; export const saril = v => { hug = v; }, gunduz = v => { gun = v; W.sabah(v); }; { const u = cin.update; cin.update = (dt, t) => { u(dt, t); if (hug) for (const [i, a] of cin.arms.entries()) { a.rotation.set(-1.15, 0, i ? -.35 : .35); a.userData.e.rotation.set(-.75, 0, 0); } }; }

// ---------- Başlık
export function title(old) {
  F.go = false; cast(yenge); W.fest = 1; W.lamp.h = W.lamp.o = 0; crowd.set(false); cam.lim = null; cam.pos.set(.1, 1.15, -13.6); [cam.yaw, cam.pitch] = aim(cam.pos, V(-.05, 1.0, -20)); cam.fov = 62; yenge.show(-.42, -18.7, 0); yenge.look = cam.pos; yenge.light = .5; yenge.smileT = .8; W.refresh();
  const p = $('play'); p.disabled = false; p.textContent = tr(old ? 'Devam et' : 'Oyna'); const go2 = (s, pro) => { snd.start(); begin({ ...s }, pro); }; p.onclick = () => go2(old || fresh(), !old); if (old) { const b = document.createElement('button'); b.className = 'alt'; b.textContent = tr('Baştan başla'); b.onclick = () => go2(fresh(), true); p.after(b); }
}
Object.assign(game, { fresh, PH, begin });
