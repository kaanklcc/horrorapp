# Kapıyı Açma: ana menü

Üç hikâyeyi tek girişten açan menü. Oyunların kendisi değişmez; menü onları aynı sayfadaki bir çerçevede açar.

## Tek linkteki klasör düzeni

| Linkteki yol | Buradaki yer |
| --- | --- |
| `index.html`, `style.css`, `js/` | `menu/` |
| `kapida-biri-var/` | proje kökündeki `index.html`, `style.css`, `js/`, `ses/` |
| `tur-saati/` | `tur-saati/` |
| `iki-kere/` | `iki-kere/` |

`test/` klasörleri ve `.md` dosyaları yüklenmez. Oyun dosyası değişince hem kendi linki hem bu link güncellenir.

## Menü dosyaları

- `js/sahne.js`: üç kapılı koridor, ışıklar, ıslak zemin, kapı arkasındaki karakterler (oyunların kendi model dosyalarından gelir)
- `js/main.js`: açılış, kapı ve bölüm seçimi, ayarlar, oyunu açma ve geri dönme
- `js/kayit.js`: hikâye metinleri, süreler, kayıtları okuma

## Oyunların bağı

Her oyunun `js/kopru.js` dosyası aynıdır (kökteki asıl kopyadır, öbür ikisine kopyalanır). Oyun menünün içinde açıldıysa `window.parent.KAPI` ile konuşur: seçilen bölümü alır, sesi menünün açtığı bağlamla çalar, kartlara ve duraklatma ekranına "Ana menü" düğmesi koyar. Kendi linkinden açılırsa bunların hiçbiri çalışmaz, oyun eskisi gibidir.

Dil: menüde seçilir, `KAPI.dil` ile oyuna geçer. `js/dil.js` dört yerde de aynı kalmalı (kök, `menu/`, `tur-saati/`, `iki-kere/`), `js/metin.js` her birinde ayrıdır. Ayrıntı kökteki `diller.md` içinde.

Ortak anahtarlar: `kapi-dil` (seçilen dil), `kapi-biten` (biten bölümler, sonlar, tuhaflıklar), `kapi-ayar` (ayarlar), `kapi-son` (son oynanan).

## Yeni hikâye eklemek

`kayit.js` içindeki `OYUN` listesine bir kayıt, `sahne.js` içinde bir kapı, oyunun içine `kopru.js`.
