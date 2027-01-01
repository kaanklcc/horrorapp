# Diller

Oyunlar ve menü beş dilde: Türkçe (asıl metin), İngilizce, Almanca, Fransızca, Felemenkçe. Hepsi birebir çeviri değil, hikâyenin o ülkede geçen hali. Konuşmalar seslendirme değil mırıltı ve altyazı olduğu için ses dosyaları ortaktır.

> Bu dosya hikâyelerin sonunu ele verir.

## Hangi dil açılır

Menüde seçilen dil, yoksa adresteki `?dil=en`, yoksa oyuncunun son seçimi, yoksa telefonun dili. Telefonun dili bu beşinden biri değilse İngilizce.

## Kim kim

| | Türkçe | İngilizce | Almanca | Fransızca | Felemenkçe |
| --- | --- | --- | --- | --- | --- |
| Menü | Kapıyı Açma | Don't Open It | Nicht aufmachen | N'ouvre pas | Niet opendoen |
| 1. hikâye | Kapıda Biri Var | Someone's at the Door | Es hat geklingelt | On a sonné | Wie is daar? |
| Oyuncu | Deniz | Casey | Jule | Camille | Sanne |
| Gerçek kurye | Ayşe | Ashley | Jana | Inès | Noor |
| Alt kattaki kiracı | Kemal Bey | Mr. Harris | Herr Brandt | Monsieur Morel | meneer De Vries |
| Lokanta | Gece Lokma | Midnight Bites | Nachthappen | Petite Faim | Nachthap |
| Yemek | mantı | mac and cheese | Maultaschen | hachis parmentier | nasi goreng |
| İmdat | 155 | 911 | 110 | 17 | 112 |
| 2. hikâye | Tur Saati | Night Rounds | Die letzte Runde | La Ronde de nuit | De Nachtwacht |
| Eski bekçi | Rıza Efendi | Mr. Amos | Herr Krause | Monsieur René | meneer Smit |
| Kaçırılan | Nefise Hanım | Miss Nell | Frau Engel | Madame Odette | mevrouw Bos |
| Bakımevi | Akasya Huzurevi | Magnolia Rest Home | Haus Lindenhof | Les Acacias | Huize Avondrust |
| 3. hikâye | İki Kere Çağırırsa | If She Calls Twice | Ruft sie zweimal | Deux fois ton nom | Als ze twee keer roept |
| Çocuk | Umut | Eli | Jakob | Malo | Jelle |
| Köpek | Karabaş | Smokey | Hasso | Noiraud | Bas |
| Annenin sözü | kuzum | baby | Spatzl | mon lapin | lieverd |
| Yer | köy | Appalachia | Bavyera Ormanı | Bretanya | Twente |
| 2. bölüm | Gelin Alma | Shivaree | Brautstehlen | La Noce | De bruid halen |

Kapının üstündeki nazar boncuğu Almancada kapıya tebeşirle yazılan Üç Kral harfleri, öbürlerinde at nalıdır. Camdaki, aynadaki ve ahır direğindeki yazılar da dile göre çizilir.

## Yazım kuralları

- Adam kapıda ve evde resmî konuşur (Sie, vous, u), sonraki mesajlarında senli olur (du, tu, je). Ürküten şey bu geçiş.
- Ahırdakilerin adı hiçbir dilde söylenmez: "onlar".
- Oyuncu Kurye'de kadın, öbür ikisinde erkek. Fransızcada fiil buna göre değişir.
- Cümleler kısa ve günlük. Saat ve yüzde her dilde kendi biçiminde yazılır, bunu kod yapar.

## Dosyalar

- `js/dil.js`: dili seçer ve ekrana yazılırken çevirir. Üç oyunda ve menüde aynı dosyadır, asıl kopya köktedir.
- `js/metin.js`: her oyunun kendi sözlüğü. `'Türkçe cümle': [İngilizce, Almanca, Fransızca, Felemenkçe]`. `#` sayı, `@` saat, `{0}` ad yerine geçer.
- `js/ugur.js`: kapının üstündeki uğur.

Oyunun içinde ve kayıtlarda her şey Türkçe cümleyle çalışır. Bir Türkçe cümle değişirse `metin.js` içindeki anahtarı da değişmeli, yoksa o cümle öbür dillerde Türkçe kalır. Eksikleri görmek için oyunu `?dil=en` ile aç, oyna, konsola `game.dil.eksik` yaz.
