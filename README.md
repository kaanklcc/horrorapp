# horrorapp

**Kapıyı Açma**: mobil, dikey ekran, birinci şahıs 3D korku oyunları. Tarayıcıda çalışan prototip, üç hikâye, her biri iki bölüm.

| Hikâye | Klasör | Bölümler |
| --- | --- | --- |
| Kapıda Biri Var | `index.html`, `style.css`, `js/` | Kurye, Alt Kat |
| Tur Saati | `tur-saati/` | On Üçüncü Yatak, Yedinci Anahtar |
| İki Kere Çağırırsa | `iki-kere/` | Cevap Verme, Gelin Alma |

`menu/` üç hikâyeyi tek girişten açan ana menüdür.

Diller: Türkçe, İngilizce, Almanca, Fransızca, Felemenkçe. Her biri o ülkeye göre yazıldı, ayrıntısı `diller.md` içinde. Dili denemek için adrese `?dil=en`, `de`, `fr` ya da `nl` eklenir.

## Çalıştırma

Derleme adımı yok. Proje klasöründe basit bir sunucu yeter:

```
python -m http.server 8123
```

- Kapıda Biri Var: http://localhost:8123/
- Tur Saati: http://localhost:8123/tur-saati/
- İki Kere Çağırırsa: http://localhost:8123/iki-kere/

Three.js ve yazı tipi internetten gelir, bağlantı gerekir. Ana menü bu klasör düzeniyle tek başına açılmaz, beklediği düzen `menu/oku.md` içinde.

Yüksek sesli ani korkutma içerir. Hikâye notları (`hikaye.md`, `bolum2-plan.md`, `diller.md`) oyunun sonunu anlatır.
