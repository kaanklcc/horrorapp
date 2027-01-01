// Dil. Anahtar, Türkçe cümlenin kendisidir; öbür dillerin karşılığı metin.js içinde sırayla durur: [en, de, fr, nl].
// Oyunun mantığı ve kayıtlar hep Türkçe anahtarla çalışır, yalnızca ekrana yazılırken t() geçer. Bu dosya üç oyunda ve menüde aynıdır.
export const DILLER = { tr: 'Türkçe', en: 'English', de: 'Deutsch', fr: 'Français', nl: 'Nederlands' };
const SIRA = ['en', 'de', 'fr', 'nl'], ANAH = 'kapi-dil';
// Önce menü, sonra adresteki ?dil=, sonra oyuncunun seçimi, sonra cihazın dili. Bilmediğimiz dilde İngilizce
function bulDil() {
  try { const m = window.parent !== window && window.parent.KAPI?.dil; if (DILLER[m]) return m; } catch {}
  try { const q = new URLSearchParams(location.search).get('dil'); if (DILLER[q]) return q; } catch {}
  try { const k = localStorage.getItem(ANAH); if (DILLER[k]) return k; } catch {}
  for (const l of navigator.languages?.length ? navigator.languages : [navigator.language || 'en']) { const k = String(l).slice(0, 2).toLowerCase(); if (DILLER[k]) return k; } return 'en';
}
export let dil = bulDil(); let M = null, N = SIRA.indexOf(dil); const cikan = new Map(), eksik = new Set(), gecen = new Set();
const yukle = async () => { if (dil !== 'tr' && !M) M = (await import('./metin.js')).default; N = SIRA.indexOf(dil); document.documentElement.lang = dil; };
export async function dilSec(k) { if (!DILLER[k]) return; dil = k; cikan.clear(); await yukle(); try { localStorage.setItem(ANAH, k); return localStorage.getItem(ANAH) === k; } catch { return false; } }

