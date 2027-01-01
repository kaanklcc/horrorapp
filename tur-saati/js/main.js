// Giriş: başlık ekranı, kaldığın yerden devam, bölüm seçimi
import { t as tr } from './dil.js';
import { menu, basla, dilKur } from './kopru.js';
import { $, G, snd, warm, dondur } from './core.js';
import { title, begin, fresh, PH } from './bolum1.js';
import { begin2, fresh2, PH2 } from './bolum2.js';
import { cek } from './farklar.js';

const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
async function boot(d) {
  await warm(); cek(); let a = d?.saved?.ch === 2 ? null : d?.saved || read('tur-saati-1'), b = d?.saved?.ch === 2 ? d.saved : read('tur-saati-2'); const done = read('tur-bolum1');
  if (!a || !PH.includes(a.cp) || a.cp === 'bas') a = null; else a = { ...fresh(), ...a }; if (!b || !PH2.includes(b.cp)) b = null; else b = { ...fresh2(), ...b };
  if (menu) return basla(snd, g => { g.b === 2 ? begin2(!g.yeni && b || fresh2()) : begin(!g.yeni && a || fresh(), g.yeni || !a); dondur(); });
  title(a); const p = $('play'), two = b || (done && !a), start = f => () => { snd.start(); f(); }; p.parentElement.querySelectorAll('.alt').forEach(x => two && x.remove());
  const alt = (text, f) => { const q = document.createElement('button'); q.className = 'alt'; q.textContent = tr(text); q.onclick = start(f); p.parentElement.insertBefore(q, p.parentElement.querySelector('small')); };
  if (two) { $('cardin').querySelector('p').textContent = tr('Bölüm 2: Yedinci Anahtar'); p.textContent = tr(b ? 'Devam et' : 'Bölüm 2’yi oyna'); p.onclick = start(() => begin2(b || fresh2())); if (b) alt('Bölüm 2’yi baştan oyna', () => begin2(fresh2())); alt('Bölüm 1’i oyna', () => begin(fresh(), true)); } else alt('Bölüm 2’ye geç', () => begin2(fresh2())); dilKur();
}
// Yazı tipi oyun başlamadan insin: ilk altyazıda harfler değişmesin
for (const w of ['500', '600', '800', 'italic 500']) document.fonts?.load(w + ' 20px "Barlow Condensed"', 'aığşİäöüßéèêçœ’')?.catch(() => {});
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ saved: G.saved })); !menu && hot?.ready ? hot.ready(boot) : boot(menu ? null : hot?.data);
