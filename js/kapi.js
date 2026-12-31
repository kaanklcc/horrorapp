// Ekrana fırlayan yüz, kapı boğuşmaları ve sıkışmış kapı. İki bölüm de buradan kullanır.
export function buildFight(X) {
  const { $, V, F, W, man, cam, hid, snd, pl, grip, calm, clamp, until, wait, holder, masher, goal, mood, fly, endStick, vel, caught, el } = X, T = () => X.t;
  const shake = v => { if (!calm) cam.shake = Math.max(cam.shake, v); };

  // ---------- Jumpscare: simsiyah ekranda yalnızca yüzü. Sahneyi olduğu gibi geri verir
  async function jump(sec = .8, o = {}) {
    if (X.over) return; const g = man.g, K = ['look', 'light', 'torchOn', 'smile', 'smileT', 'dy', 'lean', 'low', 'walk', 'stare', 'tilt', 'tiltT', 'headDown', 'run'], sv = K.map(k => man[k]), vis = g.visible, px = g.position.x, pz = g.position.z, ry = g.rotation.y;
    const b0 = F.busy, f0 = cam.fov, q0 = cam.pitch, lim = cam.lim, on = pl.on, ad = W.adapt, UI = ['hide', 'peep', 'top'].map(i => [$(i), $(i).hidden]), rd = $('red').style.opacity, bg = W.scene.background.getHex(), kc = man.key.color.getHex(), eye = V(), hw = man.arms[0].userData.h.visible;
    F.busy = true; endStick(); vel.set(0, 0, 0); $('sub').textContent = ''; cam.lim = null; cam.deep = 40; cam.pitch = 0; pl.on = false; W.adapt = 0; W.flash = 0; $('red').style.opacity = 0; $('dread').style.opacity = 0; for (const [e] of UI) e.hidden = true;
    man.show(0, 0, 0); W.scene.background.setHex(0); man.key.color.setHex(0xe8e4d2); man.under = 1; man.head.rotation.set(0, 0, 0); Object.assign(man, { look: eye, light: .55, torchOn: false, smile: 1, smileT: 1, lean: 0, low: false, walk: 0, run: 0, stare: 1, headDown: 0, tiltT: 0, scream: 1, wide: .5 });
    const t0 = T(); snd.jump(o.v || 1); $('fade').style.opacity = 0; await until(() => {
      const s = T() - t0, k = Math.min(1, s / .11), d = .4 + .3 * (1 - k), fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), j = calm ? 0 : 1; g.position.x = cam.pos.x + fx * d; g.position.z = cam.pos.z + fz * d; g.rotation.y = cam.yaw + j * Math.sin(T() * 57) * .07; man.tilt = .1 + j * Math.sin(T() * 43) * .09; eye.copy(cam.pos).setY(cam.pos.y - cam.deep); man.dy = cam.pos.y - 1.845 - cam.deep + j * Math.sin(T() * 71) * .006; cam.shake = calm ? 0 : .035; cam.fov = f0 + (60 - f0) * k; return s > sec;
    });
    $('fade').style.opacity = 1; K.forEach((k, i) => { man[k] = sv[i]; }); man.scream = 0; man.under = 0; man.key.color.setHex(kc); W.scene.background.setHex(bg); g.position.set(px, 0, pz); g.rotation.y = ry; if (!vis) man.hide(); man.arms[0].userData.h.visible = hw; cam.deep = 0; cam.fov = f0; cam.pitch = q0; cam.lim = lim; pl.on = on; W.adapt = ad; $('red').style.opacity = rd; for (const [e, h] of UI) e.hidden = h; snd.hush = Math.max(snd.hush, 1);
    if (o.cut !== 0) { await wait(o.cut || .4); $('fade').style.opacity = 0; } F.busy = b0;
  }

  // ---------- Kapılar. Yakalandıkça bir sonraki deneme biraz kolaylaşır
  const ease = {}, soft = k => 1 - .2 * Math.min(2, ease[k] || 0), lost = (k, why) => { ease[k] = (ease[k] || 0) + 1; return caught(why); };
  const still = () => { F.busy = true; endStick(); vel.set(0, 0, 0); cam.lim = null; };
  // Oyuncunun elleri: itilen kapıda iki avuç yapışık, çekilen kapıda bir el kolda, öbürü duvarda
  const pw = V(), nw = V(), uw = V(), UP = V(0, 1, 0); let lift = 0;
  const arms = H => { if (!H) return; for (const [k, a] of [['r', el.R], ['l', el.L]]) { const h0 = H[k]; if (!h0) { a.want = 0; continue; } el.on(a, a => { const h = typeof h0 === 'function' ? h0() : h0; if (a.h && a.h !== h && typeof h0 === 'function') el.hop(a); a.h = h; pw.copy(h.p); nw.copy(h.n); if (!h.w && H.g) { H.g.updateWorldMatrix(true, false); H.g.localToWorld(pw); nw.transformDirection(H.g.matrixWorld); } if (h.up) { uw.copy(h.up); if (!h.w && H.g) uw.transformDirection(H.g.matrixWorld); } el.to(a, pw, nw, h.up ? uw : UP, h.pose || 'duz', h.hold ? 0 : lift); }, 15); } };
  const pairs = (s, far, near) => s < 0 ? { r: far, l: near } : { r: near, l: far }; // far: kapının serbest kenarına yakın el
  const FRONT = { el: { g: W.door, r: { p: V(.74, 1.64, .047), n: V(0, 0, 1) }, l: { p: V(.45, 1.5, .047), n: V(0, 0, 1) } }, set: (v, j = 0) => { W.doorA = W.doorT = (1 - v) * .84; W.door.rotation.y = -(W.doorA + j); W.refresh(); }, pos: V(.76, 1.58, 1.22), look: V(.17, 1.5, -.1), man: [.29, -.36], step: [.03, .12], grip: 1, fov: 64, from: .22, lock: 1 };
  // hall: oyuncu koridorda, adam odada
  const spot = (k, hall) => { const d = W.idoor[k], [a, b, z0, z1] = d.shut, x = (a + b) / 2, w = d.dir, s = hall ? -w : w, kol = { p: V(s * .052, 1.03, .74), n: V(s, 0, 0), pose: 'tut', hold: 1 }, kenar = { p: V(0, 1.36, .868), n: V(s, 0, 0), up: V(0, .3, 1), pose: 'kanca', hold: 1 }, pervaz = { w: 1, p: V(x + s * .064, 1.34, z1 + .17), n: V(s, 0, 0) }, duvar = { w: 1, p: V(x + s * .064, 1.34, z0 - .17), n: V(s, 0, 0) }, tut = () => d.a < .2 ? kol : d.a < .37 ? kenar : duvar; return { el: { g: d.g, ...(hall ? (s < 0 ? { l: tut, r: pervaz } : { r: tut, l: pervaz }) : pairs(s, { p: V(s * .034, 1.36, .74), n: V(s, 0, 0) }, { p: V(s * .034, 1.52, .5), n: V(s, 0, 0) })) }, set: (v, j = 0) => { d.t = d.a = (1 - v) * .85; d.g.rotation.y = w * (d.a + j); W.refresh(); }, pos: hall ? V(x + s * 1.1, 1.52, z1 - .12) : V(x + s * .98, 1.52, z1 + .06), look: V(x, 1.45, z1 - (hall ? .2 : .32)), man: [x - s * .42, z1 - .22], step: [s * .2, 0], at: hall ? v => { const q = (1 - v) * .85, k = clamp((v - .48) / .08, 0, 1), dx = Math.max(.2, (.7 * Math.sin(q) - .2) / Math.cos(q)); return [x - s * (dx + (.62 - dx) * k), z1 - .2]; } : null, hand: (p, v) => { const q = (1 - v) * .85; return p.set(x + w * .86 * Math.sin(q) + s * .05, 1.36, z0 + .02 + .86 * Math.cos(q) + .04); } }; };
  const door = (key, o) => ({ ...(key === 'dis' ? FRONT : spot(key, o.hall)), ...o });
  const hands = on => { grip.visible = on; man.arms[0].userData.h.visible = !on; };

  // Kapıyı yüzüne kapat: hızlı bastıkça kapanır, durunca o iter
  async function shove(key, o = {}) {
    const D = door(key, o), E = soft(key) * (o.force || 1), f0 = cam.fov, pc = F.pl, hp = V(); still(); goal(''); let v = o.from ?? D.from ?? .34, n = 0, sg, p = 0, bump = 0; D.set(v); man.show(...D.man); man.g.rotation.y = Math.atan2(D.pos.x - D.man[0], D.pos.z - D.man[1]); Object.assign(man, { look: cam.pos, light: 1.35, torchOn: false, walk: 0, run: 0, headDown: 0, tiltT: 0, smile: 1, smileT: 1, scream: 1, dy: 0 }); if (D.fov) cam.fov = D.fov;
    lift = 0; arms(D.el); if (D.grip) hands(true); await fly(D.pos, D.look, o.fly ?? .28); const b = masher(o.label || 'Hızlı bas: kapıyı kapat!'), t0 = T(); let last = t0; sg = t0 + .55; F.pl = .3; snd.scream(0, .55, true); mood(1, 1);
    await until(() => {
      const t = T(), dt = t - last; last = t; const k = b._n - n; n = b._n; if (k) { bump = 1; snd.thump(0, .55); if (Math.random() < .35) snd.creak(0, .16, 3); } v += k * .058; bump = Math.max(0, bump - dt * 7);
      if (t > sg) { p = 1; sg = t + .95 + Math.random() * .75; snd.pound(1, 0, 1.45); shake(.07); if (Math.random() < .5) snd.scream(0, .5, true); else snd.nail(0, .4); } p = Math.max(0, p - dt * 2.6); lift = Math.max(0, p - .3) * .08 * (1 - bump);
      if (t > t0 + 1.2) v -= dt * (.17 + p * .32) * E * (t > t0 + 9 ? Math.max(.25, .85 - (t - t0 - 9) * .06) : 1); v = clamp(v, 0, 1);
      D.set(v, p * .09 * (.6 + .4 * Math.sin(t * 70)) * (1 - v * .6) - bump * .02); man.scream = p > .25 ? 1 : .25; const q = p * .8 + (1 - v) * .4; { const m = D.at ? D.at(v) : D.man, j = D.at ? p * .25 : q; man.g.position.x = m[0] + D.step[0] * j; man.g.position.z = m[1] + D.step[1] * j; } if (D.grip) { if (grip.visible !== v < .74) hands(v < .74); if (v >= .74) man.reach = null; } else man.reach = v < .78 ? D.hand(hp, v) : null;
      cam.pos.lerpVectors(D.pos, D.look, .06 * bump); cam.pos.y = D.pos.y; shake(.007); $('red').style.opacity = .75 * (1 - v); b.firstElementChild.style.transform = `scaleX(${v})`; o.tick?.(v); if (v <= 0) { F.pl = pc; lost(key, o.why || 'Kapıyı yüzüne kapatamadın.'); } return v >= 1;
    });
    F.pl = pc; b.hidden = true; b.className = ''; man.reach = null; if (D.grip) hands(false); man.hide(); man.dy = 0; $('red').style.opacity = 0; D.set(1); cam.fov = f0; lift = 0; el.off(5); snd.slam(1.5); if (D.lock) snd.lock(2.4); shake(.08); snd.scared(1); ease[key] = 0;
  }

  // Koşup vuruyor: gelirken tut, çekilince bırak. Kaçırırsan kapı aralanır, yeniden boğuşursun
  async function rams(key, o = {}) {
    const D = door(key, o); still(); goal(''); let b = holder(''), pw = 1, bad = 0, end = false, last = T(), p = 0; const say2 = (x, c) => { b.lastElementChild.textContent = x; b.className = c; }; lift = .085; arms(D.el);
    until(() => { const dt = T() - last; last = T(); p = Math.max(0, p - dt * 3.2); if (!b.hidden) lift = Math.max(p * .05, lift + ((b._on ? 0 : .085) - lift) * Math.min(1, dt * 11)); if (b.hidden) return end; pw = clamp(pw + (b._on ? -.27 : .5) * dt, 0, 1); if (pw <= 0) { b._on = false; snd.gasp(); } b.firstElementChild.style.transform = `scaleX(${pw})`; if (p > 0) D.set(1, p * .07 * (.6 + .4 * Math.sin(T() * 70))); return end; });
    for (let i = 0; i < (o.n || 3); i++) {
      say2('Bırak, nefes al', 'rest'); for (let q = 0; q < 3; q++) { snd.boot(.85 - q * .2, .1); await wait(.3); } snd.hush = 1; await wait(.35 + Math.random() * 1.1); if (i === 1) { snd.mbreath(.7, .1); await wait(.7); }
      say2('Tut! Koşuyor', 'now'); snd.scared(.8); for (let q = 0; q < 6; q++) { snd.boot(.6 + q * .13, 0); await wait(.17 - q * .008); }
      if (b._on && pw > .03) { p = 1; D.set(1, .06); snd.pound(2, 0, 1.6, .12); snd.scream(0, .42, true); shake(.09); await wait(.45); o.lines?.[i]?.(); await wait(.5); }
      else { b.hidden = true; snd.crash(1.1, 0); snd.jump(.7); shake(.1); o.miss?.(true); await shove(key, { ...o, from: .42 - .09 * Math.min(2, bad++), fly: .1 }); o.miss?.(false); b = holder(''); pw = .7; arms(D.el); await wait(.3); }
    }
    end = true; b.hidden = true; b.className = ''; D.set(1); el.off(4);
  }

  // Sıkışmış kapıyı omuzla: bu sırada kovalama sürer
  async function pry(k, need = 10, o = {}) {
    still(); goal(''); let P = o.pos, L = o.look, set = o.set, H = o.el; const d = W.idoor[k];
    if (d) { const [a, b, z0, z1] = d.shut, x = (a + b) / 2, z = (z0 + z1) / 2; P = V(x - d.dir * .72, 1.55, z); L = V(x, 1.35, z + .1); const s = -d.dir; H = { g: d.g, ...pairs(s, { p: V(s * .052, 1.03, .74), n: V(s, 0, 0), pose: 'tut', hold: 1 }, { p: V(s * .034, 1.42, .32), n: V(s, 0, 0) }) }; set = (v, u) => { d.g.rotation.y = d.dir * (.1 * v + .05 * u); }; }
    snd.rattle(0, 1); lift = 0; arms(H); await fly(P, L, .22); const b = masher(o.label || 'Hızlı bas: kapı sıkışmış!'), pc = F.pl; let v = 0, n = 0, last = T(), bump = 0; F.pl = .4; need *= soft('pry' + k); F.pryk = 'pry' + k;
    await until(() => { const dt = T() - last; last = T(); const q = b._n - n; n = b._n; if (q) { bump = 1; snd.pound(1, 0, .8); snd.rattle(0, .6); shake(.035); } bump = Math.max(0, bump - dt * 6); lift = .05 * (1 - bump); v = clamp(v + q / need - dt * .12, 0, 1); set(v, bump); cam.pos.lerpVectors(P, L, .3 * bump); cam.pos.y = P.y; b.firstElementChild.style.transform = `scaleX(${v})`; W.refresh(); return v >= 1; });
    b.hidden = true; b.className = ''; F.pl = pc; F.pryk = null; ease['pry' + k] = 0; lift = 0; el.off(6); snd.crash(.9, 0); snd.slam(1); shake(.06); if (d) W.setInner(k, true, false, 14);
  }
  return { jump, shove, rams, pry, ease, hands };
}
