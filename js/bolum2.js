// Bölüm 2: Alt Kat. Kurye hikâyesi burada biter.
import { t as tr } from './dil.js';
import { bitti as kayit } from './kopru.js';
export const CP2 = ['delik', 'cep', 'merdiven', 'alt', 'saklan', 'anahtar', 'tuzak', 'kacis', 'kapi', 'son'];

export function buildTwo(X) {
  const { $, V, F, W, man, cam, hid, snd, pl, grip, calm, until, wait, evt, say, choose, phone, dread, holdDown, holder, goal, mood, M, fade, turnTo, fly, limit, endStick, can, room, loc, go, face, glance, checkpoint, caught, card, clock, panic, press, aim, leave, yell, drums, el, HND, feet, jiggle } = X, { shove, rams, pry } = X.FX, AN = X.AN, iz = k => (S().iz || []).includes(k);
  const HOLE = V(2.45, 2.69, 3.55), FD = V(0, 1.2, 0), BATH = V(1.9, 1, 7), S = () => X.S, T = () => X.t, holeM = W.hole.children[1].material, PADX = -.965, PADZ = 5.83;
  const lamps = o => Object.assign(W.lamp, { hall: 0, salon: 0, kitchen: 0, bed: 0, bath: 0 }, o), shake = v => { if (!calm) cam.shake = Math.max(cam.shake, v); };
  const eye = (p, look) => { cam.move = cam.turn = null; cam.lim = null; cam.pos.copy(p); [cam.yaw, cam.pitch] = aim(cam.pos, look); };
  const cut = async (s = .25) => { $('fade').style.opacity = 1; await wait(s); }, open = (s = .6) => fade(0, s);
  const cap = async (text, s = 2) => { $('cap').textContent = tr(text); $('cap').style.opacity = 1; await wait(s); $('cap').style.opacity = 0; await wait(.5); };
  const peep = v => { $('peep').hidden = !v; cam.fov = v ? 84 : 76; };

  // Yukarısı, birinci bölümün bittiği hâliyle
  function upstairs() {
    W.setStair(false); W.setCopy(false); W.power = 1; W.dim = .62; W.tvOn = false; W.clockOn = false; W.setBolt(true); W.setDoor(0, true); lamps({ hall: 1, salon: 1, kitchen: .6, bed: .7, bath: .6 });
    W.coat.visible = true; W.plate1.visible = W.plate2.visible = true; W.note.visible = false; W.setDoll(3); W.chair2.position.set(4.55, 0, .98); W.chair2.rotation.set(0, .5, 0); W.refresh();
  }
  // Alt kat: aynı ev, daha karanlık
  function downstairs(d = .5) {
    W.setStair(false); W.setCopy(true); W.power = 1; W.dim = d; W.tvOn = false; W.clockOn = true; W.setTime(0, 52); W.setBolt(true); W.setDoor(0, true); lamps({ hall: .75, salon: .85, kitchen: .6, bath: .5, bed: .5 });
    W.coat.visible = false; W.plate1.visible = W.plate2.visible = true; W.note.visible = false; W.setInner('bed', false, true); W.setInner('bath', true, true); F.locked = 'bed'; W.pad.visible = true; W.pad.position.set(PADX, 1.12, PADZ); W.pad.rotation.y = 0; W.cell.visible = false; W.fingers.visible = false; holeM.color.setHex(0xffc070); W.refresh();
  }
  const ayseAt = (m, x, z, ry, y = 0) => { m.visible = true; m.position.set(x, y, z); m.rotation.y = ry; W.refresh(); };

  // ---------- Açılış: oyuncu, farkında olmadan adamın gözünden bakar
  async function delik() {
    checkpoint('delik'); Object.assign(F, { busy: true, quiet: true }); let seen = 0; try { seen = localStorage.getItem('kbv-acilis2'); localStorage.setItem('kbv-acilis2', 1); } catch {}
    const go2 = () => X.restart('cep'); $('skip').hidden = !seen; press($('skip'), go2);
    downstairs(.22); lamps({ salon: .5 }); W.mq.visible = false; eye(V(2.2, 1.5, 3.95), V(2.4, 1.6, 3)); limit(.5, .4); mood(.3); await wait(.4); await cap('Üç ay önce', 1.8); await open(1.4);
    snd.above(.75); await wait(1); await say('Eve geldi.', 'think'); cam.lim = null; turnTo(HOLE, 2); snd.above(.6); await wait(1.6);
    await dread('Basılı tut: deliğe yaklaş', 3.2, { to: V(2.45, 2.5, 3.62), look: V(2.45, 2.7, 3.5), track: 1, fov: 26, at: [[.25, () => snd.mbreath(.45, 0)], [.6, () => snd.above(.7)], [.85, () => snd.mbreath(.6, 0)]] });
    const see = async (look, f) => { await cut(.12); upstairs(); W.coat.visible = false; f(); peep(true); eye(V(2.45, .055, 3.55), look); limit(.2, .12); W.refresh(); await open(.4); };
    await see(V(4.2, .85, 2), () => { W.plate2.visible = false; W.setDoll(0); W.chair2.position.set(4.2, 0, 1.3); W.chair2.rotation.set(0, 0, 0); W.dim = 2; F.fill = .5; }); snd.cutlery(.3); snd.mbreath(.4, 0); await wait(1.3); await say('Tek tabak.', 'think'); await say('Hep tek tabak.', 'think', .4);
    await see(V(1.46, .7, 4.2), () => { W.plate2.visible = false; W.setDoll(0); lamps({}); W.tvOn = true; W.dim = .6; F.fill = .1; }); $('cap').textContent = ''; snd.boot(.3, .2); await wait(1); await say('Uyuyamıyor. Ben de uyuyamıyorum.', 'think', .3);
    await see(V(4.2, .62, 2.5), () => { W.dim = 2; F.fill = .55; }); snd.box(.2, .12); await wait(1.5); snd.mbreath(.8, 0); await say('Bu gece ikinci tabağı ben koydum.', 'think', .5); snd.hush = 2; await wait(.8);
    snd.sting(.9); await cut(.9); peep(false); $('skip').hidden = true; mood(.1); await wait(.8); await cap('Bölüm 2: Alt Kat', 2.4); await wait(.4); go2();
  }

  // ---------- Yağmurluğun cebinde çalan telefon
  async function cep() {
    upstairs(); clock('00.41'); X.put('table'); eye(V(2.95, 1.55, 2.35), V(4.2, .7, 2.5)); open(1.2); mood(.4, .06); F.busy = true; await wait(1.4); await say('Alt kattayım yazmış.', 'think'); await say('Orası aylardır boş diyorlardı.', 'think'); await wait(.3);
    W.pocket.visible = true; const P = V(.66, .9, 1.62); let on = true; const ring = () => { const [v, p] = loc(P); snd.ring(p, Math.max(.35, v)); }; ring(); (async () => { while (on) { await wait(2.6); if (on) ring(); } })();
    turnTo(V(0, 1.2, 2.2), 1); await wait(1.2); await say('Bir telefon çalıyor. Benimki değil.', 'think'); F.busy = false; F.creep = V(.8, 0, 1.62); goal('Sese git', 'mid'); await until(() => can() && room(cam.pos) === 'h'); glance(P, .9); say('Yağmurluğun cebinden geliyor.', 'think'); F.pocket = true; goal('Cebine bak', 'door'); await evt('cep'); F.pocket = false; F.creep = null; goal('');
    await dread('Aşağı kaydır: elini cebe sok', 3.4, { g: 'd', hnd: HND.pocket, to: V(.28, 1.4, 1.72), look: V(.72, .95, 1.62), fov: 20, at: [[.25, () => snd.drip(.2, .3)], [.5, () => snd.creak(.6, .1, 6)], [.75, () => { on = false; snd.hush = 2.4; }], [.95, () => { shake(.03); snd.ring(0, 1); }]] }); W.pocket.visible = false; snd.scared(.6);
    await phone('<p class="from">Arayan</p><h2>Gece Lokma Merkez</h2><p class="msg">Ayşe’nin telefonu. Ekranı çatlak, kılıfı ıslak.</p>', ['Aç']); F.busy = true; F.call = true; W.sill.on = .7; fly(V(.1, 1.52, 2.35), V(0, .62, 0), 2.2); await say('Ayşe! Yarım saattir sana ulaşamıyoruz.', 'tv');
    let c = await choose(['Ben Ayşe değilim.', 'Ayşe nerede?'], 8); await say(c === 1 ? 'Ayşe nerede?' : 'Ben Ayşe değilim.', 'me'); feet(.62, 0, 5, .6, .5); await say('Siz kimsiniz? Telefonun konumu hâlâ o binada.', 'tv'); mood(.75, .45); W.lamp.hall = .45; await say('Teslimat için girdi. Bir daha çıkmadı.', 'tv'); snd.hush = 3; F.call = false; snd.click(); await wait(.5); await say('Kapının önünde biri duruyor.', 'think'); await jiggle(2); snd.mbreath(.8, 0); await wait(1.4); await feet(0, -.62, 4, .6, .45); W.sill.on = .3; W.lamp.hall = 1; snd.scared(.6);
    await phone('<p class="from">Ayşe, 00.19, gönderilemedi</p><p class="msg">alt katta biri var beni içeri çek</p>', ['Aşağıda']); mood(.6, .2); await wait(.5);
    c = await choose(['155’i ara', 'Kimseyi arama']); if (c === 0) { S().called = true; await say('155: Ekip on beş dakikaya orada. Dairenizden çıkmayın.', 'tv'); } else await say('Demin kimseyi bulamadılar. Yine bulamazlar.', 'think');
    F.busy = true; snd.hush = 1; await wait(.8); snd.pound(2, 0, .7, .6); W.sway = .1; await wait(1.5); await say('Aşağıdan bir kadın sesi: "Yardım edin."', 'think'); await say(S().called ? 'On beş dakikası yok.' : 'Beni duyuyor. Ben de onu duyuyorum.', 'think');
    F.busy = false; F.leaveHome = true; goal('Dış kapıdan çık', 'door'); await evt('cik'); F.leaveHome = false; goal('');
    await dread('Sola kaydır: kilidi çevir', 3.4, { g: 'l', hnd: HND.bolt, to: V(.14, 1.55, .78), look: V(.36, 1.22, 0), tick: (e, k) => W.setBolt(.95 - .13 * k), at: [[.3, () => snd.rattle(0, .3)], [.92, () => { snd.lock(); snd.hush = 1.6; }]] }); W.setBolt(false); snd.creak(0, .16, 12); W.setDoor(.5); await wait(.9); await cut(.7); checkpoint('merdiven'); merdiven();
  }

  // ---------- Merdiven: otomatik ışık söner
  const lightOn = s => { W.stairOn = 1; F.lit = T() + s; snd.click(); };
  function stairs() { W.setCopy(false); W.setStair(true); W.power = 0; W.setDoor(0, true); W.stairOn = 0; F.quiet = true; F.free = false; W.coat.visible = false; W.refresh(); }
  async function merdiven() {
    stairs(); F.busy = true; pl.on = false; eye(V(40, 1.55, .7), V(40, .4, 4)); await open(.8); await wait(.4); lightOn(99); snd.creak(-.2, .08, 6); mood(.4, .05); await say('Merdivenin ışığı kendi kendine söner.', 'think'); F.busy = false; goal('Alt kata in', 'st3'); F.sw = true;
    const lim = T() + 14; await until(() => can() && (cam.pos.z > 3.2 || T() > lim)); W.stairOn = 0; snd.powerdown(); snd.hush = 3; shake(.02); mood(.7, .3); await wait(1.2); snd.boot(.55, -.3); await wait(.8); snd.boot(.7, -.2); say('Yukarıda biri var.', 'think'); goal('Işığı yak', 'st1'); F.swGo = true; let bt = true; (async () => { while (bt) { await wait(1.5); if (bt) snd.boot(.85, (Math.random() - .5) * .8); } })();
    await evt('isik'); bt = false; F.swGo = false; F.busy = true; goal(''); endStick(); snd.click(); snd.hush = 2; fly(V(40.42, -.36, 6.2), W.sw[1], .7); await wait(.7); await say('Yanmadı.', 'think', -.4); snd.hush = .8; await wait(.5); await AN.dugme(() => { W.stairOn = 1; }); man.show(40, .95, 0); man.dy = 0; man.look = null; man.headDown = 1; man.light = 1.1; man.smileT = .3; lightOn(99); snd.scared(1); shake(.05); mood(.95, .7);
    fly(V(40.05, -.25, 5.95), V(40, 1.35, .95), .5); await wait(1.5); man.headDown = 0; man.look = cam.pos; man.smileT = 1; await wait(1.1); await say('Yağmurluğunu giymiş.', 'think'); await say('Sıra bende.', 'man'); man.look = null; await face(40, -2, .8); await go([[40, .35]], .7); man.hide(); snd.slam(.9); await wait(.5); snd.lock(); mood(.6, .2); await wait(.6); await say(iz('anahtar') ? 'Evime girdi. Yedek anahtar ondaymış.' : 'Evime girdi. Kapıyı içeriden kilitledi.', 'think'); W.stairOn = 0; snd.powerdown(); pl.on = true;
    F.busy = false; goal('Alt kata in', 'st3'); await wait(.4); say('Geri dönemem.', 'think'); F.creep = V(41.3, 0, .2); F.downDoor = true; await evt('altkapi'); F.downDoor = false; F.creep = null; goal(''); F.pl = .3;
    await dread('Basılı tut: kapıyı it', 3.6, { hnd: HND.push, to: V(41.3, -2.05, 1.0), look: V(41.3, -2.2, -.3), at: [[.2, () => snd.creak(0, .1, 6)], [.5, () => snd.creak(0, .16, 10)], [.75, () => { snd.hush = 2; }]] }); snd.demirKapi(0, .24); await say('O benim evimde. Ben de onunkinde.', 'think'); await cut(.6); F.pl = 1; checkpoint('alt'); alt();
  }

  // ---------- Kopya ev
  async function alt() {
    downstairs(.55); F.busy = true; F.quiet = false; pl.on = true; clock('00.52'); eye(V(0, 1.55, .75), V(0, 1.3, 6)); mood(.45, .1); await open(1.6); await wait(.8); await say('Burası benim evim.', 'think', .3); F.busy = false; goal('Salona bak', 'sal'); await wait(1); say('Aynı halı. Aynı saat. Aynı tablolar.', 'think');
    await until(() => can() && room(cam.pos) === 's'); F.quiet = true; F.creep = V(4.2, 0, 2.7); glance(V(4.2, 1.1, 2.7), .8); snd.sting(.4); mood(.75, .5); await say('Masada biri oturuyor.', 'think'); goal('Yavaşça yaklaş', 'table'); F.face = true; await evt('yuz'); F.face = false; F.creep = null; goal(''); const r0 = W.mq.rotation.y;
    await dread('Sağa kaydır: yüzünü çevir', 3.8, { g: 'r', hnd: HND.face, to: V(3.52, 1.4, 2.32), look: V(4.2, 1.27, 2.7), fov: 24, at: [[.3, () => snd.creak(.2, .12, 6)], [.62, () => snd.creak(.2, .16, 8)], [.88, () => { snd.hush = 1.5; }]], tick: k => { W.mq.rotation.y = r0 + 1.05 * k; } }); W.refresh(); snd.sting(.8); snd.scared(1); shake(.04); mood(.6, .25); await wait(1.2); await say(iz('kazak') ? 'Bez bebek. Kaybolan mavi kazağım bunun üstünde.' : 'Bez bebek. Üstünde benim kazağım var.', 'think'); await say('Beni yapmış.', 'think', .4);
    F.busy = false; goal('Duvardaki fotoğraflara bak', 'sofa'); F.photos = true; await evt('foto'); F.photos = false; F.busy = true; goal(''); F.torch = true; F.pl = .55; snd.click(); fly(V(3.55, 1.6, 3.5), V(3.95, 1.62, 4.9), 1.4); await wait(1.6); snd.low(); await say('Hepsi benim penceremden.', 'think');
    await phone(`<p>Eylül. Üst kata taşındılar.</p><p>Kasım. Adımlarını ezberledim. Tavanı deldim.</p><p>Bu gece. Kurye kılığında kapısına gittim. ${S().opened ? 'Bana kapıyı açtı.' : 'Bana kapıyı açmadı.'}</p><p>Gerçek kurye erken geldi. Onu da içeri aldım.</p>`, ['Bırak'], true); F.torch = false; F.pl = 1; mood(.6, .2);
    F.busy = false; await wait(.8); M.sor('evinde'); await M.bitsin(24); await wait(.6); let on = true; const kick = () => { const [v, p] = loc(V(-1, .5, 5.5)); snd.pound(2, p, Math.max(.4, v), .4); }; kick(); (async () => { while (on) { await wait(4.4); if (on) kick(); } })(); await wait(1.2); say('Yatak odasından geliyor.', 'think'); goal('Yatak odasının kapısına git', 'end'); F.listen = true; await evt('dinle'); on = false; F.listen = false; F.busy = true; goal(''); turnTo(V(-1, 1.12, 5.7), .6);
    await wait(.6); await say('Ayşe?', 'me'); await wait(.5); await say('Kim var orada? Lütfen aç.', 'tv'); W.fingers.visible = true; snd.nail(-.3, .4); snd.low(); fly(V(-.38, 1.12, 5.06), V(-.97, .03, 5.44), 1.5); await wait(1.5); await say('Parmakları kapının altından uzanıyor.', 'think'); await say('Üst kattanım. Kapıda asma kilit var.', 'me'); await say('Anahtarı yağmurluğunda. Eve gelince kapının yanına asıyor.', 'tv'); await say('Her seferinde duyuyorum.', 'tv'); await wait(.4); snd.above(1); W.sway = .12; await wait(.5); W.fingers.visible = false; snd.thump(-.3, .5); await say('Duydun mu? Yukarıda!', 'tv', -.3); fly(V(-.3, 1.55, 5.1), V(0, 1.9, 3), .9); await wait(.9); await say('O zaman gelmesini beklemem lazım.', 'think', .3);
    F.busy = false; await wait(.5); snd.above(1); W.sway = .12; mood(.65, .3); await wait(1.6); await say(iz('delik') ? 'Yukarıda yürüyor. Yerdeki delik buraya açılıyor.' : 'Yukarıda yürüyor. Benim evimde.', 'think'); goal('Tavandaki delikten bak', 'sal'); F.hole = true; (async () => { while (F.hole) { await wait(5); if (F.hole) snd.above(.8); } })(); await evt('bak'); F.hole = false; goal('');
    await dread('Basılı tut: deliğe yaklaş', 3.6, { to: V(2.42, 2.5, 3.4), look: V(2.45, 2.7, 3.54), track: 1, fov: 26, at: [[.3, () => snd.above(.9)], [.7, () => { snd.hush = 3; }]] });
    // Yukarısı: adam masanın başında
    await cut(.12); upstairs(); W.coat.visible = false; W.dim = 1.5; F.fill = .4; peep(true); eye(V(2.45, .055, 3.55), V(3.05, 1.05, 1.5)); limit(.25, .2); man.show(2.95, 1.35, 1.2); man.dy = 0; man.look = null; man.headDown = .6; man.light = .7; man.smileT = .4; await open(.4); snd.cutlery(.3); await wait(1.4); await say('Soframa oturmuş gibi bekliyor.', 'think'); snd.hush = 5; man.headDown = 0; await wait(.7); await face(2.45, 3.55, 1.3); await wait(.5); await go([[2.62, 2.72]], .8); cam.lim = null; turnTo(V(2.55, .5, 2.95), .5);
    { const t0 = T(); man.look = cam.pos; await until(() => { const k = Math.min(1, (T() - t0) / .55); man.dy = -1.42 * k; man.g.position.z = 2.72 + .3 * k; return k >= 1; }); } man.light = 1.7; man.smile = man.smileT = 1; snd.sting(1.1); snd.scared(1); shake(.06); mood(1, .9); await wait(1.4); man.tiltT = .3; await say('Evime hoş geldin.', 'man', .4); await AN.catal(); await cut(.4); man.hide(); man.dy = 0; man.tiltT = 0; F.fill = 0; peep(false); checkpoint('saklan'); saklan();
  }

  // ---------- Saklanma: bildiği yerler işe yaramaz
  async function saklan() {
    downstairs(.5); W.setMq(4.2, 2.7, Math.PI + 1.05); F.busy = false; F.quiet = true; F.free = false; eye(V(2.35, 1.55, 3.05), V(4.2, 1.1, 2.7)); open(.5); mood(.9, .6); for (let i = 0; i < 4; i++) setTimeout2(i * .4, () => snd.above(.9)); await wait(.6); say('Aşağı iniyor.', 'think');
    F.hide = F.seat = true; F.run = true; goal('Saklan', 'table'); let end = T() + (S().oyala ? 31 : 24), told = 0; setTimeout2(1.4, () => M.sor('asagi')); setTimeout2(2.2, () => say('Dolabı, küveti, perdeyi biliyor. Mankene bakmaz.', 'think', .6)); setTimeout2(9, () => { snd.boot(.6, -.6); snd.slam(.6); });
    await until(() => { const left = end - T(); if (hid.spot && end > T() + 4) end = T() + 4; if (left < 6 && !told) { told = 1; snd.rattle(loc(FD)[1], .8); } $('goal').textContent = tr(`Mankenin yerine geç: ${Math.max(0, Math.ceil(left))}`); return left <= 0 && !(cam.move && F.busy); });
    F.hide = F.seat = false; F.run = false; if (!hid.spot) return caught('Saklanmaya vaktin yetmedi.'); hid.lock = true; $('out').hidden = true; goal('Sessiz kal'); sofra();
  }
  const setTimeout2 = (s, f) => { const e = T() + s; until(() => T() >= e).then(f); };

  // Manken yerine sofraya oturmak
  async function sofra() {
    F.turned = true; snd.lock(); snd.creak(loc(FD)[1], .16, 12); W.setDoor(.9); man.show(.1, -.3, 0); man.light = .7; man.look = null; man.headDown = 0; man.smileT = .3; man.dy = 0; await go([[0, .75]], .9); W.setDoor(0); await wait(.6); snd.slam(.6); await wait(.6); snd.keys(loc(FD)[1], .8); W.key.visible = true; await say('Anahtarı astı.', 'think');
    // Mesajda yazdığın yere bakar, sonra bunu sana anlatır: seni bebek sanıyor
    if (hid.spot === 'seat' && S().yer2) { const k = S().yer2 === 'tub'; await go(k ? [[0, 5.7], [1.7, 6], [2.3, 5.95]] : [[0, 2.7], [1.7, 2.6], [2.7, 1.5], [3.3, 1.1]], 1.25); await face(...(k ? [3.5, 5.8] : [3.6, 0]), .4); snd.hanger(loc(man.g.position)[1], 1); await wait(1.2); await say('Yok.', 'man', .2); await go(k ? [[1.7, 6], [0, 5.7]] : [[2.7, 1.5]], 1.1); }
    if (hid.spot !== 'seat') { const b = hid.spot === 'tub' ? [[0, 5.7], [1.7, 6], [2.35, 5.95]] : [[0, 2.7], [1.7, 2.6], [2.7, 1.6], [3.6, 1.15]]; F.turned = false; await go(b, 1.3); man.look = cam.pos; man.light = 1.3; await say('Üç ay tavandan dinledim. Nereye kaçacağını biliyorum.', 'man'); return caught('Saklandığın yerleri ezberlemiş. Beklemediği bir yere geç.'); }
    const near = async (x, z, fx, fz, dy, l = 1.1) => { await go([[x, z]], .9); await face(fx, fz, .6); man.dy = dy; man.look = cam.pos; man.light = l; };
    await go([[0, 2.65], [1.8, 2.65], [3.05, 1.35]], .95); F.turned = false; await near(4.2, 1.12, 4.2, 3, -.3); snd.chair(0); mood(1, .7); await wait(.9); await say('Beklettim. Özür dilerim.', 'man'); if (S().yer2) await say(S().yer2 === 'tub' ? 'Bana küvetteyim diye yazdı. Yalancı.' : 'Bana perdenin arkasındayım diye yazdı. Yalancı.', 'man');
    await say(S().name ? 'Adı Deniz’miş. Bana kendisi söyledi.' : 'Adını söylemedi. Sana da bir ad bulamadım.', 'man'); F.turned = true; await face(5.6, .6, .8); man.look = null; await say('Üç ay onu dinledim. Bir çift ayak. Bir tabak.', 'man', .4); snd.cutlery(.1); await wait(1);
    if (!S().sessiz) { snd.buzz(1.4); mood(1, 1); if (await panic('Telefonu sustur!', 2.4)) { hid.noise += .1; S().sessiz = true; M.ciz(); await wait(.5); } else { F.turned = false; man.look = cam.pos; snd.hush = 2; await face(4.2, 3, .35); snd.buzz(1); await wait(1.3); await say('Senin telefonun yok ki.', 'man', .9); F.turned = true; await face(5.6, .6, .8); man.look = null; } } { const h = { ward: 'Bu gece dolaba girdi. Nefesini duydum.', under: 'Bu gece yatağın altına girdi. Nefesini duydum.', tub: 'Bu gece küvete yattı. Nefesini duydum.' }[S().hid]; if (h) await say(h, 'man', .3); }
    F.turned = false; await face(4.2, 3, .6); man.look = cam.pos; man.dy = -.36; man.g.position.z = 1.24; man.smileT = .8; man.light = 1.4; snd.low(); await say(S().father ? 'Babam içeride dedi. Yalan söyledi. Sen söylemezsin.' : S().know.includes('Evde yalnızsın.') ? 'Yalnız olduğunu öğrendim. Artık değil.' : 'Kaç kişi olduğunu söylemedi. Ben zaten biliyordum.', 'man', .3); man.tiltT = .3; await wait(1.3);
    // Arkana geçer: göremezsin
    F.turned = true; man.tiltT = 0; man.dy = 0; man.look = null; snd.chair(.1); await go([[3.05, 1.3], [2.95, 2.75]], .8); await wait(.4); F.turned = false; await go([[3.55, 3.2], [4.15, 3.3]], .7); await face(4.2, 2.6, .5); snd.hush = 5; mood(1, 1); snd.mbreath(1, .3); await wait(1.8); await say('Bugün sıcaksın.', 'man', .5); snd.mbreath(1, -.2); await wait(1); F.turned = true; W.flick = .03; snd.powerdown(); snd.hush = 1.6; await wait(1.1); await AN.omuz(); W.flick = 1; snd.scared(1); await wait(.6);
    { const p = loc(V(-1, 1, 5.5))[1]; snd.pound(3, p, .9, .35); await wait(1.1); await say('Misafirimiz acıkmış.', 'man'); } if (!hid.spot) return; await go([[2.95, 2.9], [1.8, 2.65], [0, 2.4], [-1.7, 2.1]], 1); man.hide(); await wait(.6); snd.drawer(loc(V(-2.5, 1, 1))[1]); await say('Mutfakta. Şimdi.', 'think'); hid.lock = false; hid.noise = 0; F.turned = false; checkpoint('anahtar'); await leave(); anahtar(true);
  }

  // ---------- Anahtar: ses çıkarmadan yürü
  async function anahtar(cont) {
    if (!cont) { downstairs(.5); W.key.visible = true; X.put('table'); eye(V(3, 1.55, 2.5), V(1, 1.2, 2.6)); open(.8); } W.mq.visible = false; F.quiet = true; F.free = false; F.run = false; F.busy = false; pl.on = false; mood(.75, .35);
    man.show(-2.45, 1.1, Math.PI); man.dy = 0; man.look = null; man.headDown = .7; man.light = .5; man.smileT = .3; F.sneak = 1; hid.noise = 0; hid.air = 1; $('hide').className = 'sneak'; $('hide').hidden = false; F.creak = () => heard('Adımını duydu.');
    let on = true; F.until = T() + (S().yer2 ? 125 : 105); (async () => { let i = 0; while (on) { const p = loc(V(-2.45, 1, 1)); if (i++ % 2) snd.hum(p[1], Math.max(.4, p[0])); else snd.plates(p[1], .5); await wait(3.6); } })(); (async () => { await until(() => !on || T() > F.until - 14); if (on) { snd.cutlery(loc(V(-2.45, 1, 1))[1]); say('Yemek hazır, diyor. Acele etmeliyim.', 'think'); } await until(() => !on || T() > F.until); if (on && !F.dread) heard('Sofraya döndü. Sandalye boştu.'); })();
    const heard = async why => { if (!on) return; on = false; F.sneak = 0; caught(why); }, slip = v => { snd.keys(0, .9); hid.noise += v; shake(.02); };
    goal('Anahtarı al', 'door'); say('Yavaş yürürsem duymaz.', 'think'); F.key = true; await evt('anahtar'); F.key = false; goal(''); await dread('Basılı tut: anahtarı al', 3.4, { hnd: HND.key, to: V(.36, 1.55, .72), look: V(.62, 1.36, .1), fov: 26, slip: () => slip(.4), at: [[.5, () => snd.keys(.1, .25)], [.8, () => { snd.hush = 1; }]] }); W.key.visible = false; snd.keys(0, .3);
    F.busy = true; await say('Çıkış kapısı tam yanımda.', 'think'); const c = await choose(['Ayşe’yi çıkar', 'Tek başına kaç']);
    if (c === 1) { on = false; F.sneak = 0; $('hide').hidden = true; S().fled = true; snd.lock(); W.setBolt(false); await wait(.3); snd.creak(0, .3, 12); await wait(.5); await say('Misafir kalmaz mısın?', 'man'); await say('Koş!', 'think', -.6); await cut(.3); man.hide(); checkpoint('kacis'); return kacis(); }
    S().fled = false; await say('İkimiz çıkarken görür. Onu bir odaya çekmeliyim.', 'think'); F.busy = false; goal('Ayşe’nin telefonunu banyoya bırak', 'bath'); F.drop = true; await evt('birak'); F.drop = false; goal(''); await dread('Basılı tut: telefonu bırak', 2.6, { hnd: HND.drop, to: V(1.98, 1.42, 7.02), look: V(1.9, .86, 7.6), slip: () => slip(.25) }); snd.click(); F.busy = false; say('Arayınca buraya gelir.', 'think');
    goal('Asma kilidi aç', 'end'); F.unlock = true; await evt('kilit'); F.unlock = false; goal(''); await dread('Sağa kaydır: asma kilidi aç', 4, { g: 'r', hnd: HND.pad, to: V(-.42, 1.4, 5.72), look: V(-.98, 1.12, 5.8), fov: 22, slip: () => slip(.35), at: [[.35, () => snd.keys(0, .3)], [.7, () => snd.keys(0, .35)], [.92, () => { snd.hush = 1; }]] }); snd.lock(); W.pad.visible = false; F.locked = ''; ayseAt(W.ayse, -3.45, 4.62, .75); W.setInner('bed', true, false, 1); snd.creak(0, .08, 8);
    F.busy = false; goal('Ayşe’yi bul', 'bed'); await until(() => can() && room(cam.pos) === 'b'); glance(V(-3.4, .6, 4.7), .8); await say('Kırmızı kask. O, Ayşe.', 'think', -.3); goal('İpleri çöz', 'bed'); F.free2 = true; await evt('coz'); F.free2 = false; goal(''); await dread('Basılı tut: ipleri çöz', 3.6, { hnd: HND.rope, to: V(-2.85, 1.05, 5.35), look: V(-3.45, .5, 4.7), at: [[.3, () => snd.scared(.4)], [.65, () => snd.creak(-.2, .08, 5)]] }); on = false; F.sneak = 0; $('hide').hidden = true;
    await say('Yürüyebilir misin?', 'me'); await say('Koşarım.', 'tv'); man.hide(); checkpoint('tuzak'); tuzak(true);
  }

  // ---------- Tuzak: onu banyoya çek, kapıyı üstüne kilitle
  async function tuzak(cont) {
    if (!cont) { downstairs(.5); W.pad.visible = false; F.locked = ''; W.setInner('bed', true, true); eye(V(-2.85, 1.3, 5.35), V(-1, 1.3, 5.5)); open(.6); } W.mq.visible = false; F.quiet = true; F.busy = true; pl.on = false; hid.noise = 0; W.ayse.visible = false; ayseAt(W.ayseUp, -2.9, 4.95, 1.4); W.ayseUp.children.at(-1).visible = W.ayseUp.children.at(-2).visible = false; mood(.8, .4);
    snd.hush = 3; await wait(1.4); await say('Tabak sesi kesildi.', 'think', -.3); snd.slam(1); snd.chair(-.3); await wait(.5); await say('Sandalye boş.', 'man', .2); mood(1, .8); W.setInner('bed', true, false, 3); fly(V(-2.05, 1.5, 5.42), V(1, 1.25, 5.8), 1.1); W.dim = .75; lamps({ hall: 1, bath: 1 }); limit(.4, .2); snd.boot(.9, .3);
    if (!await panic('Telefonu ara!', 6)) return caught('Telefon hiç çalmadı.'); let on = true; (async () => { while (on) { snd.ring(.5, .75); await wait(2.6); } })(); await say('Çalıyor.', 'think', -.5);
    man.show(0, 3.2, 0); man.dy = 0; man.look = null; man.light = 1; man.smileT = .1; man.headDown = 0; await go([[0, 5.5]], 1.15); await face(-1.5, 5, .7); man.look = cam.pos; snd.hush = 2.5; snd.scared(.4); await wait(1.7); snd.ring(.5, 1); man.look = null; await wait(.4); await face(1.7, 6, .5); await go([[1.35, 5.98], [1.9, 6.7]], 1.1); on = false;
    if (!await panic('Kapıyı kapat!', 3.2)) return caught('Kapıyı zamanında kapatamadın.'); F.torch = true; F.pl = .16; const B = { hall: true, why: 'Kapıyı üstüne kapatamadın.', miss: v => { W.ayseUp.visible = !v; } }; W.ayseUp.visible = false; await shove('bath', { ...B, from: .3 }); F.locked = 'bath'; fly(V(-.5, 1.5, 5.75), V(1, 1.2, 6.3), .4);
    // Kapıyı tut, Ayşe kilidi takar
    ayseAt(W.ayseUp, .52, 6.5, 1.75); say('Tut! Kilidi takıyorum!', 'tv'); await rams('bath', { ...B, lines: [() => say('Anahtar dönmüyor!', 'tv'), () => say('Az kaldı! Bir kere daha!', 'tv')] });
    W.pad.visible = true; W.pad.position.set(-PADX, 1.12, 6.33); W.pad.rotation.y = Math.PI; snd.lock(); snd.keys(.2, .6); W.refresh(); mood(.6, .1); snd.hush = 3; await wait(1.6); await say('Kapıyı açar mısınız?', 'man', .2); const c = await choose(['Kapıya bırakın, alırım.', 'Olmaz.']); await say(c ? 'Olmaz.' : 'Kapıya bırakın, alırım.', 'me', .5); snd.hush = 1.6; await wait(1.5); snd.nail(.2, .8); await wait(1.9); snd.kulak(.6, .8); await say('Yemeği soğutuyorsunuz.', 'man', .3);
    snd.pound(4, .2, 1.5, .24); shake(.08); W.sway = .2; mood(1, .8); await say('Kapı dayanmayacak!', 'tv', -.4); W.ayseUp.visible = false; F.torch = false; F.busy = false; F.run = true; F.out = true; goal('Dış kapıya koş', 'door'); turnTo(V(0, 1.3, 1), .5); (async () => { while (F.out) { await wait(1.3); if (F.out) { const [v, p] = loc(BATH); snd.pound(2, p, Math.max(.7, v * 1.4), .3); shake(.02); } } })(); (async () => { for (const k of ['bath', 'kitchen', 'salon']) { await wait(1.1); W.lamp[k] = 0; snd.click(); } })();
    await evt('disari'); F.out = false; F.busy = true; goal(''); snd.lock(); snd.slam(.7); await cut(.35); checkpoint('kacis'); kacis();
  }

  // ---------- Merdivende kovalamaca
  const PATH = [[41.3, .85], [41.3, 5.9], [40, 5.9], [40, .85]], LEN = PATH.slice(1).map((b, i) => Math.hypot(b[0] - PATH[i][0], b[1] - PATH[i][1])), ALL = LEN.reduce((a, b) => a + b);
  const along = s => { s = Math.max(0, Math.min(ALL, s)); for (let i = 0; i < 3; i++) { if (s <= LEN[i] || i === 2) { const k = Math.min(1, s / LEN[i]), a = PATH[i], b = PATH[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], b[1] - a[1])]; } s -= LEN[i]; } };
  const prog = p => p.x > 40.65 ? (p.z < 5.2 ? p.z - .85 : LEN[0] + Math.max(0, 41.3 - p.x)) : p.z > 5.2 ? LEN[0] + Math.max(0, 41.3 - p.x) : LEN[0] + LEN[1] + 5.9 - p.z;
  async function kacis() {
    stairs(); F.busy = true; F.run = true; F.torch = false; F.pl = 1; pl.on = true; const run = !S().fled, A = W.ayseUp; A.children.at(-1).visible = A.children.at(-2).visible = false; eye(V(41.3, -2.05, 1), V(41.3, -1.2, 4)); if (run) { A.visible = true; } mood(1, .8); open(.3); await wait(.3); F.busy = false; goal('Yukarı koş', 'st0'); F.home = true;
    let sa = 1.4, sm = -9, last = T(), st = 0, t0 = T(), live = true; until(() => {
      const dt = T() - last; last = T(); if (!live) return true; const p = prog(cam.pos); if (run) { sa += Math.max(0, Math.min(3.4, (p + 1.7 - sa) * 4)) * dt; const [x, z, r] = along(sa), y = W.ground(V(x, 0, z)); A.position.set(x, y + Math.abs(Math.sin(sa * 4)) * .04, z); A.rotation.y = r; }
      if (sm === -9 && T() > t0 + 2.4) { sm = -.4; man.show(41.3, .5, 0); man.look = cam.pos; man.light = 1.4; man.smile = man.smileT = 1; man.walk = 1; man.run = 1; man.scream = .35; F.flee = 1; drums(); snd.scream(0, 1, true); snd.slam(1.3); snd.crack(0, 1); shake(.06); say(run ? 'Kapıyı kırdı!' : 'Peşimden geliyor!', 'think', -.8); }
      if (sm > -9) { const gap = p - sm; sm += dt * (F.stuck ? .7 : gap > 3.4 ? 2.9 : gap > 1.8 ? 2.3 : 1.9); $('red').style.opacity = Math.max(0, Math.min(.8, 1.05 - gap / 5)); const [x, z, r] = along(sm); man.g.position.x = x; man.g.position.z = z; man.g.rotation.y = r; man.dy = W.ground(V(x, 0, z)); if (sm > st) { st = sm + .6; snd.boot(1.25, 0); shake(.015); } if (sm > p - .75) { live = false; F.got = true; return true; } } return false; }).then(() => { if (F.got) caught(F.pryk ? 'Kapıyı açmaya yetişemedin.' : 'Merdivende yetişti.'); });
    await evt('ev'); F.home = false; F.stuck = true; sm = Math.min(sm, ALL - 4.6); await pry('ev', 9, { pos: V(40, 1.55 + W.ground(V(40, 0, .8)), .8), look: V(40, 1.25 + W.ground(V(40, 0, .8)), 0), set() {}, el: { r: { w: 1, p: V(40.36, 1.05, .06), n: V(0, 0, 1), pose: 'tut', hold: 1 }, l: { w: 1, p: V(39.86, 1.42, .003), n: V(0, 0, 1) } } }); live = false; F.flee = 0; $('red').style.opacity = 0; man.walk = 0; man.run = 0; F.busy = true; goal(''); snd.creak(0, .2, 6); await cut(.25); man.hide(); man.dy = 0; A.visible = false; checkpoint('kapi'); kapi();
  }

  // ---------- Son kapı
  async function kapi() {
    upstairs(); W.coat.visible = false; F.busy = true; F.quiet = true; F.run = false; W.setBolt(false); W.setDoor(.84, true); lamps({ hall: 1, salon: .7 }); man.show(.17, -.5, .06); man.dy = 0; man.light = 1.5; man.look = cam.pos; man.smile = man.smileT = 1; man.headDown = 0; cam.fov = 60; eye(V(.27, 1.6, 1.42), V(-.03, 1.55, -.62)); limit(.22, .16); grip.visible = true; man.arms[0].userData.h.visible = false; mood(1, .95); snd.sting(.8); snd.pound(1, -.2, 1.2); await open(.2);
    const two = !S().fled; if (two) say('İkimiz birden! İt!', 'tv'); await wait(.5); const D = { from: .26, force: two ? 1 : 1.12, why: two ? 'Kapıyı kapatamadınız.' : 'Kapıyı tek başına kapatamadın.' }; await shove('dis', D); cam.fov = 76; await rams('dis', { ...D, n: 3, lines: [() => yell('Soframa dön!'), () => yell('Yemek soğuyor!')] }); snd.lock(2); W.setBolt(true); mood(.7, .2); await fly(V(.1, 1.55, 1.5), V(0, 1.42, 0), .6); snd.scared(1); await wait(.8); snd.hush = 4; await wait(2.2); await say('Ses kesildi.', 'think');
    F.busy = false; F.peep = true; goal('Delikten bak', 'door'); await evt('peep'); F.peep = false; goal(''); await dread('Basılı tut: deliğe yaklaş', 3.2, { hnd: HND.door, to: V(0, 1.55, .2), look: V(0, 1.55, -1), at: [[.35, () => snd.mbreath(.7, 0)], [.8, () => { snd.hush = 2; }]] });
    peep(true); eye(V(0, 1.55, -.09), V(0, 1.7, -.82)); limit(.12, .08); snd.hush = 3; await wait(1.4); await say('Kimse yok.', 'think'); await wait(1);
    man.show(0, -.88, 0); man.headDown = 0; man.light = 1.3; man.look = cam.pos; man.smile = man.smileT = .6; man.dy = -1.1; snd.mbreath(.9, 0); snd.cloth(0, .5); { const t0 = T(); await until(() => { const k = Math.min(1, (T() - t0) / 2.6); man.dy = -1.1 * (1 - k * k * (3 - 2 * k)); return k >= 1; }); } snd.scared(.9); await wait(.8); await say(S().opened ? 'Siz kapıyı bana bir kere açtınız.' : 'Siz kapıyı bana hiç açmadınız.', 'man', .3); await wait(.4);
    W.siren = 1; snd.siren(.5); man.smileT = -.25; await wait(1.4); await say('Polis! Ellerini göster!', 'tv'); snd.pound(1, .3, .8); await wait(.4); man.tiltT = .2; await say('İkinci tabağı ona koymuştum.', 'man', .6); man.headDown = 1; await wait(.7); await cut(.15); man.hide(); man.tiltT = 0; snd.slam(1); await wait(.5); snd.keys(.2, .8); await wait(1.1); peep(false); eye(V(0, 1.55, 1.2), V(0, 1.42, 0)); mood(.2); open(1); if (!S().fled) ayseAt(W.ayseUp, .45, 2.3, -2.6); await wait(1.2); await say('Bu sefer gerçekten gitti.', 'think', .6); await cut(1.6); W.siren = 0; W.ayseUp.visible = false; checkpoint('son'); son();
  }

  // ---------- Sabah
  async function son() {
    const two = !S().fled, A = W.ayseUp; upstairs(); W.coat.visible = false; W.power = 0; pl.on = false; W.day = 1; F.busy = true; F.quiet = true; W.setDoll(0); W.doll.visible = false; W.plate1.visible = W.plate2.visible = false; W.chair2.position.set(4.2, 0, 1.3); W.chair2.rotation.set(0, 0, 0); W.setCurtain(false, true); W.fog.material.opacity = 0; A.children.at(-1).visible = A.children.at(-2).visible = true; W.refresh(); snd.day = true; mood(0); clock('09.20'); eye(V(2.6, 1.55, 3.2), V(3.7, 1.4, 0)); await wait(.6); await cap('Dokuz gün sonra', 2); await open(2.2); await wait(.8);
    await say('Adamı aldılar. Alt katı mühürlediler.', 'think', .3); await say('Perdeyi ilk kez açık bıraktım.', 'think', .4); await wait(.6); snd.bell(); mood(.55, .12); await wait(1.2); await say('Kapı.', 'think'); F.busy = false; F.creep = FD; F.peep = true; goal('Kapıya git', 'door'); await evt('peep'); F.peep = false; F.creep = null; goal('');
    await dread('Basılı tut: deliğe yaklaş', 3, { hnd: HND.door, to: V(0, 1.55, .2), look: V(0, 1.55, -1), at: [[.85, () => { snd.hush = 1.5; }]] }); peep(true); eye(V(0, 1.55, -.09), V(0, 1.5, -.95)); limit(.14, .12); if (two) ayseAt(A, 0, -1.05, 0); await wait(1.5); mood(0);
    if (two) {
      await say('Gece Lokma. Biraz geciktim.', 'tv', .4); let c = await choose(['Kapıya bırakın, alırım.', 'Kapıyı aç']); if (c === 0) { await say('Kapıya bırakın, alırım.', 'me'); await say('Olur. Bu sefer yağmur yok.', 'tv', .3); await choose(['Kapıyı aç']); }
      peep(false); eye(V(0, 1.55, 1.1), V(0, 1.4, -1)); snd.lock(); W.setBolt(false); await wait(.4); snd.creak(0, .05, 5); W.setDoor(1.35); await wait(1.6); await say('İki dakika içeride beklesene.', 'me', .6); await wait(.8); await cut(1);
      W.setDoor(0, true); A.visible = false; W.plate1.visible = W.plate2.visible = true; W.helmet.visible = true; W.refresh(); eye(V(4.12, 1.34, 3.15), V(4.05, .85, 1.5)); limit(.25, .15); await open(1.4); snd.cutlery(0); await wait(1.2); await say('Neden iki tabak?', 'tv', .2); await say('Biri senin.', 'me', 1); await wait(1); await cut(1.4); W.helmet.visible = false;
    } else {
      await say('Kimse yok.', 'think', .5); peep(false); eye(V(0, 1.55, 1.1), V(0, 1.2, -1)); snd.lock(); W.setBolt(false); await wait(.4); snd.creak(0, .05, 5); W.setDoor(1.2); await wait(1.4); W.slip.visible = true; W.slip.position.z = .38; await say('Paspasın üstünde bir fiş var.', 'think'); await phone('<p>GECE LOKMA</p><p>1 porsiyon mantı</p><p>Not: Beni polis çıkardı. Kapıyı dinlediğini biliyorum. Adımı söyledin. Sonra gittin.</p><p>Ayşe</p>', ['Bırak'], true); F.busy = true; W.slip.visible = false; await cut(1);
      W.setDoor(0, true); W.plate1.visible = true; eye(V(4.2, 1.28, 3.05), V(4.2, .9, 1.3)); limit(.25, .15); await open(1.4); snd.cutlery(0); await wait(2); await say('Tek tabak.', 'think', 1); await wait(.6); await cut(1.4);
    }
    // Son kare: aşağıdan, delik kapanır
    W.day = 0; downstairs(.6); W.mq.visible = false; W.tape.visible = true; for (const d of W.dolls) d.visible = false; W.key.visible = false; lamps({ salon: .9 }); W.plate1.visible = W.plate2.visible = false; W.clockOn = false; W.refresh(); eye(V(2.2, 1.5, 3.75), V(4.2, 1.05, 1.4)); await wait(.8); await open(2); await wait(2); if (two) snd.above(.35); fly(V(2.35, 1.6, 3.95), HOLE, 5); await wait(3); snd.cutlery(0); await wait(2.6); { const t0 = T(); snd.chair(.1); await until(() => { const k = Math.min(1, (T() - t0) / 1.4); holeM.color.setRGB(1 - k, .5 * (1 - k), .17 * (1 - k)); W.lamp.salon = .9 * (1 - .75 * k); return k >= 1; }); } snd.thump(0, .8); await wait(1.4); await say('Alt kat artık gerçekten boş.', 'think', 1); snd.hush = 2.5; await wait(1.3); await AN.parmak(); await cut(1.8); bitti();
  }
  function bitti() {
    const s = structuredClone(S()), two = !s.fled; X.finish(); kayit('kurye', two ? 'iyi' : 'kotu', s.iz); snd.day = false;
    const L = [two ? 'Ayşe’yi çıkardın.' : 'Ayşe’yi aşağıda bıraktın.', s.called ? 'Polisi aşağı inmeden aradın.' : 'Polisi komşular aradı.', s.name ? 'Ona adını söylemiştin.' : 'Adını hiç öğrenemedi.', s.opened ? 'Kapıyı ona bir kez açtın.' : 'Kapıyı ona hiç açmadın.'];
    card(`<h1>Son</h1><p>${two ? 'İki tabak. İki sondan iyi olanı.' : 'Tek tabak. İki sondan kötü olanı.'}</p><ul>${L.map(x => `<li>${x}</li>`).join('')}</ul><button id="again">Öbür sonu gör</button><button class="alt" id="new">Hikâyeyi baştan oyna</button>`, true, true);
    $('again').onclick = () => X.begin({ ...s, cp: 'anahtar', fled: false }); $('new').onclick = () => X.begin(X.fresh(), true);
  }

  // Yürürken çıkan ses: hızlı adım duyulur
  function sneak(dt, sp) { if (!F.sneak || X.over) return; hid.noise = Math.max(0, hid.noise + (sp > 1.02 && !F.busy ? (sp - 1.02) * .45 : -.13) * dt); if (hid.noise > .45 && !F.slow) { F.slow = 1; say('Çok ses çıkarıyorum. Yavaş.', 'think'); } $('noise').style.transform = `scaleX(${Math.min(1, hid.noise)})`; $('red').style.opacity = hid.noise * .5; if (hid.noise >= 1) F.creak?.(); }

  const ACTS = [
    { r: 'h', p: V(.7, 1, 1.62), d: 1.7, l: 'Cebine bak', on: () => F.pocket, go: 'cep' },
    { r: 'h', p: V(.2, 1.15, .08), d: 1.9, l: 'Kapıyı aç', on: () => F.leaveHome, go: 'cik' },
    { r: 't', p: W.sw[0], d: 1.3, l: 'Işığı yak', on: () => F.sw && !F.swGo && !W.stairOn, do: () => lightOn(99) },
    { r: 't', p: W.sw[1], d: 1.6, l: 'Işığı yak', on: () => F.sw && !F.swGo && !W.stairOn, do: () => lightOn(99) },
    { r: 't', p: W.sw[1], d: 1.7, l: 'Işığı yak', on: () => F.swGo, go: 'isik' },
    { r: 't', p: V(41.3, 1.1, 0), d: 1.6, l: 'Kapıyı it', on: () => F.downDoor && cam.pos.y < -1, go: 'altkapi' },
    { r: 's', p: V(4.2, 1.2, 2.7), d: 2.1, l: 'Yüzüne bak', on: () => F.face, go: 'yuz' },
    { r: 's', p: V(3.95, 1.6, 4.85), d: 2.1, l: 'Fotoğraflara bak', on: () => F.photos, go: 'foto' },
    { r: 'h', p: V(-.96, 1.12, 5.7), d: 1.6, l: 'Kapıyı dinle', on: () => F.listen, go: 'dinle' },
    { r: 's', p: V(2.45, 2.3, 3.55), d: 1.6, l: 'Delikten bak', on: () => F.hole, go: 'bak' },
    { r: 's', p: V(4.2, 1.1, 2.7), d: 2.1, l: 'Mankenin yerine otur', on: () => F.seat, go: 'otur', do: () => { W.mq.visible = false; snd.chair(0); W.refresh(); X.hide('seat'); } },
    { r: 'h', p: V(.62, 1.34, .1), d: 1.7, l: 'Anahtarı al', on: () => F.key, go: 'anahtar' },
    { r: 'w', p: V(1.9, .95, 7.6), d: 1.9, l: 'Telefonu bırak', on: () => F.drop, go: 'birak' },
    { r: 'h', p: V(-.96, 1.12, 5.8), d: 1.6, l: 'Asma kilidi aç', on: () => F.unlock, go: 'kilit' },
    { r: 'b', p: V(-3.4, .6, 4.65), d: 2.1, l: 'İpleri çöz', on: () => F.free2, go: 'coz' },
    { r: 'h', p: V(.2, 1.15, .08), d: 2, l: 'Dışarı çık', on: () => F.out, go: 'disari' },
    { r: 't', p: V(40, 1.1, .02), d: 1.7, l: 'İçeri gir', on: () => F.home && cam.pos.y > .9, go: 'ev' },
  ];
  const RUN = { delik, cep, merdiven, alt, saklan, anahtar, tuzak, kacis, kapi, son };
  return { ACTS, sneak, start(cp) { F.items = false; F.free = false; $('fade').style.opacity = 1; RUN[cp](); } };
}
