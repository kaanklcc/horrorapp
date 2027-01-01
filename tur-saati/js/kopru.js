// Ana menüyle bağ. Oyun, menünün içindeki çerçevede açıldıysa menüyle konuşur; kendi linkinden açıldıysa menu boştur ve hiçbir şey değişmez.
import { t, T, dilSatiri, dilDegis } from './dil.js';
let m = null; try { if (window.parent !== window) m = window.parent.KAPI || null; } catch {}
export const menu = m; m?.yukle(.45); if (m) { addEventListener('error', e => m.hata(e.message)); addEventListener('unhandledrejection', e => m.hata(String(e.reason))); }
const dugme = (el, yazi, ne) => { const b = document.createElement('button'); b.className = 'alt'; b.textContent = t(yazi); b.onclick = ne; el.append(b); return b; };

// Kartların ve duraklatma ekranının altına "Ana menü". son: hikâye bitti, sıradaki hikâyeyi de öner (2: başka son yok, öneri öne geçer)
export function cikis(el, son) {
  if (!m) return; if (son) { el.querySelectorAll('button.alt').forEach(b => { b.hidden = true; }); const s = m.sonraki(), ilk = el.querySelector('button:not(.alt)'); if (s) { const d = dugme(el, T`Sıradaki hikâye: ${s.ad}`, () => m.don(s.j)); if (son === 2 && ilk) { ilk.before(d); d.className = ''; ilk.className = 'alt'; } } }
  dugme(el, 'Ana menü', () => m.don());
}
// Biten bölümü, görülen sonu ve bulunan tuhaflıkları menü için yaz
export function bitti(oyun, ad, iz = []) { try { const k = 'kapi-biten', v = JSON.parse(localStorage.getItem(k)) || {}, o = v[oyun] ||= {}; o[ad] = 1; o.iz = [...new Set([...(o.iz || []), ...iz])]; localStorage.setItem(k, JSON.stringify(v)); } catch {} }
// Ayarlar menüden gelince üç oyunda ortak
export const ayarAdi = k => m ? 'kapi-ayar' : k;
// Üstteki ses düğmesi: menüdeki ses ayarıyla aynı
export function sesDugmesi(el, snd, AY) {
  const yaz = () => { el.textContent = t(snd.muted ? 'Ses kapalı' : 'Ses açık'); el.setAttribute('aria-label', t(snd.muted ? 'Sesi aç' : 'Sesi kapat')); };
  el.onclick = () => { snd.mute(!snd.muted); if (m) { AY.ses = snd.muted ? 0 : 1; m.sesYaz(!snd.muted); } yaz(); }; if (m?.sessiz) { snd.mute(true); yaz(); }
}
// Kendi linkinden açıldıysa başlık kartında dil seçimi; menüden gelince dil menüden gelir
export const dilKur = () => { if (!m) document.getElementById('cardin').append(dilSatiri(dilDegis)); };
// Menüden gelindi: başlık kartı yok, sahne hazır olunca seçilen bölüm başlar
export async function basla(snd, f) { const $ = id => document.getElementById(id); $('card').hidden = true; $('fade').style.opacity = 1; m.yukle(.97); await Promise.race([snd.indi, new Promise(r => setTimeout(r, 6000))]); await m.hazir(); snd.start(m.ses(), true); f(m.git); }
