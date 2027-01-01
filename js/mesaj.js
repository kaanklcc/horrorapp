// Bilinmeyen numara gece boyunca yazar. Oyun durmaz: baloncuk üstte açılır; cevap verirsin, yalan söylersin ya da susarsın.
import { t as tr } from './dil.js';
export function mesajlar(X) {
  const { $, F, hid, snd, press, until, wait, calm, AY, learn } = X, S = () => X.S, kutu = $('msg'), ic = kutu.querySelector('.ic'), cv = kutu.querySelector('.cev'), cz = kutu.querySelector('i'), sb = $('sus');
  let A = null, son = -99;
  // Ekranda başka bir iş varken baloncuk gizlenir, süresi de durur
  const uygun = () => !!F.go && !X.over && !F.an && !F.dread && !F.iz && !F.intro && (!F.busy || !!hid.spot) && ['phone', 'mute', 'hold', 'peep'].every(i => $(i).hidden) && !$('choices').childElementCount;
  const titre = (v = 1) => { if (S().sessiz) return; snd.buzz(v); if (!calm && !snd.muted && AY.vib && navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.([60, 90, 60]); } catch {} };
  const balon = (yazi, c) => { const p = document.createElement('p'); p.className = c; p.textContent = tr(yazi); ic.append(p); while (ic.children.length > 3) ic.firstChild.remove(); return p; };
  const say = (s, cubuk) => { let k = s, z = X.t; return until(() => { const dt = X.t - z; z = X.t; const u = uygun(); kutu.hidden = !u; if (u) k -= dt; if (cubuk) cz.style.transform = `scaleX(${Math.max(0, k / s)})`; return k <= 0 || (cubuk && A && A.v >= 0); }); };
  const kapat = () => { kutu.hidden = true; ic.replaceChildren(); cv.replaceChildren(); cz.style.transform = 'scaleX(0)'; A = null; };
  const okur = x => 2 + tr(x).length * .065;
  // m: { yaz, cev: [[yazı, karşılık, ne]], sus: cevap gelmezse yazdığı, sure }. Dönen: seçilen cevap, susarsa -1
  async function sor(id, sahne) {
    const s = S(), m = typeof MSJ[id] === 'function' ? MSJ[id](s, X) : MSJ[id]; if (A || s.msj[id] !== undefined || !m) return -2; const a = A = { id, v: -1 }; s.msj[id] = -1; await until(uygun);
    balon(m.yaz, 'o'); kutu.hidden = false; titre(); sb.hidden = false; (m.cev || []).forEach(([x], i) => { const b = document.createElement('button'); b.textContent = tr(x); press(b, () => { if (A !== a || a.v >= 0) return; a.v = i; snd.click(); }); cv.append(b); });
    await say(m.cev ? m.sure || 11 : okur(m.yaz) + 1, !!m.cev); cv.replaceChildren(); cz.style.transform = 'scaleX(0)'; const c = a.v < 0 ? null : m.cev[a.v]; s.msj[id] = a.v; let y = c ? c[1] : m.sus; if (c) balon(c[0], 'b'); (c ? c[2] : m.susu)?.(s); sahne?.(a.v); if (typeof y === 'function') y = y(s);
    if (y) { await say(.7); const d = balon('', 'o yaz'); d.append(...[0, 1, 2].map(() => document.createElement('b'))); await say(1.3); d.remove(); balon(y, 'o'); titre(.8); await say(okur(y)); } else if (c) await say(1);
    son = X.t; kapat(); return a.v;
  }
  // Sessiz düğmesi: saklanırken titrememesi için önceden basmak oyuncunun aklına kalmış
  const ciz = () => { const v = S().sessiz; sb.className = v ? 'on' : ''; sb.setAttribute('aria-pressed', !!v); sb.setAttribute('aria-label', tr(v ? 'Telefonun sesini aç' : 'Telefonu sessize al')); };
  press(sb, () => { const s = S(); s.sessiz = !s.sessiz; ciz(); snd.click(); if (!s.sessiz) snd.buzz(.6); X.toast(s.sessiz ? 'Telefon sessizde' : 'Telefonun sesi açık', 'iz'); });
  return { sor, ciz, sil() { kapat(); sb.hidden = !Object.keys(S().msj || {}).length; ciz(); }, get mesgul() { return !!A; }, get son() { return son; }, set son(v) { son = v; }, uygun, bitsin: (lim = 30) => { const e = X.t + lim; return until(() => !A || X.t > e); } };
}
const yalan = s => { s.yl = (s.yl || 0) + 1; };
// Bütün yazışma burada; öbür dillerdeki karşılıkları metin.js içinde
const MSJ = {
  // Bölüm 1. Önce kurye gibi yazar, sonra baktığını belli eder
  kurye: (s, X) => ({ yaz: 'Kuryenizim. Evde misiniz?', cev: [['Evet, evdeyim.', 'Güzel. Bekleyin.'], ['Siz kimsiniz?', 'Kapıda görürsünüz.']], sus: () => X.isikVar() ? 'Işığınız yanıyor. Evdesiniz.' : 'Işıkları kapatmışsınız. Evdesiniz.' }),
  yalniz: (s, X) => ({ yaz: 'Evde yalnız mısınız?', sure: 13, cev: [['Babam da burada.', 'Selam söyleyin.', s => { s.dedi = 'baba'; s.father = true; yalan(s); }], ['Evet, yalnızım.', 'Korkmayın. Az kaldı.', s => { s.dedi = 'yalniz'; X.learn('Evde yalnızsın.'); }], ['Sizi ilgilendirmez.', 'Öğrenirim.']], sus: 'Bu da bir cevap.' }),
  isik: (s, X) => ({ yaz: 'Işığı neden kapattın?', cev: [['Uyuyacağım.', () => X.oda() === 'b' ? 'İyi uykular.' : 'Yatak odan o tarafta değil.', yalan], ['Beni mi izliyorsun?', 'Işığı aç, göstereyim.']], sus: 'Beklerim. Karanlıkta da beklerim.' }),
  perde: { yaz: 'Perdeyi neden çektin?', cev: [['Üşüdüm.', 'Bence korktun.', yalan], ['Sen kimsin?', 'Kuryenim.']], sus: 'Arkasında olduğunu biliyorum.' },
  bicak: { yaz: 'O bıçakla ne yapacaksın?', cev: [['Yemek yapıyorum.', 'Yemeği ben getiriyorum.', yalan], ['Gelirsen görürsün.', 'Görelim.']], sus: 'Yerine koy.' },
  bardak: { yaz: 'O bardaklar kime?', cev: [['Su içeceğim.', 'İkisinden de mi?', yalan], ['Sana.', 'Dikkat ederim.']], sus: 'Gördüm. Dikkat ederim.' },
  // Hazırlık
  kilit: (s, X) => ({ yaz: 'Her yeri kilitledin mi?', cev: [['Evet.', s => s.latch ? 'Mutfak camını da. Aferin.' : 'Mutfak camını da mı?'], ['Polis yolda.', 'O zaman acele edeyim.', s => { yalan(s); X.acele(); }]], sus: 'Ben bakarım.' }),
  kirdi: { yaz: 'Bir şey mi kırdın?', cev: [['Bardak düştü.', 'Ayağını kesme.', yalan], ['Sana tuzak kurdum.', 'Teşekkür ederim. Bakarım.', s => { s.uyari = true; }]], sus: 'Ses çıkarma. Komşular uyuyor.' },
  // Saklandığın yerde: ne yazarsan önce oraya bakar
  nerede: s => ({ yaz: 'Neredesin?', sure: 10, cev: [['Yatak odasındayım.', 'Geliyorum.', s => { s.yer = 'bed'; if (/tub|drape/.test(s.saklanan)) yalan(s); }], ['Banyodayım.', 'Geliyorum.', s => { s.yer = 'bath'; if (s.saklanan !== 'tub') yalan(s); }], ['Evde değilim.', 'Tabağın hâlâ sıcak.', s => { s.yer = 'yok'; yalan(s); }]], sus: 'Ben bulurum.' }),
  unuttum: { yaz: 'Evinde bir şeyimi unuttum.' },
  // Bölüm 2: o yukarıda, oyuncu aşağıda
  evinde: { yaz: 'Evindeyim. Sen yoksun.', sure: 13, cev: [['Dışarı çıktım.', 'Ayakkabıların burada.', yalan], ['Evdeyim. Saklanıyorum.', 'O zaman ararım.', s => { s.oyala = true; yalan(s); }]], sus: 'Buluruz birbirimizi.' },
  asagi: { yaz: 'Evimde nereye saklandın?', sure: 9, cev: [['Küvetteyim.', 'Bakacağım.', s => { s.yer2 = 'tub'; yalan(s); }], ['Perdenin arkasındayım.', 'Bakacağım.', s => { s.yer2 = 'drape'; yalan(s); }]], sus: 'Önemli değil.' },
};
