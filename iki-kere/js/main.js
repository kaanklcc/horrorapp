// Giriş: başlık ekranı, kaldığın yerden devam, bölüm seçimi
import { t as tr } from './dil.js';
import { menu, basla, dilKur } from './kopru.js';
import { $, G, snd, warm, dondur } from './core.js';
import { title, begin, fresh, PH } from './bolum1.js';
import { begin2, fresh2, PH2 } from './bolum2.js';

try { localStorage.removeItem('iki-kere-ad'); } catch {} // eski sürüm oyuncunun adını saklıyordu
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
async function boot(d) {
  await warm(); const iki = d?.saved?.ch === 2; let a = iki ? null : d?.saved || read('iki-kere-1'), b = iki ? d.saved : read('iki-kere-2'); const done = read('iki-kere-bolum1');
  a = a && PH.includes(a.cp) && a.cp !== 'sofra' ? { ...fresh(), ...a } : null; b = b && PH2.includes(b.cp) ? { ...fresh2(), ...b } : null;
  if (menu) return basla(snd, g => { g.b === 2 ? begin2(!g.yeni && b || fresh2()) : begin(!g.yeni && a || fresh(), g.yeni || !a); dondur(); });
  title(a);
  // Kendi linkinden açıldı: bölüm düğmeleri
  const p = $('play'), son = $('cardin').querySelector('small'), two = b || (done && !a), bas = f => () => { snd.start(); f(); }, alt = (yazi, f) => { const q = document.createElement('button'); q.className = 'alt'; q.textContent = tr(yazi); q.onclick = bas(f); son.before(q); };
  if (two) { $('cardin').querySelectorAll('.alt').forEach(x => x.remove()); $('cardin').querySelector('p').textContent = tr('Bölüm 2: Gelin Alma'); p.textContent = tr(b ? 'Devam et' : 'Bölüm 2’yi oyna'); p.onclick = bas(() => begin2(b || fresh2())); if (b) alt('Bölüm 2’yi baştan oyna', () => begin2(fresh2())); alt('Bölüm 1’i oyna', () => begin(fresh(), true)); } else alt('Bölüm 2’ye geç', () => begin2(fresh2())); dilKur();
}
// Yazı tipi oyun başlamadan insin: ilk altyazıda harfler değişmesin
for (const w of ['500', '600', '800', 'italic 500']) document.fonts?.load(w + ' 20px "Barlow Condensed"', 'aığşİäöüßéèêçœ’')?.catch(() => {});
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ saved: G.saved })); !menu && hot?.ready ? hot.ready(boot) : boot(menu ? null : hot?.data);