const IKI = { en: ': ', de: ': ', fr: '\u00a0: ', nl: ': ' };
// 23.41 yazımı: her ülke saati başka yazar
export const saat = s => s.replace(/\b(\d\d)\.(\d\d)\b/g, (_, h, m) => dil === 'tr' ? `${h}.${m}` : dil === 'en' ? `${+h % 12 || 12}:${m} ${+h < 12 ? 'AM' : 'PM'}` : dil === 'fr' ? `${+h}\u00a0h\u00a0${m}` : `${h}:${m}`).replace(/%(\d+)/g, (a, n) => dil === 'tr' ? a : n + (dil === 'de' || dil === 'fr' ? '\u00a0%' : '%'));
const ham = k => M?.[k]?.[N];
// Tam karşılık; yoksa saatleri @, sayıları # sayıp, yoksa sondaki noktayı ayırıp arar
function bul(s) {
  let r = ham(s); if (r !== undefined) return r;
  if (/\d/.test(s)) { const n = []; r = ham(s.replace(/\b\d\d\.\d\d\b|\d+/g, x => { const z = x.includes('.'); n.push(z ? saat(x) : x); return z ? '@' : '#'; })); if (r !== undefined) { let i = 0; return r.replace(/[#@]/g, () => n[i++] ?? ''); } }
  if (s.endsWith('.') && (r = ham(s.slice(0, -1))) !== undefined) return r + '.';
}
function cevirDuz(s) {
  let r = bul(s), m; if (r !== undefined) return r; if (!/\p{L}{2}/u.test(s)) return saat(s);
  if (m = s.match(/^(\d\d\.\d\d)(\s+)(\S[^]*)$/)) return saat(m[1]) + m[2] + t(m[3]); // defter satırı: saat ve metin
  if ((m = s.match(/^([^:“"]{1,40}?): ([^]+)$/)) && (r = bul(m[1])) !== undefined) return r + IKI[dil] + t(m[2]); // "Öbür bekçi: ...", "Basılı tut: ...", "Oda 1: ..."
  eksik.add(s); return s;
}
export function t(s) {
  if (typeof s !== 'string' || !s) return s; if (cikan.has(s)) return s; gecen.add(s); if (dil === 'tr') return s;
  const b = s.match(/^\s*/)[0], e = s.length > b.length ? s.match(/\s*$/)[0] : '', r = b + cevirDuz(s.slice(b.length, s.length - e.length)) + e; cikan.set(r, s); return r;
}
// İçinde ad geçen cümle: T`${ad} uyanık.` anahtarı "{0} uyanık." olur
export function T(q, ...v) {
  const k = q.reduce((a, x, i) => a + (i ? `{${i - 1}}` : '') + x, ''), w = v.map(x => typeof x === 'string' ? t(x) : x); gecen.add(k); let m = k;
  if (dil !== 'tr') { m = ham(k); if (m === undefined) { eksik.add(k); m = k; } } const r = m.replace(/\{(\d)\}/g, (_, i) => w[i]); cikan.set(r, k.replace(/\{(\d)\}/g, (_, i) => v[i])); return r;
}
export const liste = a => { const r = a.map(x => t(x)).join(', '); cikan.set(r, a.join(', ')); return r; }; // yer adları: "mutfak, banyo"
// Sayfadaki yazılar: metin düğümleri ve ekran okuyucu etiketleri. Kaynak saklanır, dil değişince yeniden çevrilir
export function cevir(el) {
  const g = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while (n = g.nextNode()) { const s = n._tr ??= n.nodeValue; if (/\p{L}{2}|\d\d\.\d\d|%\d/u.test(s) && !/^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName)) { const r = t(s); if (r !== n.nodeValue) n.nodeValue = r; } }
  for (const e of [el, ...el.querySelectorAll('[aria-label],[alt]')]) for (const a of ['aria-label', 'alt']) if (e.hasAttribute?.(a)) { const s = (e._ta ??= {})[a] ??= e.getAttribute(a); e.setAttribute(a, t(s)); } return el;
}
// Yazı seçimi: her dil kendi adıyla. sec(k) seçilince çağrılır
export function dilSatiri(sec) {
  const d = document.createElement('div'); d.className = 'diller'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Language');
  for (const k in DILLER) { const b = document.createElement('button'); b.type = 'button'; b.lang = k; b.textContent = DILLER[k]; b.setAttribute('aria-pressed', k === dil); b.onclick = e => { e.stopPropagation(); if (k !== dil) sec(k); }; d.append(b); } return d;
}
// Düğme ve başlık yazısı: kaynağı saklar, dil değişince kendi kendine çevrilir
export const metin = (el, s) => { el.textContent = s; cevir(el); };
// Parmakla ya da bıçakla yazılmış kelime: her harf çizgi çizgi. Dönen: [[x, y], ...] dizileri, kutunun içine oturur. dik: harfler alt alta
const HARF = { A: '0,10 5,0 10,10/2,6.5 8,6.5', D: '1,0 1,10 6,9.6 9.5,6.5 9.5,3.5 6,.4 1,0', E: '9,0 1,0 1,10 9,10/1,5 7.5,5', F: '9,0 1,0 1,10/1,5 7,5', I: '1.5,0 1.5,10', J: '8,0 8,7.5 6,10 3,10 1,7.8', M: '0,10 1,0 5,6 9,0 10,10', N: '1,10 1,0 9,10 9,0', O: '5,0 1.8,1.5 .4,5 1.8,8.5 5,10 8.2,8.5 9.6,5 8.2,1.5 5,0', P: '1,10 1,0 7,.3 9,2.8 7,5.4 1,5.6', R: '1,10 1,0 7,.3 9,2.8 7,5.2 1,5.4/5,5.4 9.5,10', T: '0,0 10,0/5,0 5,10', U: '1,0 1,7 3,10 7,10 9,7 9,0', V: '0,0 5,10 10,0', Y: '0,0 5,5 10,0/5,5 5,10' };
export function cizgiler(soz, x, y, w, h, dik) {
  const en = c => c === 'I' ? .3 : 1, r = [], n = soz.length, ara = .34; let k = dik ? 1 : 0; if (!dik) for (const c of soz) k += en(c); const b = dik ? w : w / (k + ara * (n - 1)), yh = dik ? h / (n + .3 * (n - 1)) : h; let px = x, py = y;
  [...soz].forEach((c, i) => { const s = (i % 2 ? 1 : -1) * .03 * yh; for (const p of (HARF[c] || '').split('/')) r.push(p.split(' ').map(q => { const [a, d] = q.split(',').map(Number); return [px + a / 10 * b, py + d / 10 * yh + s + (a - 5) / 10 * s * .8]; })); if (dik) py += yh * 1.3; else px += b * (en(c) + ara); }); return r;
}
// Fransız klavyesinde WASD yerine ZQSD aynı yerdedir; oyun ikisini de w, a, d, q olarak görür
const AZERTY = { KeyWz: 'w', KeyAq: 'a', KeyQa: 'q' };
export const tus = e => AZERTY[e.code + (e.key || '').toLowerCase()] || e.key;
// Kendi linkinden açılan oyunda dil değişince sayfa yeniden açılır: duvardaki yazılar da yeni dilde çizilir
export async function dilDegis(k) { const u = new URL(location.href); u.searchParams.delete('dil'); if (!await dilSec(k)) u.searchParams.set('dil', k); if (u.href === location.href) location.reload(); else location.replace(u.href); }
export const dilTest = { eksik, gecen, cikan, geri: s => cikan.get(s) ?? s };
await yukle(); document.title = t(document.title); cevir(document.body);
