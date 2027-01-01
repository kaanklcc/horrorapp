// Hikâyeler, kayıtlar ve ayarlar. Her oyun kendi kaydını tutar; menü yalnızca okur.
export const OYUN = [
  { id: 'kurye', yol: 'kapida-biri-var/', ad: ['Kapıda', 'Biri Var'], kanca: 'Yemek söylemedin. Kapıdaki kurye evde kaç kişi olduğunu soruyor.', bolum: [{ ad: 'Kurye', dk: 11 }, { ad: 'Alt Kat', dk: 9 }], iz: 7, son: 2, ipucu: ['Kapı deliğinden bak. Hemen açma.', 'Ona ne yazarsan aklında tutar.', 'Işık yanan odada dışarıdan görünürsün.', 'Saklanınca nefesini tut.'] },
  { id: 'tur', yol: 'tur-saati/', ad: ['Tur', 'Saati'], kanca: 'Huzurevinde on iki kişi uyuyor. Sen on\u00a0üç sayıyorsun.', bolum: [{ ad: 'On Üçüncü Yatak', dk: 16 }, { ad: 'Yedinci Anahtar', dk: 14 }], iz: 7, son: 2, ipucu: ['Sayı on iki olmalı.', 'Uyuyor gibi yaparken gözünü açma.', 'Fenerin yanıyorsa seni görür.', 'Aynı zile ikinci kez kanmaz.'] },
  { id: 'koy', yol: 'iki-kere/', ad: ['İki Kere', 'Çağırırsa'], kanca: 'Gece adını duyarsan cevap verme. Annenin sesi olsa bile.', bolum: [{ ad: 'Cevap Verme', dk: 8 }, { ad: 'Gelin Alma', dk: 10 }], iz: 7, son: 2, ipucu: ['Annen seni iki kere çağırmaz.', 'Yüzüne değil, ayaklarına bak.', 'Davul susunca gözlerini açarlar.', 'Eve girene kadar arkana bakma.'] },
];
export const tamAd = o => o.ad.join(' ');

const oku = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const yaz = (k, v) => { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch {} };
export const ham = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };

// Yarım kalan bölümün yeri: kayıttaki durak adından oyuncunun anlayacağı kısa ada
const YERI = {
  kurye: [{ signs: 'Evin içi', door: 'Kapının önü', itis: 'Kapının önü', dark: 'Karanlık ev', sak: 'Saklanma' }, { cep: 'Çalan telefon', merdiven: 'Merdiven', alt: 'Alt kat', saklan: 'Alt kat', anahtar: 'Alt kat', kacis: 'Merdiven', tuzak: 'Alt kat', kapi: 'Son kapı', son: 'Son sahne' }],
  tur: [{ tur1: 'Birinci tur', ara: 'Bekçi odası', tur2: 'İkinci tur', sayim: 'Sayım', kac: 'Koridor', don: 'Dönüş yolu', tur3: 'Üçüncü tur', saklan: 'Boş yatak' }, { riza: 'Rıza Efendi', bodrum: 'Bodrum', dolap: 'Bodrum', itme: 'Bodrum', koridor: 'Koridor', kapi: 'Bodrum kapısı', tuzak: 'Tuzak', imza: 'Defter imzası', kotu: 'Son gece', sabah: 'Sabah', yillar: 'Yıllar sonra' }],
  koy: [{ yatak: 'Yatak', avlu: 'Avlu', kac: 'Avlu', baba: 'Babanın yanı', oda: 'Çocuk odası', pencere: 'Pencere', sakla: 'Yatağın altı', son: 'Son sahne' }, { kucak: 'Karanlık ev', kacis: 'Karanlık ev', baba: 'Penceredeki baban', sandik: 'Çeyiz sandığı', halay: 'Ahır', gelin: 'Üç gelin', yol: 'Dönüş yolu', kos: 'Dönüş yolu', dinle: 'Evin kapısı', sabah: 'Sabah', yillar: 'Otuz yıl sonra' }],
};
// Her hikâyenin durumu: yarım kalan bölümler, bitenler, bulunan tuhaflıklar, görülen sonlar
export function durum(i) {
  const o = OYUN[i], B = (oku('kapi-biten') || {})[o.id] || {}, Y = YERI[o.id], d = { yarim: [null, null], bitti: [!!B.b1, !!(B.iyi || B.kotu)], iz: 0, son: (B.iyi ? 1 : 0) + (B.kotu ? 1 : 0) };
  const Z = new Set(B.iz || []), koy = (b, s) => { const y = s && Y[b]?.[s.cp]; if (y) d.yarim[b] = y; if (Array.isArray(s?.iz)) for (const z of s.iz) Z.add(z); };
  if (o.id === 'kurye') { const s = oku('kapida-biri-var-2'); if (s && Array.isArray(s.know)) { koy(0, s); koy(1, s); } if (oku('kbv-bolum1')) d.bitti[0] = true; }
  if (o.id === 'tur') { koy(0, oku('tur-saati-1')); koy(1, oku('tur-saati-2')); if (oku('tur-bolum1')) d.bitti[0] = true; }
  if (o.id === 'koy') { koy(0, oku('iki-kere-1')); koy(1, oku('iki-kere-2')); if (oku('iki-kere-bolum1')) d.bitti[0] = true; }
  d.iz = Math.min(o.iz || 0, Z.size); if (B.kotu && !B.iyi && (o.id === 'tur' && oku('tur-saati-2')?.cp === 'imza' || o.id === 'koy' && oku('iki-kere-2')?.cp === 'yol')) d.yarim[1] = 'Öbür son';
  d.basladi = d.bitti[0] || d.bitti[1] || !!(d.yarim[0] || d.yarim[1]);
  // Önerilen bölüm: yarım kalan, yoksa sıradaki
  d.sirada = d.yarim[1] ? 1 : d.yarim[0] ? 0 : d.bitti[0] && !d.bitti[1] && !o.bolum[1].yakinda ? 1 : 0; d.tamam = d.bitti[0] && (d.bitti[1] || !!o.bolum[1].yakinda) && !d.yarim[0] && !d.yarim[1];
  return d;
}

// Ayarlar üç oyunda ortak
export const AYAR = { look: 1, light: 1, vib: 1, ses: 1 }; Object.assign(AYAR, oku('kapi-ayar') || oku('kbv-ayar') || oku('tur-ayar') || {});
export const ayarYaz = () => yaz('kapi-ayar', AYAR), ayarOku = () => Object.assign(AYAR, oku('kapi-ayar') || {});
export const sonOyun = () => { const s = oku('kapi-son'); return s && OYUN[s.i] ? s : null; }, sonYaz = (i, b) => yaz('kapi-son', { i, b });
const HEPSI = ['kapi-biten', 'kapi-son', 'kapida-biri-var-2', 'kbv-bolum1', 'kbv-acilis', 'kbv-acilis2', 'tur-saati-1', 'tur-saati-2', 'tur-bolum1', 'tur-acilis', 'tur-ilk', 'iki-kere-1', 'iki-kere-2', 'iki-kere-acilis', 'iki-kere-bolum1'];
export const sifirla = () => { for (const k of HEPSI) try { localStorage.removeItem(k); } catch {} };
