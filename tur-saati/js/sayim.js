// Sayımı oyuncu yapar: ekranda sayı yazmaz, aklında tutar, kendi yazar. Sayarken yatağını değiştirenler de olur.
import { t as tr, T as TR } from './dil.js';
import { $, F, W, pl, snd, t, press, phone, until, wait, say, facing, near2, clamp, loc, later } from './core.js';

const B = W.beds, N0 = 10, EN = 20;
export const AD = ['Sıfır', 'Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz', 'On', 'On bir', 'On iki', 'On üç', 'On dört', 'On beş', 'On altı', 'On yedi', 'On sekiz', 'On dokuz', 'Yirmi'];

// Eksi, sayı, artı
function kutu(n = N0) {
  const d = document.createElement('div'), b = document.createElement('b'), g = [['−', 'Bir azalt', -1], ['+', 'Bir artır', 1]].map(([x, l, k]) => { const q = document.createElement('button'); q.textContent = x; q.setAttribute('aria-label', tr(l)); press(q, () => { d.n = clamp(d.n + k, 0, EN); b.textContent = d.n; snd.count(k > 0 ? 6 : 2); }); return q; });
  d.className = 'say'; d.n = n; b.textContent = n; b.setAttribute('aria-live', 'polite'); d.append(g[0], b, g[1]); return d;
}
// Deftere yazdırır, yazılan sayıyı döndürür. dogru yalnızca deneme oyuncusu içindir
export async function yazdir(saat, { bas = N0, ust = '', dugme = 'Yaz', dogru = 12 } = {}) { F.dogru = dogru; const k = kutu(bas), r = phone(`${ust}<p>${saat} &nbsp; Kaç kişi saydın?</p>`, [dugme], true), p = $('ph'); p.insertBefore(k, p.querySelector('button')); await r; F.busy = true; return k.n; }
// Biri sorunca söylenen sayı; süre biterse -1
export function soyle(sure = 0, dogru = 12, bas = N0) {
  F.dogru = dogru; return new Promise(res => {
    const c = $('choices'), k = kutu(bas), b = document.createElement('button'), e = t + sure; let bitti = false; b.textContent = tr('Söyle'); b.className = 'tam'; const son = n => { if (bitti) return; bitti = true; c.replaceChildren(); $('timer').hidden = true; until(() => true).then(() => res(n)); };
    press(b, () => { snd.click(); son(k.n); }); c.replaceChildren(k, b); $('timer').hidden = !sure; if (sure) until(() => { $('timer').firstElementChild.style.transform = `scaleX(${clamp((e - t) / sure, 0, 1)})`; return bitti || t > e; }).then(() => son(-1));
  });
}

// ---------- Sayarken olan tuhaflıklar. bek(): iş bitmedi, oda tamam sayılmaz. tik(dt): yalnızca oyuncu odadayken çalışır
const arkada = i => !facing(B[i].c, .82), bakar = i => near2(B[i].c, 4.4) && facing(B[i].c, .94) && (pl.on || near2(B[i].c, 1.7));
const kipirti = (i, v = 1) => { const [, a] = loc(B[i].c); snd.springs(a, v); later(.35, () => snd.slipper(.9 * v, a)); later(.75, () => snd.slipper(.7 * v, a)); };
// Görünmeden yer değiştirir: bakmıyorsan hemen, gözünü ayırmıyorsan ışık göz kırpar
const gizli = async (ok, f) => { if (!ok()) { const on = pl.on; W.flick = .03; pl.on = false; snd.tube(.5); await wait(.3); f(); await wait(.35); W.flick = 1; if (on) pl.on = true; snd.tube(.3); } else f(); };

// Cemile Hanım'ın yatağı boştur; sen öbürlerine bakarken geri yatar
export function bosYatak(i, once) {
  const T = { gordu: false, geldi: false, w: 0, kur() { W.person(i, false); }, bek: () => !T.geldi, tik(dt) { if (T.geldi) return; if (bakar(i)) T.gordu = true; if (!once.every(x => F.done.has(x))) return; T.w += dt; if (arkada(i) ? T.w > .5 : T.w > 5) { T.geldi = true; gizli(() => arkada(i), () => W.person(i, true)); kipirti(i); } } }; return T;
}
// Güler Hanım sen arkanı dönünce on üçüncü yatağa geçer: yatak sayan şaşırır, kişi sayan şaşırmaz
export function yerDegis(i, j, ad) {
  const T = { s: 0, w: 0, a: 0, b: 0, top: 0, bek: () => T.s < 3, tik(dt) {
    if (T.s === 0) { if (!F.done.has(i) || !B.filter(x => x.r === B[i].r && x.on).every(x => F.done.has(x.i))) return; T.w += dt; const ok = () => arkada(i) && arkada(j); if (ok() ? T.w > .5 : T.w > 3.5) { T.s = 1; F.done.add(j); gizli(ok, () => { W.person(i, false); W.person(j, true); T.s = 2; }); kipirti(j); later(1, () => T.s === 2 && say('Biri yer değiştirdi.', 'think')); } return; }
    if (T.s !== 2) return; T.top += dt; if (!T.a && bakar(j) && (T.x = (T.x || 0) + dt) > .45) { T.a = 1; snd.sting(.45); say('Bu yatak boştu.', 'think'); } if (!T.b && bakar(i) && (T.y = (T.y || 0) + dt) > .45) { T.b = 1; say(TR`${ad} yatağında değil.`, 'think'); } if (T.a && T.b && (T.z = (T.z || 0) + dt) > 1.5 || T.top > 26) T.s = 3; } }; return T;
}
// Işık gidip gelir, herkes yerine dönmüş olur
export async function geriDon(i, j) { W.flick = .02; pl.on = false; snd.clunk(.7); await wait(.35); kipirti(i, 1.1); await wait(1); W.person(i, true); W.person(j, false); W.flick = 1; pl.on = true; snd.tube(.5); await wait(.35); }
